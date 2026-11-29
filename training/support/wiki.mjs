// wiki.mjs - THE SEARCH TEST THAT NEEDS NO WEB (training/wiki.json pins it and says why; training/support/wiki_search.py holds
// the corpus and searches it). HotpotQA's full-wiki questions, each asked of a model that is offered one tool, `search`, over a
// fixed copy of Wikipedia's opening paragraphs, and scored by whether its reply holds the answer, with HotpotQA's own exact
// match and F1 beside it. It stands where the web search
// test of the tool tests stood: that one searched the live web, so what it returned changed by the day and failed when a search
// engine refused (measured 2026-11-28: the swarm 4 of 100 against the larger model's 47, with two engines timing out or
// refusing through the swarm's asking). Here nothing is asked of the web, nothing is judged by a model, and two runs on two
// machines search the same paragraphs in the same order.
//
// It is asked as the tool tests are: through the tool relay (support/bfcl.mjs toolRelay), the same request for the larger model,
// the swarm and a small model by itself. The loop is this file's own and the same for all three:
//   the question, with `search` offered -> the model calls it or answers; each call is searched and its results handed back;
//   after `turns` steps of searching it is asked once more with no tool offered, so that it answers from what it has.
//   wikiInstalled()                       the corpus fetched, the index built, the questions drawn (training/evaluate.sh does it)
//   wikiIds()                             the questions' ids, in the order they are asked
//   openWiki()                            the search served for the run -> { base, stop }
//   wikiRun({ root, ids, base, search })  ask them of the model behind `base`; resolves to { ok, why }
//   wikiFiles(root), wikiScore(root, of)  what is kept of it, and its score, in the shapes the tool tests' have
//   normalize, exactMatch, f1Of, holds    HotpotQA's own reading of an answer (hotpot_evaluate_v1.py), and whether the reply holds it
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
export const WIKI = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'wiki.json'), 'utf8'));
export const WIKI_DIR = process.env.SWARM_WIKI_DIR || path.join(ROOT, '.work', 'wiki');
const PROGRAM = path.join(HERE, 'wiki_search.py');
// (the Python it runs on is the evaluation harness's own, which has what reads the corpus: training/evaluate.sh)
const python = () => process.env.SWARM_WIKI_PYTHON || path.join(ROOT, '.work', 'lmeval', 'venv', 'bin', 'python');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// HOW THE QUESTION IS PUT, and the one tool. A change to either is a different test: PROMPT_VERSION is part of what its answers
// are kept under (wikiPart).
// (2: it is told to search before it answers. Told only that it had the tool, the larger model answered every question of a
// first trial from memory in two seconds and searched for none (measured 2026-11-28, three questions, both ways it is asked): that
// is a test of what a model remembers of Wikipedia, which a 30B model has more of than a 1.7B one, and not of searching.)
// (3: and an answer given before any search is handed back once, with NUDGE. Told to search first, the larger model still
// answered all three from memory, both ways it is asked, searching for none (the same day). The rule is the test's and the same
// for every model: one such answer is not taken, the next is, whatever it is; how many never searched is said in the result.)
export const PROMPT_VERSION = 3;
export const questionOf = (q) =>
  'Answer the question below. You have a search tool over a copy of Wikipedia. Search before you answer, and search again where ' +
  'the first results do not hold what you need: do not answer from memory.\n\nYour final reply is the answer alone: a name, a ' +
  'place, a date, a number, or yes or no. No sentence, no explanation.\n\nQuestion: ' +
  String(q).trim();
export const SEARCH_TOOL = {
  type: 'function',
  function: {
    name: 'search',
    description:
      "Search a copy of Wikipedia by keywords. Returns the opening paragraphs of the best matching articles, each with its article's title.",
    parameters: {
      type: 'object',
      properties: { query: { type: 'string', description: 'The words to search for' } },
      required: ['query'],
    },
  },
};
export const NUDGE =
  'You have not searched yet. Search first: call the search tool with the words to look for. Then answer from what it returns.';
export const CLOSING =
  'That was the last search. Give your final reply now: the answer alone, from what you have found. No sentence, no explanation.';

// what the test's answers are kept under, beside the task: everything that makes two askings the same test
export const wikiPart = () =>
  '-wiki' +
  crypto
    .createHash('sha256')
    .update(
      JSON.stringify([
        WIKI.files.corpus.sha256,
        WIKI.files.questions.sha256,
        WIKI.sample,
        WIKI.search,
        WIKI.turns,
        WIKI.searches,
        WIKI.index,
        PROMPT_VERSION,
      ]),
    )
    .digest('hex')
    .slice(0, 10);
