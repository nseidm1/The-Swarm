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
//   first the question with NO tool (the control: what the model already knew);
//   then, in a new conversation, the question with `search` offered -> the model calls it or answers, as it chooses; each call
//   is searched and its results handed back; after `turns` steps of searching it is asked once more with no tool offered.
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
// (4: NOTHING IS DONE TO MAKE A MODEL SEARCH. Versions 2 and 3 told it to search first and handed back, once, an answer given
// before any search: on the proof run of LFM3 1.7B the larger model's answer was handed back on 264 of its 300 questions, so the
// test measured that rule more than the model, and no published protocol has one. A model is offered the tool and decides.
// What that leaves unmeasured, how much of its score is what it already knew, is measured by the control: closedOf.)
// (5: THE QUESTION COMES FIRST, and what is said of the tool and of the form of the answer after it. With the form of the
// answer said before the question, the larger model answered every question of a trial at once and searched for none of six,
// both ways it is asked (measured 2026-11-29). The tool tests found the same of it on the Berkeley web search test and say why
// (support/bfcl.mjs formAfter: it reads words on the form of its answer as its whole instruction): a test that then scored it
// would measure how it reads one message. The words are the same; only their order is the one it searches by.)
export const PROMPT_VERSION = 5;
const FORM =
  'Your final reply is the answer alone: a name, a place, a date, a number, or yes or no. No sentence, no explanation.';
export const questionOf = (q) =>
  'Question: ' +
  String(q).trim() +
  '\n\nYou have a search tool over a copy of Wikipedia: you may use it to look up what you need, as many times as you need.\n\n' +
  FORM;
// THE CONTROL: the same question with no tool, answered from what the model knows. Its words differ from questionOf's only in
// what they say of the tool.
export const closedOf = (q) => 'Question: ' + String(q).trim() + '\n\nAnswer from what you know.\n\n' + FORM;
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
        'control',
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
  for (let n = 1; n <= turns; n++) {
    const m = await step([SEARCH_TOOL]);
    const calls = (Array.isArray(m.tool_calls) ? m.tool_calls : []).filter((c) => c && c.function && c.function.name);
    // (a reply is its answer, whether it searched or not: nothing is handed back)
    if (!calls.length)
      return { reply: String(m.content || '').trim(), steps: n, searches, ...(m.outOfRoom ? { outOfRoom: true } : {}) };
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
    ...(m.outOfRoom ? { outOfRoom: true } : {}),
  };
}

// THE CONTROL, of the same model: the question with no tool offered, one reply
//   askClosed({ base, question }) -> { reply }
export async function askClosed({ base, question, post = fetch }) {
  const r = await post(base + '/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    signal: AbortSignal.timeout(900000),
    body: JSON.stringify({
      model: 'model',
      messages: [{ role: 'user', content: closedOf(question) }],
      temperature: 0,
      stream: false,
    }),
  });
  if (!r.ok) throw new Error('it answered ' + r.status + ': ' + (await r.text()).slice(0, 200));
  const j = await r.json();
  return { reply: String(((j.choices && j.choices[0] && j.choices[0].message) || {}).content || '').trim() };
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
    // (the control: the same questions with no tool. What searching added is the one less the other, on the same questions)
    closed: n
      ? {
          value: rows.filter((r) => holds(r.closed, r.gold)).length / n,
          exactMatch: rows.filter((r) => exactMatch(r.closed, r.gold)).length / n,
          f1: rows.reduce((a, r) => a + f1Of(r.closed, r.gold), 0) / n,
        }
      : null,
    gain: n ? value - rows.filter((r) => holds(r.closed, r.gold)).length / n : null,
    // (of the questions it answered without searching, how many it had right: what its own memory was worth with the tool there)
    rightUnsearched: rows.filter((r) => !(r.searches || []).length && r.holds).length,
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
      // (the control first, in a conversation of its own: nothing found by searching can reach it)
      const shut = await askClosed({ base, question: q.question, post });
      const got = await askOne({ base, search, question: q.question, post });
      const row = {
        id: q.id,
        question: q.question,
        gold: q.answer,
        closed: shut.reply,
        reply: got.reply,
        em: exactMatch(got.reply, q.answer),
        f1: f1Of(got.reply, q.answer),
        holds: holds(got.reply, q.answer),
        steps: got.steps,
        searches: got.searches,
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
          closedHolds: n ? rows.filter((r) => holds(r.closed, r.gold)).length / n : null,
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
