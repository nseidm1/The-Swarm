# Changelog

What changed, for a person deciding whether to update. Newest first. Versions follow [Semantic Versioning](https://semver.org).

## 0.1.0 (not yet released)

The first version.

- **Where a browser keeps the site's page from your machine, the dashboard opens at its own address** (2026-11-30).
  Brave does not let a site's page reach a program on the machine it is open on, and Chrome asks first, so the page
  the command was copied from could go on "Waiting for the command" beside a Swarm that was running. The launcher now
  waits a few seconds for that page to arrive; where it has not, it opens the dashboard at `http://127.0.0.1:<port>/`,
  which every browser allows, and says so. The waiting page says the same after twenty seconds.

- **A site copy's version covers its page** (2026-11-30). The version `ui/snapshot.py` gives a site copy was worked out
  from the files The Swarm runs from. The page is made by that tool and is not one of them, so a change to the page
  alone left the version as it was, and a publisher was told there was nothing new to publish. The version now covers
  the page too, without the moments written into it, so the same repository still gives the same version.

- **On a site, the page waits for the browser's leave to reach your machine** (2026-11-30). Chrome asks before a
  site's page may reach a program on the machine it is open on. The page looked for The Swarm for a second at a time
  and gave up, so with that question unanswered (or refused) it went on saying "Not running right now" beside a
  Swarm that was running. It now waits for the answer and says what the question is for, and where the browser has
  refused it says how to allow it. The box's state line follows the same steps as The Crew's Start card: nothing is
  shown or looked for until the command is copied, then "Waiting for the command" with a way to stop looking, then
  running, with the page carrying over to it.

- **A site carries what the dashboard needs to run, not the whole repository** (2026-11-30). What `ui/snapshot.py`
  writes for a site held every committed file, so the copy was about 10 MB, more than half of it the documentation's
  pictures. It now holds the program, training with its published proofs, the published SwOAs, `package.json` and the
  README, LICENSE and NOTICE: about 3 MB. The documentation, the checks and the repository's own housekeeping files
  are left for a clone; nothing that runs reads them. The one command fetches less and starts the same dashboard.

- **The dashboard can be put on a site, and started from it with one command** (2026-11-30). The dashboard is a page
  served by a program on your own machine; a site that only serves files had no way to show it. `python3 ui/snapshot.py
  <folder>` now writes, for such a site, the dashboard's page, the repository as it is committed (whole, its published
  SwOAs with it) with a list of every file's SHA-256, and a launcher. On the site the page looks and works as the
  dashboard does, and is the page a fresh clone would show; what runs or changes something opens **Start The Swarm on
  this machine**, with one command to paste. That command fetches The Swarm from the site, checks every file against
  the site's list, and starts it on `127.0.0.1`; the page finds it and carries on as the live dashboard, with no new
  page. What you get is what cloning the repository would give you. Nothing has to be installed first: where the Mac
  has no Node.js or no Python 3, the launcher fetches their own builds into `~/.theswarm`, each checked against its
  publisher's checksum, and changes nothing else. The program lets in the page of the site it was started from and no
  other (`--site`); started without one, it accepts nothing from outside the machine, as before. The launcher is for a
  Mac with Apple silicon: it was proven on one with 64 GB of memory, which holds the swarm and the 30B model it was
  trained against and not much more, and it says so where a Mac has less. A part of the page that names places under
  your own folder (what is installed on your machine) is left off the site. (First published, the one command stopped
  twice at what the gateway would not serve, though the pin held it: `package.json.txt`, answered 502 as `package.json`
  is, and everything in a folder called `bin`, answered 404. On a site they now go as `pkg-json.txt` and `programs/`;
  the list gives each file's true name, and that is the name it is written under on your machine.)
- **A merge request that publishes a SwOA no longer fails the formatting check** (2026-11-29). Publish writes
  `specs/<name>.swoa.json` whole, in its own layout, and the check that every file is formatted failed on it. A
  published SwOA is now passed by the formatter, like the other files the trainers write whole; its hashes are of its
  content, not its layout, so nothing about a spec changes.
- **The search test is fitted to nothing and makes no model search** (2026-11-29). As first built it told a model
  to search first and handed back, once, an answer given before any search: on the proof run of LFM3 1.7B the larger
  model's answer was handed back on 264 of 300 questions, so the test measured that rule. And what a search returned was
  sized to the swarm's context. Neither would stand: no published protocol hands an answer back, and a test shaped to
  the system it measures favours it. Now a model is offered the tool and decides; every model also answers the same
  questions with no tool, and a result says what searching added over what it already knew; a search returns five whole
  passages and a question may make five, a published setting (R3-RAG's), and a conversation that no longer fits a model
  counts against it and is said. A result carries figures other people measured on HotpotQA, each from its paper, to
  set ours beside.
- **Publish opens a merge request, after asking** (2026-11-29). The SwOA spec's button wrote files into `specs/` and
  left the rest to git. It now reads **Publish as a merge request**: it says what it will do and waits for a yes, then
  commits the SwOA's own files, and only those, to a new branch made from the remote's main branch, pushes it with your
  own git sign-in, and opens a merge request (by the GitHub CLI where it is signed in; otherwise it gives the address
  that opens one). Your working copy, the branch you are on and anything unfinished there are not touched. A full proof
  run that ends still only writes the files: a push is a person's act. `python3 ui/publish.py --propose` does the same.
- **A fresh clone serves the trained swarm** (2026-11-29). Serve the module served the lineup as this machine had
  trained it, so on a fresh clone it served the untrained arrangement even where a proven SwOA for that lineup was in
  `specs/`. It now serves the published SwOA where this machine has not trained the lineup, and the button says which
  it will load: trained here, trained (published), or untrained.
- **Only a lineup that finished a full proof run is published, and its adapters go with it** (2026-11-29). A SwOA
  could be published after any proof-size evaluation, and the adapters it pinned stayed on the machine that made them:
  a clone had a spec it could not serve. Publishing now needs the whole run to have ended as a proof run of every body
  of work that trains every class, with both evaluations done; such a run writes the SwOA to `specs/` when it ends, with
  its card and its adapters beside it (`<name>.swoa.adapters/`). `python3 ui/publish.py` does the same from a terminal.
  Nothing is committed for you.
- **The Evaluate card no longer shows boxes that choose nothing** (2026-11-29). Its boxes for which bodies of work
  and which harnesses to ask belonged to the card's own Evaluate button. That button went when the Run card became the
  one that starts and stops, and the whole run asks every test; the boxes stayed, steered nothing, and read as if the
  bodies left unticked had not been evaluated. They are drawn only where the card's own button is.
- **The Uninstall Helper lists everything an evaluation keeps** (2026-11-28). It lists the fixed copy of Wikipedia
  behind the search test and its index (about 4 GB), and each small model's own answers, plain and laid out, among the
  evaluations' answers: those were kept and could not be taken out from the page. SearXNG is still listed where it is
  installed, and says that no test asks for it now.
- **Search is measured with no web** (2026-11-28). The search test was the Berkeley leaderboard's web search category,
  which searches the live web: what it returned changed by the day and it failed when a search engine refused (on the
  proof run of LFM3 1.7B the swarm read 4 of 100 against the larger model's 47, with two engines timing out or refusing
  while the swarm was asked). It is replaced by HotpotQA's full-wiki questions (300 of the 7,405, drawn the same on
  every machine), each model offered one search tool over a fixed copy of Wikipedia's opening paragraphs, searched by
  keyword. A question is right where the reply holds the answer's words; HotpotQA's own exact match and F1 are said
  beside it, since exact match counts a right answer wrong for one word more. A model is told to search first, and an answer
  given before any search is handed back once: asked plainly, the larger model answered from memory and searched for
  nothing. Evaluating Search fetches the corpus the first time (about 1 GB from Hugging Face, each file checked against
  its SHA-256) and builds its index here (about 3 GB, two minutes); nothing is asked of the web and no model judges an
  answer. `training/wiki.json` pins all of it.
- **The small model by itself is read as the module reads its own** (2026-11-28). A small model served with its
  thinking off may still write an answer, a stray `</think>`, and its reply again. The module takes that out of every
  slot's reply; the laid-out baseline did not, so the tag reached the harness inside the answer and the reply was
  counted unread: 509 of 1,300 replies to the twelve BBH tests, 193 of them with the right answer standing before the
  tag. A baseline that low flatters the swarm set beside it. The laid-out baseline now has its thinking taken out, and
  where the answer stands in the test's form before the tag and not after it, that part is read. Which part is read
  goes by the form alone, never by what the right answer is. Only that baseline is asked again.
- **A result says what the swarm scores where it has code for the kind of question, and where it has none**
  (2026-11-28). The module has readers that take some kinds of question apart and work the answer out (who tells the
  truth, a date so many days on, brackets to close), and ten of the BBH tests are of those kinds. One figure over
  every test hid that. A result now carries the figures apart (`split`: every test, the tests the module has such code
  for, the tests it has none for), each with the larger model and the small model by itself beside the swarm. Which
  tests are which is said in `training/equivalence.json` (`solver`).

- **A reply closed as the examples close keeps the whole answer** (2026-11-28). Where two worked examples both ended
  "the answer is: } >" and "the answer is: } }", the bracket their answers shared was taken for part of the closing
  words, and every answer said after them had a bracket too many: code closed the brackets right and the reply was
  wrong (2 of 96 made questions, the same one on both draws). The closing words now end on a word.
- **The ring at a card's head has room for its number** (2026-11-28). A share written to the hundredth stood
  2px from the ring; the ring is larger and its line a little thinner, and the number has 10px on each side.
- **The pictures in the README and the dashboard guide are retaken** (2026-11-28) in the dashboard's dark look,
  each with its description brought up to what it shows. They were taken while a run was going, so the run and
  Evaluate cards show one in hand.
- **The larger model's memory is measured as the swarm's is** (2026-11-28). The Memory saved card set a measured
  swarm, drawn in its parts, beside the larger model's listed size drawn as one block. The page now reads what the
  larger model's own process holds while it serves, keeps the newest reading, and draws its bar in two parts: its
  files, and its context and working memory. The saving is worked out from the two measurements, and the card says
  what the larger model is listed at.
- **What the swarm works with is named, with where to find each** (2026-11-28). The foot of the dashboard and the
  README list the engines it runs on and the makers of the models it offers, each with its own page and the X account
  that page itself gives. Credit, not endorsement.
- **The dashboard's new look, made readable throughout** (2026-11-28). The main button's words were light on a
  light gold fill, and a button that could not be pressed was that fill faded with faded words on it: neither could
  be read. The words are now dark on the gold; a control that cannot be pressed is flat and edged, with words that
  can be read; no type is under 10px, and only the headings of the tightest tables are under 11; a field's edge can be seen against its card; nothing moves for a reader who
  asked for no motion; and the pass button that waits for a run names the line that says why, for a screen reader.
- **The dashboard takes The Crew's look** (2026-11-28). One dark look: smoked glass over a night ground, a serif
  title, and the same greens, reds and golds for right, wrong and running. Its two typefaces are carried in
  `ui/fonts` and served by the page itself, so nothing is asked of another site. Nothing the page shows or does
  has changed.
- **A reader's form is never the reply, and a comparison is held to a sentence** (2026-11-28). Two things the last
  made questions showed with a model reading. Where nothing was settled, the first thing written went out as the
  reply, and that was the reader's form (4 of 480). And a table of six ferries was read as comparisons of one ferry
  with each other, by two readers alike, and code gave the wrong ferry: a comparison now stands only where one
  sentence of the question names both.
- **Code answers three more ways of asking, and a reading is held to the question** (2026-11-28). Made questions of
  dates, of words to order and of brackets, harder and worded as nobody here had worded them, read 21 of 48, 35 of 48
  (3 of 16 told as a story) and 1 of 48. What was found, and what was done:
  - **Brackets** are closed by code wherever the one run of them stands in the question; it read only a run at the
    end or the head. With no model: 0 of 48 to 48 of 48, and a question that only holds brackets is still left alone.
  - **A date of several lengths of time**, and one told from yesterday or the day after tomorrow. The form held one
    length; a question of two was read as its first alone, by two readers alike (8 of 9 such answers).
  - **A reading is held to the question by code.** Every length of time the question names is in the reading, as
    many and no more, each going the way its words say. A reading that fails this gives no answer and the question
    goes on as it would have.
  - **Words to order that are told, not set out,** are picked out by a model and ordered by code (a new form). The
    reader points and code copies: where the question sets the list out in a sentence, the words ordered are the
    question's own, since a small reader copying twenty made-up words changes one.
  - **What the question's own words settle, code settles.** A date written with its month by name is read by code
    (a reader gave one the question did not hold); a length's amount has no sign; and where the words say which way a
    length goes, that is the way it goes, so a reader that has the length and takes "earlier" for later is put right
    and not refused. The kept readings of 96 date questions, worked out again by this: 92 answered where 79 were, and
    none wrong.
  - **What a reader is asked is kept small.** Which day a date is told of ("yesterday was") is read by code from the
    question's words, not asked. The date form is shown with two worked examples, of one length and of two: shown one
    of two only, a reader gave a question of one length a second step of nothing, and every such reading was refused.
  - With a reader that cannot misread, the date form answers 44 of 48 made questions, all of them right, and the
    ordering form 48 of 48. What the models then read of them is a measurement of its own.
  - Two small things: a label said twice before a question ("Q: Question:") is taken off; a reply that says over
    what its writer was told to do is not sent.
- **A call's arguments are held to the conversation** (2026-11-28). On training's held turns with tools the module
  and its small model alone were wrong on the same questions, every drafter alike, in two ways code can see: a path
  the request names was given a slash before it (asked what is in the scripts folder, every drafter looked in
  `/scripts`), and a date was passed that nobody gave. A path is now given as the request names it, and where a date
  was made up the step is a question back. `plan.heldCalls: false` leaves it out.
- **Which classes answered a task is written beside its kept answers** (2026-11-28). Every standard task's requests
  fall in one class of input (measured on the 3,341 a full-size run kept), though a turn with tools also asks the
  plain answer path to read a page. An evaluation now writes, beside each task's kept answers, the classes whose
  arrangement answered it and each one's fingerprint. Nothing reads it yet: it is what a later evaluation needs to ask
  again only the tasks of a class that changed, and it cannot be written afterwards.
- **Training asks three harder kinds** (2026-11-28): a date reached by two or three lengths of time, words to order
  told as a story, and brackets with the asking after them. Training's own questions of those three things were
  right 6 of 6, so a change that mends the harder ones had nowhere to be kept. They stand after every other kind: no
  earlier question changes by a letter, and a class's figures are still told of the kinds as they were.
- **A search over chained facts is followed to its end** (2026-11-27). The search program was measured with its
  reading done by code that cannot misread, on a made web of chained facts: it answered 13 of 72 questions, so the
  fault was the program's and no model's. Three things, each mended: a page a search names first that was already
  opened, for the fact before, was passed over and the fact never read where it stood; a clause that itself hangs on
  a named thing ("the town where the mayor of the capital of Aldo was born") was looked up whole; and a clause set
  apart from its thing by the asking ("was the town founded where Ada Brim was born") was looked up whole. After:
  72 of 72, in fewer searches and pages. With the models, on 30 such questions over two draws: 60 of 60 where it had
  12, at 4.9 seconds a question where it took 18.7; the module with the program off has 23 and its small model alone
  21. The made web is clean, and the live web is not: this says the program now follows a chain, not what a
  standard test of searching will read.
- **Carry on does again what was touched** (2026-11-27). A step of the whole run was passed over because the run's
  status said it had ended well. That says nothing of the programs: a trainer changed since then was not run again,
  and the old arrangement was measured as if it were the new trainer's. Each step is now written down with what made
  it: the programs it runs and everything they bring in, the module's own files, the policy and the questions, and
  the arrangement an evaluation measures. Carried on, a step is passed over only where all of that is as it was.
  Otherwise it is done again, and the page says which stage and what changed before the button is pressed. A run
  begun before this takes its finished steps as made by what is here now.
- **Kept answers are named by the code that asks** (2026-11-27). The larger model's kept answers, and each small
  model's, were reused by a version number bumped by hand, from memory: whether to bump it was a person's opinion,
  and a change that was not bumped reused answers asked another way. The code that asks (the relay, the harness's
  arguments, how a tools test and its search are run) now has a fingerprint, and it is part of every kept folder's
  name. Change how a model is asked and every model is asked again, with nothing to decide. A line that is only a
  comment does not count. The answers kept before this are still found.
- **A probe's leads are judged by training first** (2026-11-27). The class stage puts one change, the best on its
  train questions, on its held questions. A change that gains on held questions and is not the best on train was
  never seen there. Training now reads leads for a class (`training/results/<configuration>/leads.json`), puts each on
  its own held questions before its first round, and keeps it by the rule every change is kept by. A lead is never
  adopted unjudged, and one judged on an arrangement is not judged on it again.
- **What three conversation passes could not mend** (2026-11-24). One swarm's passes kept one change and then
  nothing: everything still wrong sat in three kinds of turn. Five things came of reading its replies:
  - **A fix.** The answer line lost every `*` and `_`, so a function given there read `return n  5` and a name like
    `sum_list` read `sumlist`. Marks of emphasis round an answer still come off; code is left as it is.
  - **The answer alone** is a change training can try: the settled answer with no work before it.
  - **A change can be kept for one kind of request** within a class (`plan.for`): a turn that asks nothing, one
    asking for code inside a conversation, one after the person said how to answer. Each is told by code.
  - **A turn that asks nothing** can so be answered by one slot, tidied, while every other turn is drafted as before.
  - **What a class is short on makes candidates:** the changes worth keeping for a kind of request it is wrong on,
    and the round's own best change for that kind, kept for it alone.
- **What was still wrong after that** (2026-11-24), read from the replies again:
  - An offer of more help put as a question ("Anything else you need?", "What else can I do for you?") is tidied
    off as "Let me know if you need anything else." is.
  - A share of a number ("15% of 60", "15 per cent of 60") is read by the instrument that works out a sum, where it
    is the whole of the question.
  - Code can be written for a turn of a conversation: the function is given the last message, shown the answer the
    conversation says is right, and vetted by the conversation's own reading. A function may be silent on a question
    it was shown, and a refused function's code is kept with the refusal.
- **How far a run has come is written to the hundredth** (2026-11-26). On an evaluation of 12,660 questions the ring
  moved a point in about ten minutes and the run's share a point in forty. While a run goes, the ring and the line
  under it now read as "31.98%" and "7.99% of the run": cut, never rounded up, and 99.99% at most. A score, with
  nothing running, is still written whole.
- **The first whole run in which training bettered the swarm is written down** (2026-11-26). LFM3 1.7B in every
  place read 65.2% as configured and 79.1% trained, against 78.0% for the 30B model, on 460 questions of standard
  tests. The README, `docs/results.md`, `docs/status.md` and `docs/measured.md` now say so, with its limits: twenty
  questions a task, one run, and most of the gain on four tasks read before their instruments were written. They
  also no longer say a 27B swarm holds 14.7 GB at most.
- **Context for what works at once, on any lineup** (2026-11-26). A swarm of Bonsai 2.5 27B was slow and held 20 GB,
  more than the 30B model it is measured against. Watched for ninety seconds, it had one or two of its twelve slots
  working, and every slot held a full share of context. Three things came of it:
  - **A model is given context for what works together, in one pool.** How much is worked out from the lineup: the
    widest stage of the arrangement, times the questions it can be asked at once, which are as many as keep the context
    within what the model's own weights take (three at most). Measured: Bonsai 2.5 27B held 14.7 GB in a short trial
    where it held 20, though a long evaluation later reached 17.8 GB and was rising (the pool does not bound it); LFM3 1.7B is served as it was, with room for three questions at once. `SWARM_QUESTIONS` names another
    number.
  - **A second question does not wait behind the first.** A call whose own server slot another question is using goes
    to one that is free. The served module gains by it when several programs ask at once. The evaluation and training
    still ask one question at a time, so the seconds a question they report mean what they meant.
  - **What a task cost in tokens is written down.** Beside the seconds, an evaluation now keeps what the swarm's
    models read, still held and wrote on each task. Bonsai 2.5 27B reads 280 tokens a second and writes 28, so on one
    question a quarter of its time went on reading the question again in each slot and over half on writing.
  - **No writer where every draft agrees** is a change training can try (`writeAs: 'agreed'`). Where the drafts
    agree there is already a draft that gives the answer and its work, and on that question the writer spent 21 of
    52 seconds writing one of them out again. Where the drafts differed the writer still writes the reply. It is tried
    for each class in the time stage, which keeps a change only where held questions are answered no worse and at
    least 15% sooner.
  - **The memory on the page is the swarm's as it is served now.** The most seen was carried from one stage to the
    next for a lineup however it was served, so a swarm given less context still read 19.8 GB, the most its earlier
    serving had reached, while it stood at 14. A kept figure is now carried only where the swarm is served as it was
    then.
  - The SwOA specification says the same (S2.4.6, S2.7.1, S3.2.3, O.8.3). `plan.writeAs` gained the value `agreed`;
    no other field of a spec changed.
- **An evaluation's last minutes read rightly** (2026-11-26). Three things the dashboard said wrongly while a run was
  on its last task. The run read "100% of the run" before it had ended: a run still going now rounds down and stops at
  99%. The web search tasks read "2 s a question, about 28 s left" for the ten minutes each way of asking took, because
  a question there is many turns and the time was counted by the turn: it is now read from the task, with the ways of
  asking still to come counted in. And a fetched page that is no text left a line of unreadable bytes under the
  question: they are no longer shown. Nothing that is sent to a model changed.
- **Training that was stopped carries on** (2026-11-26). Stop during training used to cost everything the step had done:
  started again, it asked every question as the swarm stood and tried every change again (half an hour of one class was
  lost to one Stop and Start). The step now writes down every answer as it comes, the swarm's and what a model wrote when
  asked for code, and started again it takes each from there until the one it was stopped on. It passes through what it
  had done in a moment and goes on. It begins again only where the answers would be of something else: another lineup,
  other settings, a change to the module, or an arrangement something else changed in between. A step that finishes
  leaves nothing to carry on. The larger model is now loaded only when it is first asked to write.
- **A fix: a run carried on shows the step it is in** (2026-11-26). Carried on into training after a stop in the last
  evaluation, the card showed the evaluation running beside the training, the training as "running · 120 min" from its
  end before, and the ring at 62%, read from the record of the training that had ended. A step the run was stopped in
  is no longer shown in hand, a step taken again has no time yet, and a record older than the training in hand is not
  counted: on the card's ring, and in the plan, which showed the round and the changes tried of the training before
  while this one was still asking its first questions.
- **Training in a run takes the time it needs** (2026-11-25). A run ended its training step at two hours whatever was
  left. That limit was set when the step took twenty minutes; it has grown since, and a run stopped by it had trained
  turns with tools and conversations, was part way through requests for code, and never reached plain questions, which
  are most of what a benchmark asks. Now:
  - **No limit unless you choose one.** **Training time** on the Run Intelligence Training card: until it is done, or 2,
    4 or 8 hours at most (`run.sh --train-minutes`). With a most, training ends there with what it kept.
  - **Plain questions are trained first**, then turns with tools, requests for code and conversations, so a run ended
    early has trained what most requests are. Each class is trained by itself, so the order changes nothing it keeps.
- **A fix: training that ends at its time limit is not called a failure** (2026-11-25). A run gives training two hours
  unless told otherwise, ends it there with what it kept, and goes on to measure that. The dashboard read
  "failed · 120 min" of a run doing exactly this. It now reads "ended at its time limit", counts the step as taken, and
  the plan says how far training had come: the classes trained to the end and what each kept, the one in hand, and any
  class not reached.
- **A fix: the intelligence run's ring during training** (2026-11-25). While the run trained, the ring showed the
  question in hand of the one change being tried, so it ran to 100% and fell back with every change, about ninety times
  a round; and the share of the run beside it counted training as a small part of a full pass, most of which this run
  never takes. On a run 61% of the way through its training step the card read 93% of the step and 55% of the run. Both
  now read how far the training step itself has come: the classes done, and in the one in hand the rounds and the
  changes tried. The same run read 62% and 65%. On the Evaluate card, the share of the larger model's score was said
  two ways (83.5% in the headline, 83.6% under "As configured"): both now round down.
- **A fix: the picture of the swarm showed nothing through a turn with tools** (2026-11-25). A turn with tools is
  answered another way than a plain question, and told nobody what each slot did: through a tools test of an
  evaluation, and through the training of such turns, every slot read idle. What each slot did in the turn is now
  written when the turn ends (what it said, how long it took). It is not yet shown working while the turn is in hand.
- **An evaluation says from its first second what it has kept, and the page shows the slots at work** (2026-11-25).
  - The evaluator reads which answers are kept for every model it will ask before it asks any (it read them as each
    model's turn came). A run carried on shows at once what is left to do.
  - A fix: the small model with its reply laid out was left "waiting" on every task whose answers were kept, and
    was listed for the tests of calling tools, which it is never asked.
  - A fix: one model in both places was listed by itself twice.
  - A fix: the picture of the swarm showed every slot idle through an evaluation. The evaluator has always written
    each slot's state; the page believed that note only from a training session. It now shows the slots while an
    evaluation asks the swarm.
- **A fix: a run carried on no longer reads 0% while its answers are kept** (2026-11-25). An evaluation that is
  carried on finds which answers it has kept for a model only when that model's turn comes. Until then the cards
  counted that model as having answered nothing: "0 of 460 questions finished · 0%" while the larger model was on its
  last task. The count is now of the models that have had their turn, and says who is still to come; the run's ring
  counts every model the evaluation will ask from the start, so it does not go back when one is listed.
- **The plan says what each stage of the intelligence run is for** (2026-11-25). Under **The plan being carried
  out**, the run is set out stage by stage: what each of its four stages does, what it leaves for the next, and where
  it stands. The stage in hand is opened out to this moment: for an evaluation, each model it asks in the order it
  asks them, how far through the tasks each is, and the questions every one has answered. A stage the run was stopped
  in says how Carry on goes on. It had said "the intelligence run, training" through all four.
- **A fix: an evaluation's cards count every model it asks** (2026-11-25). An evaluation asks the larger model, the
  swarm, and then each small model by itself, twice. The cards counted the first two: for the hour after, they read
  "23 of 23 tasks asked" and 100%, and named the larger model as the one answering. The line of tasks, the bar, the
  count of questions finished, the run's ring and the name of the one answering now take every one of them. And the
  words "compared when both have answered" are gone from under each task.
- **The two run cards say how far they are the same way** (2026-11-25). The intelligence run's ring and the two
  lines beside it now have the conversation run's shape: while it runs, the step in hand ("of this step") with the pass
  and the share of the run under it ("pass 3 · 24% of the run"); with nothing running, where the module stands (its
  score on the benchmark questions of the last evaluation, "after pass 2"), as the conversation run shows its held
  conversations.
- **Code does more outside plain questions** (2026-11-25).
  - **A small sum asked in passing** is an instrument: a share of a number, so many things at a price each, days in
    weeks, hours and minutes, two numbers added, with the courtesies people put round one and two asked at once.
    With every instrument on, code now answers 132 of 202 held conversation questions where it answered 58, all good.
  - **In a turn with tools**, an instrument that is on answers a message that is its operation, and nothing is
    called: "What is 12 times 15?" was being searched for.
  - **A fix:** a question read as a number and what is done to it has to use every figure of the question. Two
    questions of buying and selling had been read so, and answered wrongly.
- **Two kinds of question added, with every earlier figure left as it was** (2026-11-25). Who holds what after
  things have changed hands, and whether steps and turns lead back to where they began: each with a form, the code
  that works it out, and an instrument (fourteen in all). They stand after every other kind, so no earlier question
  changed (a test holds each kind to its hash), and a class's figures are now recorded twice, of every kind and of
  the kinds as they were, so an earlier pass is always compared on its own measure. The dashboard says both.
- **Training lays a kind of question onto a form, and knows what its writer can do** (2026-11-25).
  - **Four more forms and instruments**, of figures: a number and what is done to it, a day of the week so many days
    on or back, how many times a letter stands in a word, how many numbers of a stretch can be divided. Twelve in
    all; each instrument is right on 40 of 40 held questions of its kind.
  - **Readings** (`plan.readings`): a kind of question the class is short on can be laid onto a form the module
    ships. The larger model says which form fits and how a model is to be told to fill it for this kind; it writes
    no code. The reading is vetted on questions it was not shown and kept by training's usual rule.
  - **The ladder** (`node training/ladder.mjs`): what a swarm's writer can be trusted with, measured. For the 30B
    model: it fills the forms (11 of 12 kinds) and lays kinds onto them (5 of 6), and does not reliably write a
    function (4 of 12). The class stage asks for a reading only where its writer was shown to lay kinds, or was not
    measured.
- **A fix: a model's code ran in training's own process in one place** (2026-11-25). A conversation's check of a
  function a reply gave ran it in the trainer's process, in a bare context with a time limit: no wall. It is now run
  in the sandbox like every other function a model writes. A test now fails if any file but the runner inside the
  sandbox turns text into running code. The served module was never affected: this was in training's grader.
- **A model reads, code works it out** (2026-11-25). Eight kinds of plain question code can work out whole, which
  the small models were often wrong on and the larger model wrote no working function for:
  - **Eight instruments** read them as training words them: who tells the truth, a word and what is done to it,
    things in a row, a date so many days on or back, when someone was free, who is the tallest, how many more of one
    figure than another, whether an argument holds. 40 of 40 held questions right for each, with no model.
  - **Forms** (`plan.read`) read the same kinds however they are worded: a drafter says which form a question is of,
    the drafters write what it says into the form, code works it out, and the answer stands only where two readings
    agree. On 71 reworded held questions that nothing was mended against, a 1.7B model read 29, 25 rightly, and the
    swarm answered 55 where it answered 44 alone; a 30B model read 50, 48 rightly. What it is worth depends on the models chosen, so it is one change training can try and keep.
  - None is on until training keeps it, and no pass has been run with them yet.
- **How the writer of functions is asked, measured** (2026-11-25). A function that returned nothing for every
  question it was shown: three changes to the asking were measured on 21 kinds (the example shown as a call; the line
  the function gave up at; fresh tries shown other questions) and none made such a function pass (9 of 21 before, 5,
  8 and 9 after). The line it gave up at and the fresh tries are kept; the call form is not used. Four of the kinds
  it could not write for are answered by the instruments, every question rightly, and "every instrument is on" is
  now one change a round can try.
- **Four ways for code to fill what the model cannot work out** (2026-11-25). The larger model writes the functions
  training vets (9 of 21 kinds of plain question passed, 53 of 53 held answers right; the swarm's own 1.7B model
  passed for one), from more train questions of a kind. A program's answer stands where the slots settled on none.
  Where a program differs from drafters that agree, the others are asked. A slot cut off before its answer goes on
  once. Each is a change training tries; a program written for one question never outvotes the slots, because at
  this size it is wrong more often than they are (`docs/measured.md`).
- **Three more faults of the module, read from plain questions and code** (2026-11-25): an answer line that goes on
  to doubt itself ("... violet? Wait need correct order.") is cut at the afterthought; a line that only opens a block
  of code is no answer, where it was read as the word "javascript" and had a vote; and the question's own lines come
  off the head of every written reply, not only one closed in a form. The two code benchmarks read 95 of 200 with
  these as without (`docs/measured.md`).
- **A kind still wrong on the held side is asked more of** (2026-11-24). What a pass leaves for the next was read
  from its train questions alone, so a pass that ended with every train question right left nothing, and a held
  conversation still wrong stayed so. The count of each kind still wrong on the held side is carried too (the count
  only), and the next pass asks two more train questions of that kind.
- **A program checks the figure** (2026-11-24). The last conversations still wrong were sums that every slot got
  wrong the same way (7 tickets at 4 pounds as 32): slots of one model that agree are not asked further. A drafter
  that answers by a program can now be added with its figure standing: asked with the first drafters, no vote, and
  where it prints one plain number and the slots settled on one figure, the number stands.
- **The intelligence run's ring is held to the same** (2026-11-24). While the run goes, the ring is the step in hand
  and moves with its questions (an evaluation by the questions asked of both models, training by the question in
  hand), with the step and how far the whole run has come beside it. A step just begun is not read from what the
  run before left: an evaluation that says it is done or stopped, or a session's pass already ended, is nothing asked
  yet. Making adapters does not say how far it is, so there the ring is the run's own share.
- **The conversation run's ring moves with the question in hand** (2026-11-24). A pass tries some sixty changes on
  ninety questions each, so its own share stood still while the questions went by. The ring is now the step in hand
  by its question, drawn again every two seconds, and how far the pass has come is said beside it.
- **A pass just started is not read as finished** (2026-11-24). The conversation run's ring read 100% in the first
  minutes of a pass: until the pass first writes its record, the file is the pass before, which says it is done. A
  record that says done while a pass says what it is asking is now taken as the last pass's, and the ring is as far
  as the question in hand.
- **A dialog opens at once and says it is reading** (2026-11-24). The questions training asks took three and a half
  seconds to appear, with nothing on the screen until they did. Every dialog (the questions, the spec, a body of
  work's questions, an evaluation's table, the recommendations, the Uninstall Helper, steering) is now shown the
  moment it is asked for, with a bar that moves and Close, and filled when what it holds arrives.
- **How far a run has come is a ring on its own card** (2026-11-24). The Swarm Viewer's head (the share of answers
  good, the pass's bar, the Questions button) is taken out. Run Intelligence Training and Run Conversation Training
  each lead with a ring filled to a share: the intelligence run by its four steps, the one running counted by how far
  it is itself; the conversation run by how far the pass has come, and by the held conversations when none runs.
  **Questions** is a row of the configuration, View training questions, under Your own training questions. It is drawn as the buttons above it are, with an eye where they have a pencil.
- **The pictures are of the dashboard as it is** (2026-11-24): the README's and all of `docs/dashboard.md`'s were
  taken again after the Swarm Viewer, the folding sections and the classes on the intelligence run's card. The
  folding sections' caret sits beside the heading as the configuration's does, and at the far side on a phone.
- **The Train card is the Swarm Viewer, and two long sections fold** (2026-11-24). The card that shows the slots is
  named for what it is. The plan being carried out and Visualizing the System fold and start folded; open or shut
  is kept on the device.
- **Which classes are trained is chosen on the intelligence run's card** (2026-11-24). The four boxes (with tools, a
  conversation, asking for code, a plain question) and Clear training state moved there from the Train card. Start
  sends the choice and the run trains those classes only (`training/run.sh --classes`). The bar at the top of the
  page now shows for a change that was sent and nothing else, and is cleared whenever the page is shown again.
- **The Train card is simpler** (2026-11-24). Its title with chips (the briefs' version, slots and models, kept
  changes, classes with an arrangement of their own), its line of what is happening now, and the question track with
  its key of eleven marks are taken out: each is said elsewhere on the page. The card is its head, the adapters and
  the slots.
- **Every button that starts something agrees on what has the models** (2026-11-24). With a conversation pass
  started, Start on the intelligence run could still be pressed: its card had been drawn before and was not drawn
  again. When anything is started or stopped, every other card that starts something is now drawn again, and the page
  asks every few seconds what has the models, so a run started from another window, a phone or a terminal is seen.
- **The bar at the top of the dashboard is for what a person asked for** (2026-11-24). On a phone it never went away:
  the page's own readings of its state each took longer than a third of a second there. Those never show it now; a
  change that was sent does, and a reading begun within a moment of a press, a choice or a key.
- **The dashboard arrives at once and says when it is working** (2026-11-24). The page was made whole before any of
  it was sent: 2.3 seconds of a blank window. A browser is now sent a shell at once (the title, a bar that moves, the
  shape of what is coming), which reads the dashboard and then starts on it; where it cannot be read it says so, with
  a way to try again. Reading it takes 0.7 seconds, down from 2.3: the system was asked what is running 25 times for
  one page, and is now asked once for each request. While anything asked for is on its way, a thin bar moves across
  the top of the page and the button that was pressed is marked as waiting.
- **The README is short and plain** (2026-11-24): what the Swarm is, how to start, how to use it like any model,
  what happens inside, where it stands, and where to read more. What it held in detail is in the documents it links:
  results in `docs/results.md` (new), engines in `docs/api.md`, the two runs in `docs/training.md`, the checks and
  the repository layout in `CONTRIBUTING.md`.
- **The README starts from the dashboard** (2026-11-24). The table of requirements is gone from it: on an Apple
  silicon Mac with Node.js and Python, three lines open the dashboard, which fetches what a lineup needs, serves the
  module and removes what it installed. The SwOA spec is a note under the endpoint. The full table is in
  `docs/configuration.md`.
- **The README leads with the module as a model endpoint** (2026-11-24): press **Serve the module**, then point any
  program at `http://127.0.0.1:8090/v1`, model `the-swarm`. Holding the module inside a program comes after it. The
  button now first makes ready what the lineup needs (`bin/serve.sh`), and a serving that ends on an error is read
  out in the snackbar.
- **Training writes code** (2026-11-24). Training chose which of four instruments a person wrote were on; it now
  also writes the code. Each round of the class stage, for the kinds of question a class was most wrong on, the
  swarm's own model is asked for a function that works the answer out from the question. The function is run where
  it can reach nothing, on train questions it was not shown and on the class's other questions, and is refused on one
  wrong answer; one that passes is tried like any other change and kept only where held questions gain. A kept
  function is part of the class's arrangement (`plan.written`), so it is in the module wherever the module goes, and
  the module answers such a question by that code with no model asked. A function is judged where it acts: it is confirmed on the class's held questions and on eighteen more held questions of its own kind. Measured: see `docs/measured.md`.
- **A run that ends on an error says so, and what is being made ready is said** (2026-11-24). A press of Run a pass
  came back to a button that could be pressed again and said nothing: the pass had ended in its first second on a
  model that was not on the disk, and only a log knew. A conversation pass now first fetches what the lineup needs
  (`training/converse.sh`: the engine and the small models), as the intelligence run does. A run that still ends on an
  error keeps the error on its card and the page reads it out once in a snackbar at its foot; what the page cannot do
  is said there too, where it was a browser alert. While an engine, a program of one or a model is fetched or
  installed, the card of the run that waits for it and a bar at the foot of the page say which piece, what is being
  done to it and how much has arrived.
- **An evaluation's views open on the lineup configured now** (2026-11-24), evaluated or not: one with no evaluation
  says so and how to go on, and the box above still chooses another lineup's. They opened on the lineup evaluated most
  lately, which read as that one being configured. In the chart, each line of the list turns its point on and off,
  to scope the chart to what is being compared. The two run sections are named **Run Intelligence Training** and
  **Run Conversation Training**.
- **The exported spec carries the serving training chose** (2026-11-24). Where training kept another serving of the
  same model for a place, that entry is the place's member in the spec, with what it needs to be served that way
  (`architecture`, `thinks`, `program`, its parts and flags), the build it names pinned under the spec's engine, and
  a note of the configured model it stood in for (`chosenServing`). A spec is made again from its members alone.
- **Time is the tie-breaker, and training chooses between engines by it** (2026-11-24). Correctness still decides: a
  change that gains beyond its error is kept whatever its time. After that, the class stage now times what would get
  the same answers sooner, against the swarm as it stands, on held questions and two draws: the same model served
  another way (another file of it and another build of the engine, where both are already on the machine; it fetches
  nothing to try one), and a leaner arrangement that was no worse on the train questions. It is kept where its
  answers are no worse and at least 15% of the time is saved, beyond twice the error of the timing
  (`training/keep.mjs` `keepOnTime`; `faster` and `timeSample` in the policy; `--no-time` leaves it out). Each trial
  records seconds a question and tokens a second, before and after, and the dashboard shows them. An arrangement can
  name which serving a place uses (`serving`); catalog entries that are the same model say so (`base`). Run once on
  Inkling 2 Mini, standard build against Atomic Engine, 8 held conversations and 2 draws: the same answers, 31 against
  35 tokens a second, and 36.3 against 37.7 seconds a question, so no time saved and it was not kept.
- **The Train card shows a stage however it was started** (2026-11-24). It said nothing was running while the class
  stage trained from a terminal. Its head is now the stage's own figure while one runs, **Training now** reads the
  record the stage says it is writing, the run cards wait for it, and "slots on models" counts models, not places.
- **Atomic Engine can serve Inkling 2 Mini** (2026-11-24). A catalog entry can name another build of the engine
  (`program`); the first is Atomic Engine, a developer preview built on llama.cpp, pinned to a commit. Choosing
  **Inkling 2 Mini 26B IQ2_M, Atomic Engine** builds it from source when its models are made ready (the Xcode command
  line tools are needed; CMake is fetched for it) and fetches its model and the small draft model that proposes tokens
  for it, 9.2 GB. Apple silicon only. The Uninstall Helper lists the build as a piece of its own. Measured here (M2
  Ultra): 34 tokens a second for one request against 25 on the standard build, and six questions through the module
  in 407 seconds against 501, all six right. It is served without the engine's memory budget, which allows one
  conversation at a time.
- **The page shows the present** (2026-11-24). "The plan being carried out" opens with **Training now**: whichever run
  is going, the class in hand and the round, what is being asked this moment, where the class fell short, how far the
  round is, what has gained so far and what is still to be tried; with nothing training it says what the next run of
  each kind begins from. Everything earlier is folded under it. "Visualizing the System" marks the boxes in use this
  moment. A run card's steps stand in a row where there is room and in a column where there is not.
- **Choosing a model brings what it depends on** (2026-11-24). A model of an architecture the engine here does not know
  is no longer greyed out: making the models ready fetches the llama.cpp release pinned for it (b12649 for Inkling 2,
  by hash, for macOS and Linux), kept with the engine so the Uninstall Helper lists and removes it.
- **A reasoning model's thinking is not taken for its answer** (2026-11-24). Inkling 2 Mini was served so that its
  reasoning came out as its reply, and a reply once went out quoting the module's own instructions. A catalog entry
  can say how much room a model's reasoning is given (`thinks`), an empty answer from such a model is empty, and an
  answer that says its instructions back is no answer for any model (SwOA O.6.1d). An answer given as a letter and
  the option's own words ("C) 10am to 12pm") is read as that option.
- **Bonsai 2.5 27B is in the catalog** (2026-11-24), beside Bonsai 2 27B, as a small model and as a larger model: the
  file stock llama.cpp runs (Q2_0, 7.7 GB). Not yet loaded here.
- **Inkling 2 Mini is in the small-model list** (2026-11-24). Six of Unsloth's quantizations of Thinking Machines'
  Inkling 2 Mini (26B; Q4_K_XL, Q4_K_M, Q8_K_XL, Q3_K_XL, IQ3_XXS, Q2_K_XL; 9 to 23 GB), each pinned. It is a looped
  transformer (`inkling2_loop`), which loads only in a llama.cpp build that knows that architecture: a catalog entry
  can now say which architecture it needs, the engine for a swarm is the first build found that knows it (Unsloth's
  among those looked for), and the page lists such a model greyed out where no build here does. Tried once through
  the module at Q2_K_XL: five of six questions right, at about a minute and a half a question. It cannot be adapted
  here, and at these sizes the swarm saves little or no memory against a 30B larger model.
- **Stopping the served module frees the run cards at once** (2026-11-24). Their buttons were greyed until the page
  was next drawn; both cards are now drawn again when serving starts or stops.
- **The conversation run is a run of its own** (2026-11-24). Under Run the dashboard has two cards: the intelligence
  run, judged by outside benchmarks, and the conversation run, where one press is one pass and the figures are the
  held conversations before and after it, pass beside pass (`conversation.json`, `conversation-gaps.json` and
  `conversation-history.jsonl` in the configuration's results). Two more people keep a conversation intelligent: one
  asks something to reason out, one asks for a function and then a change to it, which is run by code. The class
  stage takes `--figures`, and each record now has gaps of its own (`classes-gaps.json`).
- **Training reaches the conversation, and each pass learns from the last** (2026-11-24). A request that is a
  conversation had no standard of its own, so that class of input was trained on nothing. Made-up people now write
  over several turns (`training/tasks-chat.mjs`; thirteen kinds, `chat-*`), and a reply is read by code against the
  conventions of that conversation, the answer asked for among them; the readers are checked against replies whose
  verdict is known (`node training/tasks-chat.mjs --check`). A reply can be tidied by code where training turns a fix
  on (`plan.manners`: `praise`, `offer`, `echo`, `greet`; `src/manners.mjs`; SwOA O.8.9); none is on by default. The
  class stage ends by writing which kinds it was still wrong on and which conventions were still missed
  (`gaps.json`), and the next pass asks more train questions of those; `--no-carry` leaves that out. After The
  Crew's trainers. A bar that every reply held (how short, how brief) is a step tighter in the next pass. A pass now asks 55 kinds of
  question.
- **The dashboard serves the module** (2026-11-24). A button left of the SwOA spec starts the module as one chat model
  at an address on this machine (`node bin/swarm.mjs serve`, port 8090). While its models load it says so; once it
  answers, the address to connect a program or a harness to is shown beside it (press to copy) and the button stops
  it. It cannot be started while training or an evaluation has the models, and they wait while it is served.
- **Training can take the question apart, vary how many slots and models there are, and tries first what the class
  is short of** (2026-11-24). Two new changes to an arrangement, both by code with no model asked (`src/breakdown.mjs`;
  SwOA O.6.1b, O.6.1c): `plan.prepare: "lines"` sends every drafter the question with each thing it states on a
  numbered line, and a drafting slot with `byFacts: true` works the question one fact at a time while code carries what
  was worked out. Neither is on anywhere, and neither has gained on any of four small models tried; they are there for
  training to try. The class stage now also tries a slot dropped or added and every slot on one model, and it sorts
  every wrong answer of a class (no slot had it; a slot had it and settling lost it; the reply spoiled it) and tries
  the changes for the widest of the three first. The dashboard's plan section opens with **What training is trying**,
  in real time. An evaluation measures the swarm's memory as training does, so the page's figure is measured from a
  run's first step.
- **Training is not shaped to a benchmark** (2026-11-24). The Python kinds are asked plainly, one way. They had been
  asked three ways, two of them the ways two code benchmarks ask (a docstring to complete; a task with tests to pass):
  those are gone.
- **A swarm of one model is not asked who takes turns with tools** (2026-11-24). The row is left out of Configuration
  where every place holds the same model and the swarm decides its turns: the other choice was that model asked once.
  It is shown for several models, and where one model was set to take turns alone. The sentence under **One model**
  is gone; the pill says the same. `training/prove.mjs ask --show` prints what every slot gave for a question.
- **An adapter is carried only on requests like what it was taught** (2026-11-24). Adapters taught families of
  function gained 25 to 30 points on held questions of those families and lost 12 on tasks they had not seen, and 10 on
  two benchmarks: an adapter is a memory of what it was taught, and training's held questions were near-copies of its
  train questions. For each request the module now measures, by code and with no model, how like the request is to the
  nearest request the adapter was taught (`src/like.mjs`; SwOA S1.4.2, S1.4.3), and a slot carries its adapter only at
  or above a least likeness (`adapterLeast`, 0.9 from the policy); under it the request is answered as the module
  without adapters answers it. An adapter may be applied at part strength (`adapterScale`). The larger model's own
  tasks, held back, are the panel that showed the harm that training's held questions could not. Judged from
  outside with the rule on: 92 of 200 on two code benchmarks against 95 as configured (75 before it), and 247 of 460
  on all tasks against 254, both within error.
- **What the mixture replaced is taken out** (2026-11-24). The Pretrain card's code is gone from the page with its
  routes, and `training/roles.mjs` (an adapter for each role, made in a stage of its own) is retired; an adapter made
  for a role before is still loaded where a configuration serves one. A run asked for again trains again: the class
  stage was passed over as done on a second run of the same pass. The System picture says what the code does.
- **The page shows what training decides, and asks for none of it** (2026-11-24). Run has no box for whether the
  arrangement is trained: it always is, and a change that does not better the module is not kept. Evaluate has no box
  for "the arrangement it started from" and sets two evaluations side by side, not three: the module as configured,
  which is the baseline, and trained. The Pretrain card and the configuration's box for adapters are gone; the
  adapters are shown under Train, with the arrangement they are part of: which there are, and which slots carry one.
- **Training asks for Python too** (2026-11-23). Every code question training made asked for JavaScript, and what a
  module is asked for elsewhere is mostly Python. Adapters taught on those questions gained 24 points on them, were
  kept by training, and took the module from 21 to 18 of 40 on two Python benchmarks; on held Python questions they
  took it from 21 to 11 of 48. The same families of function are now also asked for in Python (`py-arrays`,
  `py-strings`, `py-numbers`, `py-parsing`), plainly. The answer is run in Python and marked against the family's own function.
  Adapters taught these as well took the module from 21 to 33 of 48 on held Python questions, were kept by training,
  and read 75 of 200 on the two benchmarks at 100 questions each against 95 without: they were taken off. The new
  kinds stand last of all, so that no question asked before them changed.
- **A kind that falls refuses a change only beyond chance** (2026-11-23). A change was refused where any one kind of
  question fell by more than twice its own error. A class has five to twenty-two kinds, and among so many one falls so
  by chance: an adapter on each drafter gained 21.7 points on held code questions (error 7.8) and was refused for one
  kind of five, which on two other panels did not fall. The bar now rises with the number of kinds looked at
  (`training/keep.mjs`, `fallBar`). Where most drafters agree their answer standing is a move training tries.
- **Pretraining is no longer a stage of the run** (2026-11-23). The run was five steps and three figures: evaluate,
  pretrain, evaluate, train, evaluate. Adapters made in a stage of their own were kept without being tried, and the
  arrangement was trained without them. The run is now four steps and two figures: evaluate the module as configured;
  make an adapter for each drafting slot (`training/mixture.mjs`, on no slot); train, where the class stage tries each
  adapter as a move; evaluate it trained. A spec pins the adapters its slots carry by name (`named`). `plan.draftsStand`
  (off) counts the answer most slots hold over the drafts alone where most drafters agree: a checker's answer counted as
  a drafter's does, and three checkers with one drafter outvoted three drafters who were right.
- **A mixture of adapters, proved one question at a time** (2026-11-23). A slot of the arrangement can name the adapter
  its requests are served with (`adapter`; SwOA S1.4.1), so drafters can each carry their own and the steps after them
  settle between them. Which slot carries which is a move training tries and keeps like any other
  (`training/arrange.mjs`, `adapterMoves`); an adapter is on nowhere until it is kept there. Adapters are made for each
  drafting slot by `training/mixture.mjs`: many questions of every kind, the slot's own request, its own answer where
  that was right and the larger model's where it was not. `training/prove.mjs` asks one question at a time, with and
  without a change, on several seeds, and compares the two paired. What it found: an adapter taught one kind gained 36
  points on that kind (beyond error) and lost 17 on the others; taught from the larger model's answers alone, a slot
  stopped working a question out and got it wrong; four slot adapters taught every kind made more drafts right (one
  drafter 60 to 81 of 160) and left the module's replies where they were (84 of 160 with and without), because what
  the module does after the drafts loses them. Nothing here is kept by training yet.
- **A role is taught where it failed, by the larger model** (2026-11-23). An adapter learned only from what its role
  already got right. Pretraining now also asks the larger model the very request of each drafting or checking slot
  whose answer was not right, and keeps its answer as an example for that role where it is right by the question's
  own standard (`training/roles.mjs`, step 3b; `--teach N`, 160 requests at most by default, `--no-teach` for none).
  On the configured swarm the larger model was right on 250 of 600 such requests. The draft adapter taught so took the
  module from 42 to 44 of 72 held questions, where the one before it took it from 41 to 39; that is inside the error,
  so it is not served.
- **The checks pass on Node 20** (2026-11-23). One check required TypeScript to run on a Node that cannot take types
  off.
- **Each stage is held to the one before** (2026-11-23). The first whole run read 55.2% as configured, 50.7% pretrained
  and 49.6% pretrained and trained, on 460 questions. Three causes, each closed:
  - An adapter was kept because it made its own training answers likelier. Each role's adapter is now judged on held
    questions, the module without it and with it, and served only where the module is better with it by the rule any
    change is kept by (`training/roles.mjs`, `rolesServed`; `node training/roles.mjs judge` judges the ones there are).
    Judged so, none of the three adapters of that run is served (41 of 72 right without; 40, 39 and 41 with each).
  - The arrangement was trained without the adapters and evaluated with them. The whole run now trains it on the module
    as pretrained.
  - The class stage never tried an instrument or a module of one slot: they were in no list it tried from. They are now
    tried in every class, every round.

  A spec pins only the adapters that are served, and the Pretrain card says of each whether it is.
- **The count of questions finished no longer goes back** (2026-11-23). A task asked in two ways (the web search test,
  asked again with the form of its answer said after the question) started its count again at the second asking, so an
  evaluation read 460 of 460 and then 420. Such a task now counts as half done when its first asking is through.
- **A Python client** (2026-11-22). `python/the_swarm.py`, one file with no dependencies: it starts the module's own
  server, waits until it answers, asks it (`reply`, `chat`, `last`) and stops it with the models it loaded. The module
  itself still runs on Node; nothing of it is written again in Python. Checked against a stand-in server
  (`npm run test:python`).
- **A second baseline in an evaluation: the small model alone, its reply laid out** (2026-11-22). The module's lead over
  its own small model asked plainly was partly layout: asked plainly the model leaves an empty line where a task stops
  reading. Each small model is now also asked with the module's own layout code on its one reply and nothing else
  (`aloneForm` in a task's result), so what is left between that and the module is what the arrangement adds. The
  page shows it as one more column, "(laid out)", in each view of an evaluation, once every task shown was asked so.
- **A search is a program of code, and the reading is asked of the module** (2026-11-22 and 23). In a turn with a
  search tool offered the module made no search on most questions: a call required of its small model was not a call
  given, and asked in words what to look up first it guessed an answer. So where only tools that search and open pages
  are offered, no slot proposes a step. Code finds what the question hangs on ("the country that makes the most
  expensive tea"), searches for that, opens the first page as text, has the answer procedure read that text for the one
  fact, believes it only where the text holds it, puts it into the question, and goes on; the answer is read out the
  same way (`plan.searchThrough`, `plan.searchMost`; SwOA T.13b). A tool's result that is markup is read as its text
  everywhere (T.11a). On a search task made from a seed (`python/search_made.py`) the module went from 0 or 1 right of
  30 to 30 of 30 on seeds it had not been run on, in a fifth of the time. On the standard web search test, whose
  questions chain three or four facts on the live web, it did not improve.
- **The reply is written in the form the system text sets** (2026-11-22). Where a conversation's system text gives the
  reply's form as a template (`{'answer': ..., 'context': ...}`), what was settled is written into it by code
  (`plan.setForm`; SwOA O.8.8). A small writer kept the form on 11 of 20 replies of a made search task, loosely, and on
  1 to 3 of 20 of a standard one; now 20 of 20 on both.
- **One model, asked as the request came, is an arrangement training can keep** (2026-11-22). On 100 questions of
  following instructions the small model by itself has 75 right and the module built of it 66 to 68. `plan.plain`
  (every request of a class) and `plan.pieceBy: "plain"` (a request that sets rules, asks for a piece of writing, or
  instructs its own reply) send the request to one slot with no brief (SwOA R.5.0); both are candidates of the class
  stage, so that training finds where a single slot is the best arrangement and a module does no worse than its model.
  Measured before training has tried them (`node training/evaluate.mjs --plan pieceBy=plain`): 71 of 100.
- **Among the replies written whole, one is written to the request as it came** (2026-11-22). Where a request sets
  countable rules the first drafters each write the reply under the module's brief; one more is now written with no
  brief, and code counts them all (`plan.piecePlain`; SwOA R.5.1 step 1a). Measured on 100 questions of following
  instructions: 66 right before, 68 after; the small model asked by itself 75. The gap is not closed by this.
- **The Python client takes a checkout named by a path that leans on the folder one is in** (2026-11-22). It started
  the server inside the checkout with that same leaning path, and the server did not start.
- **The System picture shows the whole of how a module is made and judged** (2026-11-22). It drew the search for an
  arrangement and nothing else. Round those lanes it now draws the run in order with where each step stands (R), a
  request inside the module with what is code and what is models (M), the three things training keeps and how far each
  can reach (K: arrangement, adapters by role, instruments), and the judge apart from training (J).
- **An evaluation of a module of one slot** (2026-11-22). `node training/evaluate.mjs --one-slot` measures the
  arrangement a swarm starts from with every slot but its first drafter taken out and a flow that drafts and stops: all
  of the module's code round one model, and none of the arrangement. Set beside the model asked plainly and the whole
  module, it says how much of the module's lead is its code and how much its arrangement. A result names it (`"arrangement": "one slot"`). Measured on 320 questions: the model asked plainly 15.6%, a module of one
  slot 41.9%, the whole module 51.2%.
- **The page counts only a run in its own folder as its run** (2026-11-22). A whole run was found by its process
  alone, so a page served from another copy of the repository took a run elsewhere on the machine for its own and
  would not start anything; the page's own checks failed while a real run was going.
- **The README is short, and its detail is in pages of its own** (2026-11-22). It had grown to 1,170 lines. It is now
  about 260: what the module is, how to start, how it works, the API, training, today's results, with a link to each
  page under `docs/`: how it works, models and configuration, the API and the spec's parts, the dashboard, training,
  every measurement, status and limits, troubleshooting. Nothing was dropped; what had gone stale was corrected on the
  way (the Run card, adapters by role, the languages drafts are run in, the counts of questions and checks, what has
  now been asked of real models).
- **A SwOA spec pins an adapter for each role** (2026-11-22). Pretraining makes an adapter for each role a slot can have,
  and a spec could pin one adapter a model: a pretrained module could not be made again from its spec. `recipe.adapters`
  now takes, for a place, either the one adapter or one for each role (`roles`: `draft`, `check`, `write`), each a file
  and its SHA-256, and a runtime serves each request with its role's. The arrangement is in the spec once (it stood there
  three times), and the spec dialog says in one place what a module is made from: its adapters, by role, and the
  instruments that are on.
- **The page explains an unfinished step from that step's own output** (2026-11-22). A Pretrain stopped with the run was
  explained by the last line of a log three days old, about a model the lineup no longer had. A log older than the job
  is not quoted; a step the run was stopped in says so.
- **The README's pictures and its status were of another lineup** (2026-11-22). All eight pictures are taken again from the
  page as it is served, and the words beside them and the status at the head say what is configured and measured now.
- **The Run card is a card like the others, and stops a run it did not start** (2026-11-22). Its head had none of the
  classes the cards' shared head is styled by, so its figure fell to the right and its label ran into the description.
  And a run started from a shell was not the page's own: the card showed a dimmed "Carry on" where Stop belonged. The
  page now finds such a run by its process and stops it and everything it started.
- **The three evaluation dialogs have one shape** (2026-11-22). Each has one header, which names the view; then the three
  evaluations side by side; then the last evaluation in detail, under a heading that says which of the three it is. The
  comparison had stood above each dialog's own header. A percentage is said one way (55, not 55.0 beside 60), and the
  paper view writes every score to one decimal.
- **The larger model writes how training's operation questions are asked, in the pass** (2026-11-22). A new step of a
  pass (`training/wordings.mjs`, `06-wordings`) asks the larger model for other ways of asking each kind, as a different
  kind of person each time, checks each by its own answer to a small example (a wording that changed the task is refused
  there), and parts the ones kept between the train questions and the held ones. An instrument is then tried on
  wordings nobody here wrote and kept on others its trying never saw. On the first two batches it wrote (64 wordings):
  the instruments read 21 of the first 37 and, after their reading was widened, 26 of a fresh 27, and were right on
  every one they read.
- **An instrument reads by one rule, and two faults were mended** (2026-11-22). A question is an operation where it
  holds the thing to work on and, beside it, only words of asking. A generator of random questions and near misses
  (no model) found that "Why do dictionaries sort words alphabetically: is it convention?" was answered with its last
  words sorted, and that a list parted by bars came back with the bars as words. Both are mended. Of 20,000 random
  questions a run, the instruments now read all but a handful and are wrong on none; of 6,800 near misses they answer
  none.
- **The swarm's memory is measured in the run a person starts** (2026-11-22). It was measured by the question-by-question
  stage alone, so the page said "estimated, not measured" after the one-button run. The class stage and pretraining by
  role measure it too.
- **The specification says what a module is to its consumer, and what training achieves** (2026-11-22). Its head now
  says outright that a consumer relies on the interface of a standard chat model and on nothing inside it: the wiring
  is what training found, carried by the SwOA. A short section says what training looks for (the arrangement, adapters
  by role, instruments), how a change is kept, and that a harness proves the result apart from training.
- **The instruments were put to every benchmark question on the machine** (2026-11-22, `no model`). On the four tasks
  that are the operations they read 1000 of 1000 and were right on each (920 of them never read when the instruments
  were written); on 14,957 other questions of 19 sets they fired on none.
- **Training chooses the instruments** (2026-11-22). No instrument is on in a module as it starts: it asks its models.
  Training asks questions of its own that are an operation (`training/tasks-exact.mjs`: a sum, an expression of true and
  false, words to sort, brackets to close; made from a seed in wordings of its own, each with the answer its maker worked
  out), the class stage tries each instrument first of all (it costs no model call), and an instrument is turned on for a
  class of input where the class got better with it on held questions, as every change is kept. A benchmark then measures
  whether what was earned on training's wordings carries to wordings training never saw. The class stage also says, when
  it ends, the kinds of question on which no slot had a good answer: where the next instrument, or an adapter, has
  something to add.
- **What code does exactly, code does** (2026-11-22). A question that IS an operation (a sum, an expression of true
  and false, words to put in alphabetical order, brackets to close) is read from its own text and done by code, and
  no model is asked (`src/instruments.mjs`; `plan.instruments` names the ones that are on). A 1.2B model sorted none of 20 word lists and closed
  none of 20 bracket runs; asked for a program, it printed its own guess from inside one. The instruments answer all
  80 stored questions of four such tasks and apply to none of 80 of four others. A module's result must say whether
  they were on, since such a task is then answered by code.
- **Search first** (2026-11-22). Where a tool that searches is offered, nothing has been looked up yet and every
  drafter would reply, the first two are asked once more for a call, and the turn does not end unsearched
  (`plan.searchFirst`). The module and its model alone had called the search tool on none of 40 questions.
- **A reply the request sets rules on is written whole** (2026-11-22). Asked for a resume with twelve placeholders the
  module gave 43 words and six; asked for 400 words it gave 297. Such a request went the way a question goes: a line of
  answer from each drafter, a vote, and a reply written from the line. Where a request sets a rule that can be counted
  (so many words or sentences, no comma, every letter a capital, labelled parts, placeholders, bullets), the first
  drafters now each write the whole reply, each is counted against the rules, the one that keeps the most goes out,
  and a rule it breaks is told to its writer once (`src/piece.mjs`, `plan.piece`). On a standard test of following
  instructions: 15 of 20 before, 17 after; the small model alone 18.
- **An answer of marks is said with the spaces the examples show** (2026-11-22). `]]` where the examples close `] ] >`.
- **A small model's unread replies are counted too** (2026-11-22). Asked by itself on tasks of worked examples a small
  model gave 217 of 240 replies the harness read no answer in, and scored 4% and under 1% where the module scored 48%
  and 41%. That difference is mostly of form. An evaluation now counts those replies and the table marks the task.
- **A drafter whose answer is none of the options is asked for the option** (2026-11-22). Where every drafter worked
  out something that was not listed, no answer was an option and the reply named none. Each such drafter is asked
  once which option is closest to its work (`plan.optionAgain`).
- **Where a question lists options, the options are the answers** (2026-11-22). Drafts worked out a date that was not
  among the options, and it went out with no letter to it, though a draft and a checker had named an option. An
  answer that is none of the options is now not counted beside one that is, and an option's letter and its words are
  one answer (`plan.options`).
- **A drafter that answered a request for code in words is asked for the code** (2026-11-22). On a real request three
  of four drafters of a small model ended with a sentence about the function. One draft of code is nothing to
  compare, so nothing was run. Each such drafter is now asked once for the code itself (`plan.codeAgain`).
- **A step with tools is asked for the reply that still fits** (2026-11-22). The larger model lost two of three
  web-search conversations to its server's refusal: 4096 reply tokens were asked for whatever its context had left.
  It is asked once more for what fits, as a plain question already was. A model asked by itself is also told several
  calls may be made.
- **Several calls at once** (2026-11-22). A turn that needs two calls got one: the engine returns one call a reply
  unless the request says several may be made, and the swarm never said so. It now does, unless the caller says not
  (`parallel_tool_calls: false`). The small model alone, asked the same way, gave both calls where it had given one.
- **Replies a harness could not read** (2026-11-22). A probe of every evaluation task counts the replies its harness
  read no answer out of, beside the larger model's. Three faults of form were found and mended: a start that only
  opens a block of code has the code put in it and the block closed; examples that close with a mark and a number
  (`#### 18`) are a form, and what was settled is said as its number; and a reply that ends "The answer is (A)."
  where the examples close "So the answer is (B)." has its own answer said in the examples' words.
- **A reply already begun is continued** (2026-11-22). A conversation that ends with the assistant's own turn gives
  the start of the reply. The swarm took that start for the question: a benchmark that gives a function's head and
  reads what follows as its body got words about the function (1 of 20, the small model alone 11). The conversation
  before the start is now answered, and the reply follows the start: for a Python function, its body. A request to
  "write a solution" to a problem given as code now counts as asking for code.
- **Drafts are run in the language they are written in** (2026-11-22). Where code is asked for, the drafts are run on
  the same calls and those that do the same are one answer; that was done for JavaScript alone. It is now done for
  TypeScript, Python, Go, Swift, Dart, Flutter and Kotlin as well (`src/langs.mjs`). Each language but TypeScript runs
  under the system's own sandbox: no network, no write outside the run's folder, no reading of the person's folders.
  A Flutter widget is built where no screen is needed and is known by what it shows. Nothing is installed: a language
  whose tools are not on the machine, or a system with no such sandbox, has its drafts compared as text as before.
- **A Python function is code** (2026-11-22). An answer was taken for code by the marks of JavaScript alone, so a
  function in Python was taken for words: a draft that wrote a sentence about the function stood beside the drafts
  that wrote it, and the settled function was written out again as a sentence. Two small models answered 0 of 40
  code questions that way. Python now has its marks, code goes out fenced in its own language, and where code is
  asked for and one answer is code, the answers in words are not counted beside it.
- **The drafters' adapter is trained, and the class stage ends at its time** (2026-11-22). The first whole run on the
  real models showed two faults. The drafters' examples carried a tool call's arguments as text, which the model's
  chat template refuses, so the role with the most examples had no adapter; the arguments are now given as the
  thing they are. And the time given to the class stage ended only the session, which waited for the stage to end by
  itself (37 minutes for 20); its time now ends the stage as well.
- **Pretraining that knows the arrangement: an adapter for each role** (2026-11-22). Pretrain taught a small model the
  larger model's answers to plain questions, which is none of the jobs the swarm gives it. `training/roles.mjs` puts the
  train questions to the swarm once, keeps what every slot is asked, marks each slot's answer, and trains one adapter
  for each role (draft, check, write) from the requests that came out right. The swarm is served with all of them on one
  load, each request naming its role's; measured on llama.cpp build 12110, where requests with different adapters do not
  share a batch. The whole run pretrains this way.
- **Only the Run card starts and stops** (2026-11-22). The Evaluate, Pretrain and Train cards are drawn without their own
  buttons; `--card-starts` on the page draws them again.
- **One run, one button** (2026-11-22). Run, the first card, starts the whole of it (`training/run.sh`): the module as
  configured is evaluated, it is pretrained and evaluated, its arrangement is trained (the class stage, two hours at
  most, where asked) and it is evaluated a third time, each on the same questions. Stop is safe at any step and Start
  carries on. A step that cannot be taken (a model that cannot be pretrained here) is said and the run goes on. The
  cards under it show each step as it runs; their own buttons are still there.
- **Three evaluations side by side** (2026-11-22). An evaluation can be asked for as one of three things
  (`training/evaluate.sh --variant base|pretrained|trained`): the module as configured, the same with the adapters
  Pretrain trained, and what training kept with those adapters. Each comes to one score with its error, and the Evaluate
  card sets the three beside each other; a gain or a loss is said only beyond twice the error. Answers given with an
  adapter are now kept by that adapter's bytes, so a swarm pretrained again is asked again.
- **A kind of question has fallen only where it fell by more than twice its error** (2026-11-22). A change was refused
  where any kind fell by more than 0.05 and more than its own error. One answer on one draw is that much in a kind of
  six, and a class has twenty kinds, so most changes showed one. A kind's fall is now held to the bar a gain is.
- **Training keeps a change that gains more than it loses, and does not ask the same question of a class twice**
  (2026-11-22). In one pass 24 of 29 questions short of parity had a change that brought them there, 97 changes reached
  their class, and none was kept: 78 were refused for one question lost on both draws, among them one that made six
  good, lost two, and gained 5.2 points over 141 questions; it was found again and refused 37 times. Three things
  changed. A change is refused for what it loses only where it does not make good at least twice as many questions
  (in the question loop, beside the one it was found on). A change refused for its class is remembered while the
  arrangement stands, and is not asked of the class again. And the bar of twice the error can be cleared by the held
  questions together with the train questions the change was not found on, where thirty held questions alone could
  only show a gain of five points or more; the held questions must still have gained by themselves.
- **The Memory saved card draws the contexts when the size is measured** (2026-11-22). A measured swarm was drawn as
  one part for each place, a place that shared a load at 0 GB, and the contexts were inside the model's part. It is
  now drawn as an estimated one is: each model once at the size of its file, in so many places, and what its process
  holds besides as their contexts. The total is the same.
- **The memory a swarm is measured to take counts its models' weights** (2026-11-22). On a Mac the measurement read
  what each model's process had written and held on the GPU, which leaves out a model file mapped into the process:
  the weights. A swarm of one 1.1 GB model read 1 GB where it held 2, and 18 times smaller than the larger model
  where it was 9. The mapped files a process holds in memory are now counted.
- **A swarm with no decision model has its answers in words compared** (2026-11-22). The check of the reader of answers
  in words gave up where there was no decision model, before it looked at the judge named apart from it, so a pass
  compared none of those answers and stopped at its first question. The judge is now the reader where there is no
  decision model, and the check is made at every start of a pass, also one carried on after it stopped.
- **The chart rings the larger model too** (2026-11-21). The larger model configured now has a ring round its point, in its
  own colour, and is marked in the list under the chart, as the lineup configured now is.
- **Less standing text on the Train and Pretrain cards** (2026-11-21). The Train card no longer says "question by question,
  until stopped" beside how long a session has run, nor a sentence about question 1 before a pass has begun; and the
  Pretrain card says what it does in two sentences.
- **The stage that trains each class as a class no longer stops at its held questions** (2026-11-21). It stopped with an
  error the first time a change did well enough to be asked the held questions on a second draw, and the session began
  the stage again. And while that stage runs, the page says which class and question it is on, where it said the models
  were loading. The question-by-question track says it is waiting, and what runs before it, where it read "0 of 0
  finished"; and the stage's own line names the class as the page does ("Class 2 of 4, a conversation: trying ...").
- **The Train card says how far the pass has come** (2026-11-21). A bar and a share under the card's head: what part of the
  pass in hand is done, and the step it is in while a session runs. Each step that ended counts for its part; the stage
  that trains each class as a class counts by the classes done and the changes tried, the questions by how many are
  finished. The table of each class trained as a class is taken off the card.
- **A model that fills several places is loaded once** (2026-11-21). A swarm of one model loaded its weights once for each
  place it filled. The places now share one load, started with the slots of all of them. Measured with LFM3 1.7B in two
  places on 24 benchmark prompts: 2.1 GB of memory in place of 3.3, 13 answers right of 18 where two loads had 14, and 7.9
  seconds a question where two loads took 6.8. A third less memory for a sixth more time. The memory the page estimates
  and measures counts the shared model once. `SWARM_SHARE_LOADS=0` loads each place apart.
- **The page draws the shape that is run** (2026-11-21). The picture of training has the class stage as a lane of its own,
  first in a pass: as it stands, the sweep, the best two together, the held questions on two draws, the one rule that
  keeps. Inside one try it says how many slots draft first and that the answer most slots hold stands. The faces show a
  model that fills every role once, with all its slots; say plainly where there is no decision model and what settles an
  answer then; and mark the drafts that are asked only where the first two differ.
- **Configuration asks first whether the swarm is one model or several** (2026-11-21). One model, the default, is a single
  pill: the small model that fills every role of the module. Several models, a pill for each place, is marked experimental
  and says what was measured of it: on this project's own questions a mix of two small models scored 173 of 216 where the
  better of the two in every role scored 192.
- **An evaluation says which arrangement it measured, and can measure the one a swarm started from** (2026-11-21). A result
  is of the default arrangement or of the one training kept. Once training has kept something, the Evaluate card can ask
  for the arrangement the swarm started from, and the three views of the results then show the lineup twice, trained and
  default, so that what training bought is read off the same questions.
- **Training keeps a change by one rule, and finds what is cheap to find first** (2026-11-21). The two stages of training
  each had their own rule and disagreed about the same change, and each judged on one draw, which cannot: the same change
  measured 1.9 points on one draw and 11.1 on another. Now a change to a class is kept where its held questions, each asked
  on two draws with it and without, gain by more than twice their error, lose no question on both draws, and drop no kind.
  A change is no longer kept for one train question made good. The stage that trains each class as a class now tries every
  change that leaves the drafts as they are, which costs little because the drafts are reused, then the best two together;
  it asks every question of the class; and it runs first in a pass, before the larger model is asked anything, so a
  session stopped early has still trained.
- **A swarm answers faster, and an evaluation says how fast** (2026-11-21). A swarm of LFM3 1.7B took 27 seconds a question
  where its model took 8 and the larger model under 4. Four things change, all in the default arrangement a swarm starts
  from. Two drafts are asked first, one of each small model, and the other two only where those differ. Where the drafts
  differ, the answer most of them hold stands; a model is no longer asked to decide, and a decision model, where there is
  one, is asked only to break a tie. A draft has 450 tokens and a check 250, where each had 700. And an evaluation keeps
  the seconds a question each side took, and says them over its results. Kept swarm answers are asked again under the new
  arrangement; the larger model's are not. Not yet measured at an evaluation's size: whether these cost answers.
- **Serving the swarm with its adapters is a setting of Configuration** (2026-11-21). The box stood under the Pretrain
  card, though it bears on training and an evaluation alike. It is now a row of Configuration, and says so when no adapter
  has been kept yet.
- **The Train card is tidier** (2026-11-21). Its head holds the two actions, Train and Questions, as the other cards hold
  theirs. Which classes a session trains is a row of boxes under the head, across the card, with Clear training state small
  at its end. Why Train waits is said once, in one quiet line, and the Pretrain card says why it waits in the same place
  and the same way.
- **The web search test is refused less, and says when it was** (2026-11-21). In one evaluation the public search engines
  refused 44 of 162 searches, and the score fell for that reason alone. Measured one at a time, every engine that had
  refused answered when asked every few seconds, so searches are now sent at least three seconds apart, and one that comes
  back with nothing is tried again after 5, 15 and 30 seconds. Bing, Yahoo, Yandex and PrivacyWall answered every question
  put to them and are turned on beside DuckDuckGo and Brave; none needs a key. Each side's searches are counted, and a task
  where one in four or more came back with nothing is marked "searches failed" in the results.
- **The chart shows every lineup at once, and the tables can show any lineup's** (2026-11-21). The chart plots each lineup
  evaluated against the larger model, the larger model, and each small model of the configured lineup by itself. Every
  point is a number, and a list under the chart says which is which: its score, its memory and how many questions it rests
  on. The lineup configured now is ringed and marked in the list, and is listed even before it has been evaluated. A point
  asked other questions than the fullest evaluation is drawn hollow, since its score is not the same measure. The two
  tables show one lineup's evaluation at a time, chosen in a box; where the lineup configured now has none, its card still
  has the three buttons.
- **A model is named the same whatever serves it** (2026-11-21). The two models TensorFold serves are "Qwen3.5 2B" and
  "LFM3 1.7B", as the ones llama.cpp serves are, and what serves each is said after its size, as for every other model.
  They were "… MLX", which read as adapted with MLX: that is what Pretrain does, and these are not adapted. Their ids are
  unchanged, so kept answers and records stand.
- **An evaluation also asks each small model of the swarm by itself** (2026-11-21), on the same tasks, so that what the
  orchestration adds can be seen. A model's answers are kept by the model and its engine's version, so each is asked once,
  whichever swarm it is later part of. The chart shows a point for each at its own memory beside the swarm and the larger
  model, and says the swarm's score beside the best of them; the paper table has a column for each. `--no-alone` leaves
  it out.
- **The questions training asks can be read and audited** (2026-11-20). A Questions button on the Train card opens every train
  and held question as it is put, with the conversation before it, its kind, its class of input and what it is marked by,
  narrowed by class, kind and words to find. Above them it says whether any is a benchmark's: each question, and each
  worked example it shows, is set beside every benchmark question kept on the machine. `node training/questions-list.mjs`
  writes the same list out.
- **A training session can be limited to chosen classes of input** (2026-11-20). The Train card has a box for each class
  (with tools, a conversation, asking for code, a plain question), every one ticked to begin with and kept on the device.
  Train sends the ticked ones; the session then trains only those, as a class and question by question
  (`TRAIN_CLASSES=words,code bash training/session.sh` does the same). An arrangement is kept class by class, so a class
  left out stays as it is. The larger model's answers and the held measurement still cover every class.
- **An evaluation's results open three ways** (2026-11-20), from buttons under the Evaluate card's headline, which is no
  longer pressed itself. Each task: every body of work and task, score beside score, as before. Paper table: each
  benchmark by name, both models with their standard errors, the higher in bold, a line over every question, and a button
  that copies the table as LaTeX. Chart: the swarm and the larger model as two points, what each scored against the memory
  it holds. The chart's scores are of one thing at a time, chosen above it: every question (this project's own mix),
  or one benchmark by the name it is known by outside (HumanEval, MBPP, GSM8K, BBH, IFEval, BFCL), a benchmark of several
  tasks as the mean of its tasks. The paper table has those means too. A result of fewer than 100 questions of a task
  that is not the whole task says it is a quick look, not one to cite.
- **Every swarm starts with replies closed as the conversation's examples close** (2026-11-20). Where a conversation shows,
  in two or more earlier replies, how a reply ends ("So the answer is (B)."), the swarm's reply ends that way and has no
  empty line where they have none. It was a setting only training turned on, so an untrained swarm lost marks on
  benchmarks that read an answer only in that form. Measured on 34 held questions with such a form: 14 right without it,
  24 with it, none lost. Training can turn it off for a class where that does better. The next Evaluate asks the swarm
  everything again, since its arrangement changed.
- **A reply that already ends in the shown form keeps its own answer** (2026-11-20). The closing step replaced such a
  reply's last sentence with what the swarm had separately settled on, which was sometimes wrong where the reply was
  right: 3 of 34 held questions, and four replies to a test of boolean expressions made to end "So the answer is and."
  It now leaves such a reply as written (SwOA specification O.8.7, step 6).
- **The Pretrain card says why a model TensorFold serves is not pretrained** (2026-11-20): TensorFold loads no adapter. It
  names the same model's llama.cpp build, which can be adapted. It read "No original weights are named for it".
- **"Check again what fell short" takes in the tasks where no answer was found** (2026-11-20). A body of work is asked again
  where the swarm scored under the larger model, or where no answer was found in a quarter or more of the swarm's replies
  to one of its tasks, whatever its score.
- **A task's "unread" mark says in how many replies no answer was found** (2026-11-20): "no answer in 10 of 20". The
  benchmark looked for an answer in those replies and found none; each is marked wrong, and the score beside the mark is
  still of every question. The table, its note and the recommendation say it so.
- **Train and Pretrain wait for one evaluated body of work, not every one** (2026-11-20). A configuration evaluated with one
  harness can be trained against what was evaluated, to see those figures move. Beside Train the page says which bodies of
  work have no figure from before, the harness that measures them and where it is ticked. Before, they waited until every
  body of work had been evaluated, and said only "evaluate first".
- **The page recommends training before an evaluation is relied on** (2026-11-20). Where training has kept nothing for the
  configured swarm, the recommendations say an evaluation now may understate it. Where its last
  evaluation marked tasks "no answer found" on the swarm's side, they name each task and how many replies the benchmark could not
  read, and say to train and evaluate again. On the Evaluate card it is a button that opens the recommendation, and the
  recommendation has a Train button, which presses the page's own Train and says why where that cannot start. Measured on 40 questions of four such tasks: 7 right as an untrained swarm
  wrote them, 30 with replies ended as the examples show.
- **The swarm's kept answers are named by every engine that serves it** (2026-11-20). They were named by llama.cpp's build
  whatever served the members, so with members on TensorFold an update of TensorFold would not have had the swarm asked
  again. A swarm on both engines is named by both. Answers already kept under llama.cpp's name by a swarm on TensorFold are
  used as they are where they were written after its program was put here.
- **The score table's "Share" column is headed "Swarm → target"** (2026-11-20): the swarm's score as a share of the larger
  model's. "Share before" is "Before".
- **The score table's header breaks its lines alike** (2026-11-20), whichever harnesses are shown: its columns are of set
  widths, where they took their widths from the rows shown.
- **An evaluation no longer stops at the comparison** (2026-11-20). Since the search test was asked alike of both, an
  evaluation of lm-evaluation-harness tasks asked every question and then stopped on an error while comparing the answers,
  so no result was written. The answers it kept are compared the next time it is run, with nothing asked again. A run that
  stops on an error now says the error on the page, where it said only "Node.js" and its version.
- **A folded section of a running evaluation shows one bar** (2026-11-20). Each body of work, and the section that holds
  them all, shows while folded how far the run is through its tasks, in questions both models have answered. It is amber
  while one of its tasks is being asked.
- **A running evaluation's tasks show their bars** (2026-11-20). Where the card was drawn in a run's first seconds, before it
  had said which tasks it asks, every task read "not evaluated yet" for as long as the run went on, the one being asked
  among them. The page now draws the card again once the run names its tasks.
- **The Uninstall Helper lists the whole of the work folder** (2026-11-20). A model that is a folder of files is listed by its
  name; a folder the list does not know by name (a trial's downloads) has a line of its own and can be removed; the small
  files beside the folders are one line; and what is left inside the folders it names (what training learned, the last
  results, the pass in hand) is said with its size and not removed from there. No file in `.work` is under no line.
- **A small model can be served by TensorFold** (2026-11-20, SwOA spec S2.8). The catalog has LFM3 1.7B and Qwen3.5 2B twice
  each: the GGUF that llama.cpp serves, and the MLX 4-bit build ("LFM3 1.7B MLX", "Qwen3.5 2B MLX") served by TensorFold
  on an Apple silicon Mac. Each is an entry of its own, chosen like any other, because another quantisation is another member with its own record. It can be
  chosen on an Apple silicon Mac: where TensorFold is not there yet, making the models ready installs it with its maker's
  installer, as llama.cpp is fetched where it is missing (the newest release: it cannot be pinned as llama.cpp's build is). The swarm asks it exactly as it asks a llama.cpp member (`src/members.mjs` `serveArgs`,
  `engineOf`). Its files are fetched and checked by their hashes like any model's, into a folder of their own. It runs
  without adapters, which TensorFold does not load, and Pretrain says so. A spec records `engine` and `dir` only for such a
  member, so every earlier spec keeps its hash.
- **The list of models says what serves each** (2026-11-20): llama.cpp or TensorFold for a small model, its own engine for a
  larger one, on the pill of the one chosen and beside each in the list (`src/models.json` `engine`).
- **IFEval is listed under Instructions, and "The Crew" is "Programming and its conversation"** (2026-11-20). The Evaluate
  card showed "The Crew" over one test of following instructions. That test now sits under Instructions, the body of work
  whose questions train what it measures, and the body of work it left has the name the specification already gives it. A
  proof already named the capability Instructions, so no published figure moves, and earlier results of IFEval are shown
  under the new heading. The body's id (`crew`) and the questions written for it are unchanged.
- **An evaluation can be limited to chosen harnesses** (2026-11-20). Under the boxes for the bodies of work the Evaluate card
  has a box for each harness they are measured by ("With"); a task is asked where its body of work and its harness are both
  ticked, and a body of work with no harness ticked goes quiet (`evaluate.sh --harnesses lm,bfcl`). The table of scores has
  the same boxes: unticking one leaves the other harness's tasks and sums every line again over them. A harness added to
  the catalog has its box in both places without a change to the page.
- **Kept answers are named by the engine's version** (2026-11-20): the larger model's by its engine's, the swarm's by the
  build of llama.cpp that serves its small models. After either is updated the next Evaluate asks again by itself; a result
  says which engine and version served each (`targetEngine`, `swarmEngine`).
  Answers kept before this are used as they are while the engine's program is no newer than they are.
- **The page says when an engine is behind, and updates it** (2026-11-20), among the recommendations, under "The engines on
  this machine": the larger model's engine against its newest release (the catalog names where releases are published,
  `serve.releases`; the page asks that address once a day and sends nothing of this machine), and llama.cpp against the build
  the catalog pins. Each has an Update button: it turns to a bar while the update runs, with the step under it, says Complete
  when it is done and the recommendation goes; where it fails it says why and can be pressed again. No engine is updated
  while a pass, an evaluation or pretraining runs. The larger model's engine is updated by its maker's installer
  (`serve.upgrade`). **llama.cpp is updated with care for the models it serves** (`training/engine-update.mjs`): the pinned
  build is fetched beside the one on this machine, which is not touched; each model of the swarm is loaded with it and asked
  a sum; and it becomes the swarm's (`.work/engine/chosen`) only where every one answers. A model that needs support a build
  may lack, as Bonsai 2's rotated ternary weights do, is found out there and the build that was here is kept.
- **An evaluation of a swarm with no decision model starts at once** (2026-11-20). It said "Loading the decider" and waited
  a quarter of an hour for one that such a swarm does not have. And Pretrain's judging now ends by saying it is done: the
  page had read its verdict as a run that ended before it finished.
- **A request longer than a slot holds is read in parts** (2026-11-20, SwOA spec O.13). A request whose last message passes
  8000 characters (`plan.splitOver`) fitted no drafter and the swarm replied with nothing. Its text is now cut at line ends
  into parts that fit (`plan.partChars`), each part is read by two drafters of different models side by side
  (`plan.partReaders`), and the question is answered as any other over what the parts gave. What a reader wrote is kept only
  as the sentences of the part it comes from: a line that is in no sentence of its part is dropped. The context a slot is
  served is unchanged, so the swarm's memory is. `plan.split: "off"` answers whole, as before. Measured on the real models,
  one fact asked for out of a register, five questions a length: at 6000 and 12000 tokens 0 of 5 whole and 5 of 5 read in
  parts, the larger model 5 of 5, in 10 and 20 seconds against its 7 and 15. Not measured: a question that needs several
  parts put together, or a summary of the whole.
- **A turn with tools goes on as the work needs** (2026-11-20, SwOA spec T.11 to T.15). The conversation sent to the drafters is
  fitted to a slot: earlier tool results are cut, the earliest first, the latest never (`plan.toolFit`). Where no drafter
  proposes a step that can be taken the turn is answered from what there is, not ended as an error. The decision model is
  shown what was asked, not only what the last tool returned. Two settings the class stage may try and keep: `plan.callFirst`
  (a reply is set aside unless most drafters would reply: one that gives up no longer ends work the others would go on with)
  and `plan.toolDecide: "most"` (the step most proposed stands, the decision model not asked).
- **The web search test is asked alike of both** (2026-11-20). The swarm is now asked both ways the larger model is (the form
  of the answer said after the question as well) and its better way counts, as the larger model's does. A fetched page is
  given from where its own words begin, its menus left out, for whoever asked. A model whose prompt fits its context but not
  with the reply tokens asked for is asked once more for the reply that still fits: 11 of the larger model's 20
  conversations without snippets had ended in that refusal. Measured in a trial that changed nothing kept, 20 questions a
  task, `callFirst` on: with snippets the swarm 8 of 20 and the larger model 9 (they had been 1 and 7 of 40 over both tasks);
  without snippets 0 and 1, the larger model's before the correction to how it is asked.
- **A class of input is trained as a class** (2026-11-20). Before a pass goes question by question it now trains each class of
  input (with tools, a conversation, asking for code, a plain question) as a whole (`training/classes.mjs`): how the swarm stands
  on the class in three figures (some slot had a good answer, the swarm settled on one, the reply is good as it is read), a few
  candidate arrangements scored on the same questions, and the best kept only where it is better on held questions by more than
  twice its paired error. The Train card shows it. Some of each kind of question with an answer of its own are now also put as
  a standard test puts a question, with worked examples as earlier turns (`policy.json` `questions.shown`), so that the class
  most standard tests arrive as is trained at all; and Logic has five harder kinds, each with its own right answer.
- **Pretrain is aimed, taught and judged by training's own measurements** (2026-11-20). It learns from the kinds of question
  on which the class stage found no slot of the swarm had a good answer (a quarter of the time or more), and says so where
  there are none: what is lost in choosing or in writing out is not an adapter's to mend. It was aimed by a benchmark's
  verdict; nothing of a benchmark is read now. Only answers that are right by the question's own standard are taught. And it
  ends by judging its adapters: the held questions, the swarm without them and with them, served from then on only where it
  is better by more than twice the paired error (`node training/adapters.mjs judge`). The box on the card still overrides.
- **Every question of a pass has a pip**, the ones not asked yet among them, with their line in the key.
- **A reply can close as the conversation's earlier replies do** (`plan.closeAs: "shown"`, SwOA spec O.8.7): it does not open by
  saying the question again, has no empty line where the earlier replies have none, and ends with the form they end with around
  what was settled, an option said by its letter where they answer so. Measured on standard tests in a trial that changed
  nothing kept: Logic 32 to 86 of 100 (the larger model 88), Math 20 to 31 of 40, Reasoning 19 to 83 of 120. The swarm had been
  reasoning to the right answer and not being read.
- **An evaluation says how many replies its harness could not read**, for each model, on the card and in the table, and marks a
  task where that is a quarter or more of either side's. A task's stop words are no longer sent to a model whose reply opening
  the evaluation took off: the larger model had scored 0 of 20 on HumanEval, stopped at its own function header, and scores 19.
  The larger model's kept answers are asked again once.

- **SwOA (Swarm Orchestration Adaptation).** What a LoRA is to a model, a SwOA is to a swarm module: the spec applied to it to tune it. The output spec is now
  the **SwOA spec** (`<name>.swoa.json`, format `swoa` version 1, [docs/swoa.md](docs/swoa.md)): it names the base module it
  applies to and the target it was trained toward, with three hashes (base module, arrangement, recipe), and carries its
  **proof**: harness results for the module and its target, measured on exactly that SwOA, at least 100 questions a task,
  losses included. Publishing writes it with a **SwOA card** (`<name>.swoa.md`, YAML front matter with `model-index`), and needs
  proof rather than parity on training's own held questions. Output specs from before are still read.
- **Classes of input.** The arrangement is chosen by the class of the request (tools, talk, code, words), the same way in
  training and in the running module. What every lineup had learned on code questions now applies to code only
  (`training/migrate-classes.mjs`); before, briefs written for one code question drafted every essay.
- **Model files checked before they are served.** Every file of a member is checked against its pinned SHA-256 before the
  module first serves it, wherever the file came from; a file once checked is not hashed again while it is unchanged. A
  message whose content is a list of parts is read as its text parts (for the seed and a tool turn's question), as the
  SwOA specification says.
- **Learned changes stay with their class, and must generalize.** A change kept on a question goes into its class's own
  arrangement, never the shared one; a found arrangement is reused only within its class; a change must lose none of up to 4
  held questions of its class at parity before it is kept; and a change whose briefs quote the question it was found on is
  refused before it is tried. Before, briefs written for one rounding question drafted every essay.
- **No question is searched without end.** A question that came back on a changed arrangement while nothing else waited could
  not be set aside and had no last chance: 2,281 tries went to one. Nothing waiting is now its last chance. And a common word
  in quotes ('all', "are"), or the text between two apostrophes, no longer counts as quoting the question.
- **A program the question asks the output of is run, not worked out.** Where a question asks what a program prints and the
  program calls `console.log`, it is run once in the sandbox, and what it printed settles the answer (SwOA specification R.4;
  `plan.runPrograms: false` turns it off). Where it cannot be run, the drafts settle it as before.
- **A member's thinking never reaches an answer.** A stray `</think>` and the reasoning before it are removed from every member's
  reply (S3.8.5).
- **The writer can write the reply in full** (`plan.writeAs: "full"`, O.8.3): the answer, why, and what to do, where every draft is
  told to be brief. Training tries it first on a question whose reply is under half the larger model's length, and keeps it only
  where it wins.
- **Marks that are no answer are set aside in training.** A degenerate mark (the same few characters repeated) and one that a
  question made with its answer proves wrong are answered once and never searched.
- **A tie under "most" goes to the decider, not to order.** Settling by the answer most slots hold, where two or more answers
  have the most slots behind them alike, the decider chooses among those answers only (SwOA O.6.6 step 0; path
  `most-tie-decided`). Before, the draft that came first won.
- **Training's briefs stay with their class, and aim at the larger model's answer.** A brief the larger model writes records the
  class of the question it was written for and is offered on that class only (the 91 written before, with no class, are no
  longer offered); the teacher is told the wanted answer is the standard and never to teach a role to be shorter than it.
- **Parity means capability, in the proof and in training** ([docs/swoa-parity.md](docs/swoa-parity.md)).
  - _The proof._ A SwOA's proof gives a **verdict for each capability** (parity, short, open) from the paired gap over its
    tasks' questions against a margin of 0.05, and says what the SwOA does not claim. `evaluate.sh --proof` asks each task at
    a size that can give a verdict (about 500 questions a capability), keeps the swarm's answers task by task, and carries on
    where it stopped.
  - _Grading._ An answer is graded by its question's own standard where it carries one (a correct solution, an answer, a
    flaw, rules a program checks, the step a scenario needs); the larger model is counted by the same standard. Where a
    question has none, the standard is the answers the larger model agrees with itself on, of up to three.
  - _Keeping._ A change is kept when its class of questions got better (more than twice its error, no kind falling, the held
    questions not falling), not when one question came to parity. A question the change scores otherwise on is asked again,
    both ways, on another draw: a change that makes a question good on both draws and loses none is kept too, and one answer
    that came out otherwise once is no longer a fall. (Before, a change that fixed one question could never be kept: one
    question in thirty is within its own error.)
  - _Order._ What a kind of change has yielded now ranks it before the record of the question, once it has been tried 12
    times (the `yield` key of the loop's order). Two thirds of a pass's tries had gone to kinds that reached parity 4 times
    in 198.
  - _A drafter that answers by a program._ A new change the trainer can try: a drafting slot that writes a short program
    instead of an answer; the sandbox runs it and what it prints is the slot's answer (`compute` on a slot, SwOA spec
    O.6.1a). For counting, strings, totals and rates, where small models go wrong working it out in words.
  - _Memory, measured, and bounded._ Every pass measures what each model's own process takes while it serves, every two
    minutes, and writes it down beside the estimate from the files; the Memory saved card and the line under Train show
    the measured figure, from one source, and say so. The measurement found the fault it was built for: llama.cpp's server
    keeps a store of answered prompts in memory, 8 GB a server by default, and a swarm estimated to take 6.5 GB was taking
    17.4 GB against the larger model's 18. Every member is now started with that store off (`--cache-ram 0`, SwOA spec
    S2.4.5); each slot's own context still holds its brief between questions.
  - _A small model can decide in place of the decider._ A new way to settle a dispute (`plan.decideWith.how: "alone"`, SwOA
    spec O.6.6): one slot is shown every different answer and its word settles it; the decision model is not asked. The
    trainer tries it as its own kind of change. At the end of a pass each of the swarm's small models is put the pass's
    recorded choices as the decider (`decider-replay.mjs --members`), and where one chose at least as well as the decision
    model the recommendations say so, with what the swarm would not need. The count beside Configuration now includes
    every recommendation the dialog lists.
  - _A swarm with no decision model._ The Decides pill has a last choice, "A small model of the swarm" (the decider
    `none`): nothing is loaded to decide, and where the drafts differ a slot of the swarm settles it. It takes the decision
    model's memory out of the swarm, about a third of it. Choosing it keeps the decider it had as the judge of equivalence
    for training, where no judge is named. The recommendation above has a button that makes this change.
  - _A slot that decides is heard._ Asked with real models, a slot deciding between answers chose in its text and named
    nothing on half the disputes: its last line echoed the instruction it was given ("ANSWER: B and the letter of the
    correct one"), which was not read as a letter, or it was cut off at its token limit before its last line. The
    instruction is reworded, a letter followed by those words is read as that letter, and a slot cut off is asked once more
    for its letter, as a checker is. This is the same slot that decides beside the decider.
  - _A model alone is not asked again for another swarm._ The larger model's answers, the larger model against itself and
    each small model alone depend on the model, the questions and who read the answers, not on which small models are in
    the swarm. A configuration now takes what another against the same larger model measured, on exactly the same
    questions and read by the same reader, and asks nothing: about half an hour at the start of every new configuration.
  - _A check stopped in the middle carries on._ What a change has scored on its class is written down as the check goes,
    so a pass stopped during one does not ask those questions again.
  - _A pass that stops before training says why._ Where a kind of question has nothing to grade its answers by, the Train
    card names the kinds, how the judge did on its check, and where to choose another.
  - _Bounds._ A question's first visit is bounded in all (`firstVisitTries`, 40), whether or not its tries came closer, and
    its return at twice that. A class of change that has brought one question nothing in 8 tries is tried last there
    (`dryClassAfter`).
  - _Questions._ Three new bodies of work: **instructions** (rules a program checks), **tools** (calling a function, or
    not), **search** (a search tool and facts made up from the seed, so no model can know them).
  - _Tools._ In a turn with tools a reply is now written by the answer procedure, shown what the tools returned (SwOA T.9);
    before, the first drafter's reply went out unchecked. `plan.toolReply: "proposed"` keeps that.
- **Calling functions and searching are measured by a standard test.** Tools and Search are evaluated by the
  [Berkeley Function-Calling Leaderboard](https://gorilla.cs.berkeley.edu/leaderboard.html)'s own package (`bfcl-eval`
  2026.3.23, installed into `.work/bfcl` the first time one of them is evaluated: about 2 GB), beside
  lm-evaluation-harness: the larger model and the swarm are offered the same functions in the same request, and paired
  question by question on the package's verdict. A SwOA's proof may now hold results of more than one harness; a result of a
  test with tools says what each model was offered.
- **The web search test needs no key.** Its searches go to a [SearXNG](https://github.com/searxng/searxng) (free software,
  pinned by revision, installed into `.work/searxng` the first time) that the evaluation serves on the machine for the length
  of the run. What each query returned and each page fetched is kept for the day and given to both models, and the result
  names the search (SwOA specification 4.7 `search`). `SWARM_SEARCH=serpapi` uses the paid service the test was written for.
- **The SwOA spec says what web search is to the module and how to use it** (`interface.webSearch`; SwOA specification T.10):
  a tool the caller offers and runs, never something the module does; whose each part is; the three steps of using it; the
  limits the module keeps to; and what its proof measured of it.
- **The larger model is not counted by how it happens to be served.** On a tool test it is asked two ways, the tools in the
  request and the tools written into the conversation, and counted by the way it scores higher by over the capability.
  Measured on the first target: its server returns only the first of the calls the model writes, and read the first way
  alone it scored 59 of 100 where the swarm scored 75; counted fairly it scores 81.
- **A reply no longer ends by saying where it came from.** A small writer gave the answer and then, in a paragraph of its
  own, said it was "settled based on the provided draft": 7 of the swarm's 39 replies in words on the function-calling
  test. Such closing paragraphs are cut, and the answer before them goes out as it was written (SwOA specification R.1.14).
- **The checks run on every core.** `npm test` deals the 87 blocks of `tests/run.mjs` out to as many processes as the machine
  has cores (`tests/shard.mjs`): 17 seconds on a 24-core Mac, where one process takes about 52. `npm run test:serial` is the
  one-process run. And two of the dashboard's checks no longer depend on how the machine that runs them is configured: they
  failed on a fresh clone, and so in CI.
- **Training asks every body of work; nothing is chosen.** The boxes to tick under the models ("Equivalent on") are gone,
  and `equivalence` from `src/config.json`: one left in a configuration file is not read, and the dashboard takes it out the
  next time it writes the file. A pass asks the kinds of all eight bodies of work (28 kinds; 168 train questions and 168
  held at six of each, where The Crew alone was 84), and more of the kinds the pass before found the swarm short on. The
  reason: the module picks its arrangement by the class of a request, not by the body of work, and a change is kept only
  when no kind of its class fell, so a kind a pass did not ask was a kind nothing protected. A pass is about twice as long.
  A pass in hand ends on the questions it began with. Under the pills are two rows instead: who takes turns with tools, and
  a button for each body of work that opens your own questions for it, which are asked beside the ones made. In a SwOA,
  `card.equivalentOn` and `trainedAgainst.equivalentOn` are now `trainedOn`: the bodies of work its training asked, read
  from the questions of the pass in hand and not from a setting.
- **A pass asks more of what the proof found short.** At the end of a pass the evaluations on record are read for each
  capability's verdict; a capability found short has two more train questions of each of its kinds in the next pass
  (`questions.shortMore` in `training/policy.json`; 0 turns it off), added to what the pass's own held questions ask more of.
  Only the verdict is read from a proof: never one of its questions, an answer to one, or which the swarm got wrong; and it
  never decides whether a change is kept. The pass's record, the page and the SwOA (`trainedAgainst.emphasis`, and a line
  under the proof on its card) say which proof was read and which passes it weighted. The SwOA specification says what a
  trainer may read of a proof (4.7). In a proof, a capability is now the body of work that trains what a task measures:
  IFEval's is Instructions, where it read The Crew.
- **Every kind of question has a second wording.** The check that asks each held question a second way covered The Crew's
  kinds only, 80 of a pass's 168 held questions. The kinds of Math, Logic, Reasoning, Instructions, Tools and Search now say
  their own second wording, with the same numbers, names, rules and arguments: 164 of 168. A first wording is made exactly
  as it was.
- **Evaluate says which bodies of work it asks.** Under **Asks**, a box for each body of work that has a standard test,
  every one ticked to begin with: untick some for a quicker look, or tick one to ask it by itself. It is a choice for one
  run, kept on the device, and applies to a proof run too. The card lists every such body of work, each folded to begin
  with; `evaluate.sh` with no `--items` asks them all.
- **A proof run from the page.** _Evaluate_ offers a fourth size, a proof run: each task at the size a verdict needs (five
  hundred questions or more a body of work, never fewer than a hundred of one task). A run that is stopped carries on from
  the task it stopped in.
- **What a run installs is its own, and is made again where it is broken.** Evaluate and Pretrain install what they need
  the first time (lm-evaluation-harness, the tool tests, MLX). The Python `uv` fetches for each now goes into that
  program's own folder in `.work`, never the machine's `~/.local/share/uv`, so the Uninstall Helper takes it out with the
  rest; and a venv that is there but does not work (an install that was interrupted, a Python since removed) is made again
  from nothing, where before the install stopped on "a virtual environment already exists". The Uninstall Helper lists the
  tool tests, the search behind the web search test, the swarm's kept answers with the larger model's, what Clear training
  state set aside, the logs, and any folder of `.work` with a Python of its own that it does not know by name.
- **The Evaluate card folds.** Its breakdown is one section, folded to begin with, that says in a line where the run is or
  what the last evaluation came to; inside it each body of work folds under its heading with a line of its own, the one
  being asked open. A proof run of 23 tasks is a card a screen tall, not three. A task that cannot be asked says so once.
- **The page says one thing in one place.** A question set aside or back in hand is not counted finished; the share of
  answers good is the same share in the Train card and in the SwOA spec; while an evaluation runs the Train card says the
  models are loaded for it; the proof's numbers stay on one line; and the SwOA's words for where training stands say what
  that measures now.
- **The page says "good", not "parity", of a question.** Parity is the proof's verdict on a capability. A train question's
  answer is good as the swarm stood, made good by a change, or not good yet; the head of the Train card is the share of
  answers good, with the module beside the larger model where the questions carry a standard; a kept change says what its
  class gained; and the page says how a change is kept as the policy has it.
  - Knowledge reaches the module through tools the caller offers; a recipe holds no body of knowledge.
- **Training reads its own signals on one line, and stops spending tries where none can pay.** Each slot's answer is read
  on the line the reply is read on (it was read at one half against the reply's 0.8, so "a slot had the answer" often
  meant an answer the reply could not pass). How the reply itself read counts first in whether a change came closer.
  A change that cannot alter the answer to a question of its class is passed over at no cost of a try. A mark the larger
  model did not give again is not searched where the swarm is short of it (a self-check written while no reader was
  believed is read again from the record). And the larger model adds a sentence or two to what a slot is told, never
  rewrites it.
- **Writing in full, repaired.** `plan.writeAs: "full"` now tells the writer one brief of its own in place of the slot's
  (SwOA O.8.4), with no cases to tell apart, and is never applied where a piece of writing is asked for (R.5). Before, a
  2B writer echoed the instruction into its answers and wrote around pieces that were already close.
- **The dashboard draws the class's own arrangement.** While a question is asked, the faces show the arrangement of its class
  (tools, talk, code, words), a change being tried is compared with that one, and steps the class's turn cannot take (the
  sandbox off code; all but drafting and deciding for a turn with tools) are drawn off.