export const WIKI_ID = { name: 'hotpotqa-fullwiki', version: 'BEIR corpus ' + WIKI.files.corpus.rev.slice(0, 7) };
export const WIKI_NAME = 'HotpotQA full-wiki over a fixed corpus (keyword search, no web)';

export const wikiInstalled = (dir = WIKI_DIR) => {
  try {
    return spawnSync(python(), ['-I', PROGRAM, 'ready', dir], { encoding: 'utf8', timeout: 60000 }).status === 0;
  } catch {
    return false;
  }
};
const questionsIn = (dir = WIKI_DIR) => JSON.parse(fs.readFileSync(path.join(dir, 'questions.json'), 'utf8')).questions;
export const wikiIds = (dir = WIKI_DIR) => questionsIn(dir).map((q) => q.id);

// ---- HotpotQA'S OWN READING OF AN ANSWER (hotpot_evaluate_v1.py: normalize_answer, exact_match_score, f1_score)
export function normalize(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/g, '')
    .replace(/\b(a|an|the)\b/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .join(' ');
}
export const exactMatch = (said, gold) => normalize(said) === normalize(gold);
export function f1Of(said, gold) {
  const p = normalize(said);
  const g = normalize(gold);
  // (yes, no and noanswer are right only whole: the script's own rule)
  const whole = ['yes', 'no', 'noanswer'];
  if ((whole.includes(p) || whole.includes(g)) && p !== g) return 0;
  const pt = p.split(' ').filter(Boolean);
  const gt = g.split(' ').filter(Boolean);
  const left = new Map();
  for (const t of gt) left.set(t, (left.get(t) || 0) + 1);
  let same = 0;
  for (const t of pt) {
    const n = left.get(t) || 0;
    if (n > 0) {
      same += 1;
      left.set(t, n - 1);
    }
  }
  if (!same) return 0;
  const precision = same / pt.length;
  const recall = same / gt.length;
  return (2 * precision * recall) / (precision + recall);
}
// WHETHER THE REPLY HOLDS THE ANSWER: the answer's words, in order, somewhere in the reply, both read as HotpotQA's script
// reads them. This is the test's VERDICT, the figure a question is right or wrong by, and not exact match. Exact match asks
// that the reply be the answer and nothing more, so it measures how tersely a model writes as much as what it found: on a
// first trial the swarm's replies were "A. E. Housman (Alfred Edward Housman)" and "Trappist beer", then a sentence on
// Trappist beer, both right and both counted wrong (measured 2026-11-28). Whether the answer is in the generated text is the
// measure the retrieval literature uses for models that write sentences (Self-RAG's "match", FlashRAG's "acc"). Exact match and
// F1 are HotpotQA's own and are said beside it, for every model, so a reader can take whichever they trust.
// yes and no: the reply's first word (a reply that says both, or neither first, does not hold it).
export function holds(said, gold) {
  const p = normalize(said);
  const g = normalize(gold);
  if (!g) return false;
  if (['yes', 'no', 'noanswer'].includes(g)) return p.split(' ')[0] === g;
  return (' ' + p + ' ').includes(' ' + g + ' ');
}

// ---- THE SEARCH, SERVED FOR THE RUN
const freePort = () =>
  new Promise((ok, no) => {
    const s = net.createServer();
    s.once('error', no);
    s.listen(0, '127.0.0.1', () => {
      const p = s.address().port;
      s.close(() => ok(p));
    });
  });
export async function openWiki({ dir = WIKI_DIR } = {}) {
  const port = await freePort();
  const child = spawn(python(), ['-I', PROGRAM, 'serve', dir, String(port)], { stdio: ['ignore', 'ignore', 'pipe'] });
  let err = '';
  child.stderr.on('data', (c) => (err = (err + String(c)).slice(-2000)));
  const base = 'http://127.0.0.1:' + port;
  for (let i = 0; i < 120; i++) {
    if (child.exitCode !== null)
      throw new Error('the search over the fixed corpus did not start: ' + err.trim().split('\n').pop());
    try {
      const r = await fetch(base + '/ready', { signal: AbortSignal.timeout(2000) });
      if (r.ok) return { base, stop: async () => void child.kill() };
    } catch {
      /* not up yet */
    }
    await sleep(250);
  }
  child.kill();
  throw new Error('the search over the fixed corpus did not answer');
}
export async function searchAt(base, query, post = fetch) {
  const r = await post(
    base + '/search?k=' + WIKI.search.results + '&q=' + encodeURIComponent(String(query || '').slice(0, 400)),
    {
      signal: AbortSignal.timeout(60000),
    },
  );
  if (!r.ok) throw new Error('the search answered ' + r.status);
  return await r.json();
}

