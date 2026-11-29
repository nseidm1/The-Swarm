#!/usr/bin/env node
// published.mjs - WHICH ARRANGEMENT THE MODULE IS SERVED WITH, WHEN IT IS SERVED AS IT IS CONFIGURED (bin/serve.sh, the page's
// Serve the module). Three cases, in this order:
//   learned     this machine has trained this lineup (src/learned/): what it kept here is served, as before
//   published   it has not, and specs/ holds a SwOA for this lineup: the swarm that spec describes is served. A spec is only
//               ever written there by a full proof run that finished (ui/data.py publish), so a fresh clone that picks the
//               lineup and presses Serve gets the trained swarm that was measured, with the adapters it pins
//   start       neither: the arrangement every swarm starts from (src/briefs.json)
// A published spec that cannot be built here (changed since it was written, or an adapter it pins is missing or is not the
// pinned one) is not served: the lineup is served from where it starts, and `why` says so. Nothing is fetched or written here.
//   node bin/published.mjs          -> { from, name?, file?, why? } as JSON
//   node bin/published.mjs path     -> the spec's file where from is 'published', else nothing
// A SwOA is named by its configuration and the larger model it was trained toward (<small models>+<decider>--<larger>). Serving
// asks nothing of the larger model, so a spec for this lineup is taken whichever larger model is configured here: the one for
// the configured larger model first, else the newest written.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SPECS_DIR = path.resolve(HERE, '..', 'specs');
const END = '.swoa.json';

// the specs there are for a lineup: [{ name, file, at }], the configured larger model's first, then the newest written
export function specsFor({ specsDir = SPECS_DIR, configId, configKey }) {
  let names = [];
  try {
    names = fs.readdirSync(specsDir).filter((f) => f.endsWith(END));
  } catch {
    return [];
  }
  const out = [];
  for (const f of names) {
    const name = f.slice(0, -END.length);
    if (name !== configKey && !name.startsWith(configId + '--')) continue;
    let at = '';
    try {
      at = String((JSON.parse(fs.readFileSync(path.join(specsDir, f), 'utf8')).swoa || {}).writtenAt || '');
    } catch {
      /* one that does not read is found out when it is built */
    }
    out.push({ name, file: path.join(specsDir, f), at });
  }
  return out.sort(
    (a, b) => (b.name === configKey) - (a.name === configKey) || (a.at < b.at ? 1 : a.at > b.at ? -1 : 0),
  );
}

// build(file) throws where the spec cannot be made into a swarm here (src/spec.mjs fromSpec: it reads it, checks its hash and
// finds and checks every adapter it pins)
export function servedFrom({ specsDir = SPECS_DIR, configId, configKey, learned, build }) {
  if (learned) return { from: 'learned' };
  const found = specsFor({ specsDir, configId, configKey });
  if (!found.length) return { from: 'start' };
  const why = [];
  for (const s of found) {
    try {
      build(s.file);
      return { from: 'published', name: s.name, file: s.file };
    } catch (e) {
      why.push(s.name + ': ' + String((e && e.message) || e));
    }
  }
  return {
    from: 'start',
    why: 'a SwOA is published for this lineup and cannot be served here (' + why.join('; ').slice(0, 400) + ')',
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { CONFIG_ID, CONFIG_KEY } = await import('../src/catalog.mjs');
  const { readLearned } = await import('../src/learned.mjs');
  const { fromSpec } = await import('../src/spec.mjs');
  const got = servedFrom({
    configId: CONFIG_ID,
    configKey: CONFIG_KEY,
    learned: !!readLearned(),
    build: (f) => fromSpec(f),
  });
  if (process.argv[2] === 'path') {
    if (got.from === 'published') console.log(got.file);
  } else console.log(JSON.stringify(got));
}
