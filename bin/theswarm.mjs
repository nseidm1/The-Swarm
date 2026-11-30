// theswarm.mjs - THE ONE COMMAND THAT STARTS THE SWARM ON YOUR OWN MACHINE, from a site that carries it. A site serves the
// dashboard as a page (ui/snapshot.py makes that page and everything beside it); what runs or changes anything needs The
// Swarm's own program on your machine. theswarm.sh runs this file, after finding a Node.js and a Python or fetching them:
//   curl -fsSL https://<the site>/theswarm.sh | sh -s https://<the site>/
//   sh ~/.theswarm/app/bin/theswarm.sh              (any time after that: it checks the site for a newer copy, and runs
//                                                    what it has where the site cannot be reached)
// What it does, in order, and nothing else:
//   1. reads the site's manifest.json: every file The Swarm needs to run, with its SHA-256 (the program, training with its
//      published proofs, and the published SwOAs, as they are committed; not the documentation or the checks)
//   2. fetches the files this machine does not already have, and REFUSES to start if any one does not match that list
//   3. starts The Swarm's dashboard on 127.0.0.1 (only this machine can reach it), told which site it came from: that
//      site's page, and no other, may then use it, so the page the command was copied from carries on as the dashboard
// It installs nothing else: the model engine and the models are fetched later by the dashboard, when you choose them, and
// its Uninstall Helper takes them away again. It runs until you stop it here (Ctrl+C): a training run can take hours.
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const say = (t) => console.log('The Swarm: ' + t);
const die = (t) => {
  console.error('The Swarm: ' + t);
  process.exit(1);
};
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 18 || (major === 18 && minor < 17))
  die(
    'this needs Node 18.17 or newer, and this is ' +
      process.versions.node +
      '. Get it at https://nodejs.org, then run the command again.',
  );

const HOME = process.env.SWARM_HOME || path.join(os.homedir(), '.theswarm');
const APP = path.join(HOME, 'app');
const SOURCE = path.join(HOME, 'source.txt');
// (the page looks at these, and no others. SWARM_PORTS is for the checks, which must not find a Swarm this machine is running)
const PORTS = (process.env.SWARM_PORTS || '8787,8788,8789')
  .split(',')
  .map(Number)
  .filter((p) => p > 0 && p < 65536);
const LOOPBACK = /^(127\.0\.0\.1|localhost|\[::1\])$/i;
// (a file of the repository may begin with a dot, as .gitignore does; nothing may climb out of its folder)
const SAFE = /^[A-Za-z0-9._][A-Za-z0-9._/+-]*$/;
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
// (Node does not know that "localhost" may mean IPv4 only, where a site tried on this machine listens)
const reach = (url) => {
  const u = new URL(url);
  if (u.hostname === 'localhost') u.hostname = '127.0.0.1';
  return u.href;
};
const get = async (url) => {
  const r = await fetch(reach(url), { signal: AbortSignal.timeout(60000), redirect: 'follow' });
  if (!r.ok) throw new Error(url + ' answered ' + r.status);
  return Buffer.from(await r.arrayBuffer());
};
const read = async (f) => {
  try {
    return await readFile(f);
  } catch {
    return null;
  }
};

// the site this came from: given on the command line the first time, remembered after that
async function sourceOf() {
  let s = process.argv[2] || String((await read(SOURCE)) || '').trim();
  if (!s) return null;
  if (!s.endsWith('/')) s += '/';
  let u;
  try {
    u = new URL(s);
  } catch {
    die('that is not an address: ' + s);
  }
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && LOOPBACK.test(u.hostname)))
    die('The Swarm is only fetched over https (or from this machine): ' + s);
  return u.href;
}

// fetch what changed, verify ALL of it, and only then write any of it: a failed check leaves what is installed as it was
async function install(base) {
  const man = JSON.parse((await get(base + 'manifest.json')).toString('utf8'));
  if (man.app !== 'theswarm' || !Array.isArray(man.files) || !man.files.length || man.files.length > 2000)
    die('that address does not serve The Swarm (its manifest.json is not ours).');
  const fresh = [];
  let seen = 0;
  for (const f of man.files) {
    seen++;
    if (seen % 40 === 0) say('checking ' + seen + ' of ' + man.files.length + ' files');
    if (
      typeof f.path !== 'string' ||
      typeof f.from !== 'string' ||
      !SAFE.test(f.path) ||
      !SAFE.test(f.from) ||
      f.path.includes('..') ||
      f.from.includes('..') ||
      !/^[0-9a-f]{64}$/.test(String(f.sha256))
    )
      die('the file list names something this launcher will not write: ' + JSON.stringify(f.path));
    const have = await read(path.join(APP, f.path));
    if (have && sha(have) === f.sha256) continue;
    const buf = await get(base + f.from);
    if (sha(buf) !== f.sha256)
      die(f.path + " does not match the site's own list of files. Nothing was written and nothing was started.");
    fresh.push([f.path, buf]);
  }
  const before = JSON.parse(String((await read(path.join(APP, 'manifest.json'))) || '{"files":[]}'));
  const now = new Set(man.files.map((f) => f.path));
  for (const [rel, buf] of fresh) {
    const dest = path.join(APP, rel);
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest + '.part', buf);
    await rename(dest + '.part', dest);
  }
  for (const f of before.files || [])
    if (typeof f.path === 'string' && SAFE.test(f.path) && !f.path.includes('..') && !now.has(f.path))
      await rm(path.join(APP, f.path), { force: true }); // a file the new version dropped
  await writeFile(path.join(APP, 'manifest.json'), JSON.stringify(man));
  await writeFile(SOURCE, base);
  return { version: man.version, fetched: fresh.length, of: man.files.length };
}