// ---- ONE QUESTION, of the model behind `base` (a tool relay): the loop, the same for every model
//   askOne({ base, search, question }) -> { reply, steps, searches: [query], tokens }
export async function askOne({ base, search, question, post = fetch, turns = WIKI.turns, most = WIKI.searches }) {
  const messages = [{ role: 'user', content: questionOf(question) }];
  const searches = [];
  const step = async (tools) => {
    const r = await post(base + '/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      signal: AbortSignal.timeout(900000),
      body: JSON.stringify({ model: 'model', messages, temperature: 0, stream: false, ...(tools ? { tools } : {}) }),
    });
    if (!r.ok) {
      const said = (await r.text()).slice(0, 300);
      // (a conversation that no longer fits the model's context is an answer it could not give: counted wrong, and said. Any
      // other failure is the run's, not the model's, and stops the task so that it is asked again)
      if (/context|exceed/i.test(said)) return { content: '', outOfRoom: true };
      throw new Error('it answered ' + r.status + ': ' + said.slice(0, 200));
    }
    const j = await r.json();
    return (j.choices && j.choices[0] && j.choices[0].message) || {};
  };
  let nudged = false;
  for (let n = 1; n <= turns; n++) {
    const m = await step([SEARCH_TOOL]);
    const calls = (Array.isArray(m.tool_calls) ? m.tool_calls : []).filter((c) => c && c.function && c.function.name);
    if (!calls.length) {
      // (an answer before any search: handed back once, and the step it took is not one of its steps of searching)
      if (!searches.length && !nudged && !m.outOfRoom && String(m.content || '').trim()) {
        nudged = true;
        messages.push({ role: 'assistant', content: String(m.content) }, { role: 'user', content: NUDGE });
        n -= 1;
        continue;
      }
      return {
        reply: String(m.content || '').trim(),
        steps: n,
        searches,
        ...(nudged ? { nudged: true } : {}),
        ...(m.outOfRoom ? { outOfRoom: true } : {}),
      };
    }
    // (at most `most` searches a question are run: a call past that is answered as not run)
    messages.push({ role: 'assistant', content: null, tool_calls: calls });
    for (const [i, c] of calls.entries()) {
      let out;
      if (c.function.name !== 'search') out = { error: 'no such tool: ' + c.function.name };
      else if (searches.length >= most) out = { error: 'not run: no searches left, answer from what you have' };
      else {
        let query = '';
        try {
          const a =
            typeof c.function.arguments === 'string'
              ? JSON.parse(c.function.arguments || '{}')
              : c.function.arguments || {};
          query = String(a.query ?? a.keywords ?? a.q ?? '');
        } catch {
          /* arguments that do not read: an empty search */
        }
        searches.push(query);
        out = query.trim() ? { results: await searchAt(search, query, post) } : { error: 'the search needs a query' };
      }
      messages.push({ role: 'tool', tool_call_id: c.id, name: c.function.name, content: JSON.stringify(out) });
    }
  }
  messages.push({ role: 'user', content: CLOSING });
  const m = await step(null);
  return {
    reply: String(m.content || '').trim(),
    steps: turns + 1,
    searches,
    ...(nudged ? { nudged: true } : {}),
    ...(m.outOfRoom ? { outOfRoom: true } : {}),
  };
}

