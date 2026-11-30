# Results

What the module scores, read with care. Every measurement, dated, is in [Measured, not claimed](measured.md); what has and
has not been run is in [Status and limits](status.md).

## LFM3 1.7B in every place, the proof run: 2026-11-29

Against Nemotron 3.5 Lightning 30B, each task at its proof size (100 to 541 questions, 3,441 in all, 22 tasks), every
model asked the same questions and marked by the same checker. The trained swarm is the published SwOA
(`specs/lfm3-1.7b+lfm3-1.7b+none--nemotron35-30b.swoa.json`, arrangement 12, no adapters). Percent right:

| Body of work | The small model alone | As configured | Trained | The larger model | Verdict (margin 5 points) |
| --- | --- | --- | --- | --- | --- |
| Code (500) | 44.6 | 66.0 | 66.4 | 76.0 | short |
| Instructions (541) | 71.0 | 71.2 | 64.5 | 74.9 | short |
| Logic (500) | 16.4 | 76.6 | 83.4 | 90.4 | open |
| Math (500) | 58.4 | 87.0 | 87.2 | 88.8 | parity |
| Reasoning (600) | 12.3 | 59.0 | 92.5 | 75.3 | parity |
| Search (300) | 33.0 | 45.7 | 43.3 | 31.7 | parity |
| Tools (500) | 84.2 | 82.2 | 82.2 | 77.4 | parity |
| All 3,441 | 45.8 | 70.8 | 76.4 | 76.0 | |

Read it with care:

- Over all the questions together the trained swarm scores what the larger model does: 76.4% against 76.0%, with
  errors of 0.7 and 0.6. Training added 5.7 points to the swarm as configured (error 0.6: 312 questions better, 117 worse).
- **The total is carried by the tasks the swarm has code for.** Ten of the 22 tasks are ones training wrote code for
  (the BBH tasks of operations: arithmetic, word sorting, Dyck languages, boolean expressions, dates and the like). On
  those 1,100 questions the trained swarm has 92.0% where the larger model has 83.8% (as configured: 69.4%). On the
  other 12 tasks, 2,341 questions, it has 69.1% where the larger model has 72.3%, and that is 2.3 points below the
  swarm as configured (71.4%): training cost a little where it wrote no code.
- What training cost, by task: IFEval 71.2 to 64.5, GSM8K 86.7 to 78.7, BBH logical deduction 87 to 80. What it
  gained: Dyck languages 2 to 100, word sorting 30 to 100, date understanding 47 to 72, boolean expressions 83 to 100.
- Two tasks the larger model is weak on lift the swarm's total: Dyck languages (the larger model 31) and word sorting
  (48), both answered by code; and BFCL's "no function fits" (the swarm 90, the larger model 48).
- **Search, with its control.** Every model also answered the same 300 HotpotQA questions with no tool. The swarm:
  11.7% from what it knows, 43.3% with the tool, so searching added 31.7 points; it searched on every question, 3.3
  times a question. The larger model: 26.0% with no tool, 31.7% with it, a gain of 5.7; it did not search at all on
  150 of the 300, and was right on 48 of those. The small model alone: 18.7% and 33.0%. The swarm's lead here is its
  searching, not what it knows; and the larger model was offered the tool, never made to use it.
- By the verdict rule (parity where the gap, less 1.645 of its error, is within 5 points): parity on four bodies of
  work, short on code and instructions, open on logic. It is one run of each arrangement.
- It agrees with the 460-question check below (79.1% against 78.0%), which read the same way.

## LFM3 1.7B in every place, before training and after: 2026-11-26

Against Nemotron 3.5 Lightning 30B, 20 questions of each of 23 standard tasks. Training kept one change, on its own
questions: every instrument on, for plain questions. Percent right:

| Body of work | As configured | Trained | The larger model |
| --- | --- | --- | --- |
| Code | 75.0 | 75.0 | 90.0 |
| Math | 80.0 | 90.0 | 82.5 |
| Logic | 69.0 | 82.0 | 88.0 |
| Reasoning | 55.8 | 95.0 | 76.7 |
| Instructions | 70.0 | 70.0 | 75.0 |
| Tools | 86.0 | 86.0 | 81.0 |
| Search | 5.0 | 5.0 | 35.0 |
| All 460 | 65.2 | 79.1 | 78.0 |

Read it with care:

- This is the first run in which training bettered the swarm on standard tests: 13.9 points, with a paired error of
  1.6. Trained, the swarm reads as the larger model does (364 right against 359, within error), in 2.1 GB of memory
  against 18.
- Twenty a task is a check. A verdict needs at least a hundred, and one run does not say how far a second would
  differ.
- Most of the gain is code answering four tasks that are operations (39 of 80 to 80 of 80; the larger model 55).
  Those instruments were written after the four tasks were read, so those tasks are not an outside test of them.
- On the other 19 tasks the gain is 6.1 points (error 1.3): 68.7% to 74.7%, where the larger model has 80.0%. The
  instruments there were written from training's own questions.
- Code, instructions, tools and search did not move: training kept nothing for them. Search is the widest gap.
- The small model by itself was not asked these tasks in this run.

## LFM2.5 1.2B in every place, as configured: 2026-11-22

The module as configured (LFM2.5 1.2B in both places, the arrangement every swarm starts from, no adapters, no
instrument on) against Nemotron 3.5 Lightning 30B, 20 questions of each of 23 standard tasks, 2026-11-22. Percent right:

| Body of work | The module | The small model alone | The larger model |
| --- | --- | --- | --- |
| Code | 52.5 | 45.0 | 90.0 |
| Math | 72.5 | 22.5 | 82.5 |
| Logic | 45.0 | 4.0 | 88.0 |
| Reasoning | 43.3 | 0.8 | 76.7 |
| Instructions | 85.0 | 90.0 | 75.0 |
| Tools | 86.0 | 88.0 | 81.0 |
| Search | 10.0 | 0.0 | 30.0 |
| All 460 | 55.2 | 30.0 | 77.6 |

Read it with care:

- Twenty a task is a check. A verdict needs at least a hundred; only the two code benchmarks have been run at that
  size (95 of 200 as configured).
- Most of the module's lead over its own small model is its code, not its arrangement. On the 320 questions that are
  not tools or search: the small model asked plainly 15.6%, with the module's reply layout only 19.1%, a module of one
  slot (all of the module's code round one call) 41.9%, the whole module 51.2%, the larger model 82.5%. So the code is
  worth about 26 points and the arrangement of seven slots about 9 more, before any training.
- On this lineup training did not better the module on a benchmark. The first whole run read 50.7% and 49.6% after
  its two stages. Since then adapters are made for each drafting slot and tried by training like any other change; training
  kept a set of them for code on its own held questions (+29.6 points), and the code benchmarks at 100 questions each
  read 75 of 200 with them against 95 without. An adapter is now carried only on a request like what it was taught:
  training kept that for code too (+30.8 points), and the benchmarks read 92 of 200, and 247 of 460 on all 23 tasks
  against 254, both within error of as configured. The harm is gone; the gain is not there yet, because training's
  questions are not yet what the module is judged on ([Measured, not claimed](measured.md)).
- Search is the widest gap. A search is now a program of code that asks the module only to read: a made task of two
  chained facts went from 1 right of 30 to 30, but the live web test above, of three or four chained facts, did not
  improve.
- On 100 Instructions questions the small model alone has 75 right and the module 68. One slot asked plainly is now an
  arrangement training can keep for such requests (71 measured ahead of training).
- With every instrument on, four operation tasks read 20 of 20 where the small model alone had 0. The instruments were
  written after those tasks were read; they were then probed, with no model, on 104,520 questions by other authors and
  20,000 made at random, and answered none wrongly. Training keeps one only on wordings its trying never saw.

[Every measurement, dated](measured.md) · [What has and has not been run, and known limits](status.md)