const hello = async (port) => {
  try {
    const j = await (
      await fetch('http://127.0.0.1:' + port + '/api/hello', { signal: AbortSignal.timeout(1500) })
    ).json();
    return !!j && j.app === 'theswarm';
  } catch {
    return false;
  }
};
const free = (port) =>
  new Promise((ok) => {
    const s = net.createServer();
    s.once('error', () => ok(false));
    s.listen(port, '127.0.0.1', () => s.close(() => ok(true)));
  });

const base = await sourceOf();
if (!base && !(await read(path.join(APP, 'manifest.json'))))
  die('say where The Swarm comes from: sh theswarm.sh https://<the site>/');
await mkdir(APP, { recursive: true });
if (base) {
  try {
    const got = await install(base);
    say(
      got.fetched
        ? 'fetched ' +
            got.fetched +
            ' of ' +
            got.of +
            ' files from ' +
            base +
            ', each checked (version ' +
            got.version +
            ')'
        : 'up to date with ' + base + ' (version ' + got.version + ')',
    );
  } catch (e) {
    if (!(await read(path.join(APP, 'manifest.json'))))
      die('the site could not be reached: ' + ((e && e.message) || e));
    say('the site could not be reached (' + ((e && e.message) || e) + '): starting the copy this machine has');
  }
}
// one already running here is left as it is: the page finds it
for (const p of PORTS)
  if (await hello(p)) {
    say('already running on this machine (http://127.0.0.1:' + p + '/). Go back to the page: it carries on by itself.');
    process.exit(0);
  }
let port = 0;
for (const p of PORTS)
  if (await free(p)) {
    port = p;
    break;
  }
if (!port)
  die('the addresses The Swarm uses on this machine (' + PORTS.join(', ') + ') are all taken by something else.');

const python = process.env.SWARM_PYTHON || 'python3';
const args = [path.join(APP, 'ui', 'swarm_ui.py'), '--port', String(port), '--root', APP];
if (base) args.push('--site', base);
// (on a shared gateway address every other site there has the same origin, so the page there is not let in: the dashboard
// is opened from this machine instead)
const shared = !!base && /^\/(ipfs|ipns)\//.test(new URL(base).pathname);
say(
  shared
    ? 'starting. Open http://127.0.0.1:' + port + '/ in your browser: that is your dashboard. Ctrl+C here stops it.'
    : 'starting on http://127.0.0.1:' +
        port +
        '/ . Go back to the page: it carries on by itself. Ctrl+C here stops it.',
);
// (what The Swarm starts later by name, node and python3, must be the ones this was started with)
const env = {
  ...process.env,
  PATH: [path.dirname(process.execPath), path.isAbsolute(python) ? path.dirname(python) : '', process.env.PATH || '']
    .filter(Boolean)
    .join(path.delimiter),
};
const child = spawn(python, args, { cwd: APP, stdio: 'inherit', env });
child.on('error', (e) =>
  die(
    'Python 3 could not be started (' +
      ((e && e.message) || e) +
      '). On a Mac, run: xcode-select --install   and then the command again.',
  ),
);
child.on('exit', (code) => process.exit(code === null ? 0 : code));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => child.kill(sig));

// WHERE THE DASHBOARD SHOWS. The page the command was copied from is looking for this program, and carries on as the
// dashboard when it finds it. A browser may not let a site's page reach this machine at all (Brave does not, and Chrome
// asks first): the page then never arrives, and would go on waiting. So this waits a few seconds for the page, and where
// it has not come, opens the dashboard at its own address, which every browser allows. SWARM_NO_OPEN=1: never opens.
if (base && !shared) {
  const seen = async () => {
    try {
      const j = await (
        await fetch('http://127.0.0.1:' + port + '/api/hello', { signal: AbortSignal.timeout(1500) })
      ).json();
      return j && j.app === 'theswarm' ? (j.site ? 'page' : 'up') : '';
    } catch {
      return '';
    }
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let up = 0;
  let got = '';
  const LIMIT = Number(process.env.SWARM_ATTACH_MS) || 8000;
  for (let t = 0; t < 60000 && got !== 'page'; t += 400) {
    got = await seen();
    if (got && !up) up = Date.now();
    if (up && Date.now() - up > LIMIT) break;
    await wait(400);
  }
  if (got === 'page') say('your dashboard is in the browser, on the page you copied this from. Go back to it.');
  else if (up) {
    const own = 'http://127.0.0.1:' + port + '/';
    say('this browser is not letting that page reach this machine, so your dashboard is at its own address: ' + own);
    if (process.env.SWARM_NO_OPEN !== '1' && process.platform === 'darwin')
      spawn('open', [own], { stdio: 'ignore', detached: true })
        .on('error', () => say('open that address in your browser'))
        .unref();
  }
}