// ---- WHAT IS KEPT OF IT
const answersFile = (root) => path.join(root, 'wiki', 'answers.jsonl');
const scoreFile = (root) => path.join(root, 'wiki', 'score.json');
const linesOf = (file) => {
  try {
    return fs
      .readFileSync(file, 'utf8')
      .split('\n')
      .filter((l) => l.trim())
      .map((l) => JSON.parse(l));
  } catch {
    return [];
  }
};
export function wikiFiles(root) {
  return fs.existsSync(scoreFile(root)) && fs.existsSync(answersFile(root))
    ? { results: answersFile(root), score: scoreFile(root) }
    : null;
}
// its score, in the shape the tool tests' has (support/bfcl.mjs bfclScore): value is the share of replies that hold the answer,
// and a question is right where its reply does. HotpotQA's exact match and F1 are said beside it. Each is read from the reply
// and the answer as they were kept, not from what was worked out when it was asked: a change to how an answer is read reads
// the kept replies again.
export function wikiScore(root, of = null) {
  const f = wikiFiles(root);
  if (!f) return null;
  const rows = linesOf(f.results).map((r) => ({
    ...r,
    em: exactMatch(r.reply, r.gold),
    f1: f1Of(r.reply, r.gold),
    holds: holds(r.reply, r.gold),
  }));
  const n = rows.length;
  const right = rows.filter((r) => r.holds).map((r) => r.id);
  const value = n ? right.length / n : null;
  const mean = (k) => (n ? rows.reduce((a, r) => a + Number(r[k] || 0), 0) / n : null);
  return {
    value,
    stderr: n && value !== null ? Math.sqrt((value * (1 - value)) / n) : null,
    n,
    of,
    asked: rows.map((r) => r.id),
    right,
    wrong: rows.filter((r) => !r.holds).map((r) => r.id),
    why: Object.fromEntries(
      rows
        .filter((r) => !r.holds)
        .map((r) => [
          r.id,
          ('said "' + String(r.reply).slice(0, 60) + '", the answer is "' + r.gold + '"').slice(0, 160),
        ]),
    ),
    exactMatch: n ? rows.filter((r) => r.em).length / n : null,
    f1: mean('f1'),
    searchesEach: n ? rows.reduce((a, r) => a + (r.searches || []).length, 0) / n : null,
    neverSearched: rows.filter((r) => !(r.searches || []).length).length,
    outOfRoom: rows.filter((r) => r.outOfRoom).length,
    nudged: rows.filter((r) => r.nudged).length,
  };
}

// ---- THE TEST, for the model behind `base`: every question of `ids` (none: all), its answers kept as it goes, so that a run
// that stops carries on from the question it was on. onSaid(text) is handed its progress in the form the tool tests print
// theirs ("| 2/5 ["), so that one reader serves both.
export async function wikiRun({
  root,
  ids = null,
  base,
  search,
  dir = WIKI_DIR,
  onSaid = () => {},
  post = fetch,
  halted = () => false,
}) {
  try {
    const all = questionsIn(dir);
    const want = Array.isArray(ids) && ids.length ? new Set(ids) : null;
    const qs = want ? all.filter((q) => want.has(q.id)) : all;
    fs.mkdirSync(path.join(root, 'wiki'), { recursive: true });
    const wanted = new Set(qs.map((q) => q.id));
    // (answers kept from an asking that stopped: only those of the questions asked now)
    const kept = linesOf(answersFile(root)).filter((r) => wanted.has(r.id));
    fs.writeFileSync(answersFile(root), kept.map((r) => JSON.stringify(r) + '\n').join(''));
    try {
      fs.rmSync(scoreFile(root));
    } catch {
      /* none yet */
    }
    const done = new Set(kept.map((r) => r.id));
    let i = done.size;
    onSaid('wiki: | ' + i + '/' + qs.length + ' [');
    for (const q of qs) {
      if (done.has(q.id)) continue;
      if (halted()) return { ok: false, why: 'stopped' };
      const got = await askOne({ base, search, question: q.question, post });
      const row = {
        id: q.id,
        question: q.question,
        gold: q.answer,
        reply: got.reply,
        em: exactMatch(got.reply, q.answer),
        f1: f1Of(got.reply, q.answer),
        holds: holds(got.reply, q.answer),
        steps: got.steps,
        searches: got.searches,
        ...(got.nudged ? { nudged: true } : {}),
        ...(got.outOfRoom ? { outOfRoom: true } : {}),
        type: q.type,
        level: q.level,
      };
      fs.appendFileSync(answersFile(root), JSON.stringify(row) + '\n');
      i += 1;
      onSaid('wiki: | ' + i + '/' + qs.length + ' [');
    }
    const rows = linesOf(answersFile(root));
    const n = rows.length;
    fs.writeFileSync(
      scoreFile(root),
      JSON.stringify(
        {
          test: WIKI_NAME,
          n,
          exactMatch: n ? rows.filter((r) => r.em).length / n : null,
          f1: n ? rows.reduce((a, r) => a + r.f1, 0) / n : null,
          holds: n ? rows.filter((r) => r.holds).length / n : null,
          sample: WIKI.sample,
          corpus: WIKI.files.corpus,
          questions: WIKI.files.questions,
          search: WIKI.search,
          turns: WIKI.turns,
          searches: WIKI.searches,
          prompt: PROMPT_VERSION,
        },
        null,
        1,
      ),
    );
    return { ok: true };
  } catch (e) {
    return { ok: false, why: String((e && e.message) || e).slice(0, 240) };
  }
}