- **No kind trained on nothing.** A pass stops before training when a kind of question has nothing to compare (a reader that
  failed its check), and says which and why; `SKIP_KINDS` leaves kinds out on purpose.
- **The module.** Two small models served by llama.cpp, four slots each, answer as one model: messages in, one reply out, at an
  OpenAI-compatible address or from `createSwarm()`.
- **The arrangement.** Draft, check, decide, write. A decision model (Kev) settles which answer stands when the drafts disagree.
- **Training.** Recursive passes toward parity with a larger model: each pass measures the Swarm against the larger model's own
  answers, plans from where the answers were lost, tries other briefs and arrangements, keeps a change only on evidence, and
  hands what it learned to the next pass.
- **What equivalence means.** The work of a seat on a team (The Crew): programming, and the conversation around it in Simple
  and Developer, judged on the act, the substance and the conventions. It is one body of work of a list (Code, Math, Logic,
  Reasoning, Instructions, Tools and Search are the others), all of them asked in every pass. Each has a button under the
  models that opens its questions, to which a person can add their own.
- **Parity reads meaning, and says how sure it is.** The reader is checked on paraphrases and near-misses (one fact changed)
  before it is believed; an undecided reading is counted apart and decides nothing; the larger model answers twice, and how
  often it agrees with itself is shown as the noise floor; a judge apart from the decider can read equivalence; and an agent
  step's written text is compared without case or end punctuation.
- **Turns with tools, decided by the swarm (a toggle).** With `"tools": "swarm"` an agent's turn is drafted by every drafter,
  malformed calls left out, and the decider picks; it goes back as `tool_calls`. Training asks an agent's next step as a kind of
  question for The Crew, and grades it against the larger model's step.
- **The output spec makes the swarm again.** It holds every slot's words, the decider's recipe, the engine's builds, a card
  for a model chooser, what it needs of a machine (licences and commercial use among it) and what it can do as a model, with a
  hash of the recipe. `createSwarm({ spec })`, `serveSwarm({ ...card, spec })` and `swarm serve --spec` make that swarm.
- **The decider's wait fits the decider.** It grows to three times the slowest recent decision (up to 30 s), and a decision
  that times out is asked once more, rather than the answer most slots gave standing in its place.
- **Training finds answers cut off at the token limit, drafters that echo each other, and a decider that times out**, and
  measures more room, other sampling or another place for them.
- **Recommendations from the configuration's own answers, as they arrive**: a model that adds nothing taken out, a decider
  judged on its reliability, each with how many answers it rests on and what it costs.
- **The arrangement as faces.** Each slot is a face of its model in the step it stands in, with its record as a ring and what
  it is doing as a dot and a halo; choosing one opens what it is told.
- **Configurations learn from each other.** Each keeps its own record; what another kept is measured first here, and the
  dashboard recommends changes to the configuration itself from what every configuration measured, beside Configuration.
- **More for training to try.** The settled answer handed over without a rewrite; briefs written by the larger model for failing
  slots; worked examples shown to a drafter; six slots a model and a replace move; another small model probed on the questions
  no slot drafts; candidates screened on a few questions; recorded choices replayed through another decider; a keep confirmed
  with a second draw.
- **Uninstall Helper.** A button beside the output spec lists what the Swarm has installed in `.work`, with sizes and what the
  configured swarm uses, and removes a piece after asking. Nothing outside `.work`, and never through a link.
- **More deciders.** StartLux Decision 4B and 9B, run here through MLX, and three leaders that need an NVIDIA GPU, each with its
  Decision Index score; the decider script starts any of them by its recipe.
- **The search over arrangements.** Every step kind in every place it can go, in a fixed order with nothing drawn by lot;
  a measurement is named for the flow it was made with (before 2026-11-16 it was not, and a changed flow was given the score
  of the flow it came from).
- **Recovery.** A session restarts what stops, resumes what was interrupted, and records every recovery.
- **The dashboard.** A local page showing the models, the arrangement, the plan being carried out and parity with the larger
  model, with a button that fetches what is needed and runs a pass.

Measured so far: five passes on one configuration, 59.5% of the way to parity with Nemotron 3.5 Lightning 30B (25 of 42
held answers). See [Measured, not claimed](docs/measured.md).
