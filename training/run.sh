#!/bin/bash
# run.sh - THE WHOLE RUN: ONE START, TWO FIGURES. The module as configured is evaluated; an adapter is made for each drafting
# slot and the module is trained (the arrangement, which slot carries its adapter, the instruments: where asked); and it is
# evaluated again; each on the same questions, so that the two can be set side by side (training/evaluate.mjs --variant; the Evaluate card). Started and stopped by the page's one button, or:
#   bash training/run.sh [--limit N | --proof] [--train classes|off] [--train-minutes M] [--items a,b] [--classes words,code]
#   --train-minutes: training is ended after so many minutes, with what it kept. NOT SAID, TRAINING RUNS TO ITS END: it was
#   120 unless said, set when the class stage took twenty minutes; the stage grew (more changes tried, forms, readings) and
#   on 2026-11-25 two hours ended it with two classes of four trained and plain questions never reached
#   --classes: only those classes of input are trained (tools, talk, code, words); every one where it is not said
# A STEP WHOSE RESULT IS ON RECORD IS PASSED OVER, WHERE WHAT MADE IT IS AS IT WAS (training/support/made-by.mjs: its programs
# and what they bring in, the module, the policy and questions, a probe's leads, the arrangement an evaluation measures). A step
# made by something that has since changed is done again, so Carry on after an upgrade trains and measures with the upgrade.
# The run is opened where it was left (.work/run/<configuration>/status.txt,
# as a pass is), so Stop and Start carry on. A run asked for at another size, or of another configuration, begins again.
# A STEP THAT CANNOT BE TAKEN IS SAID AND THE RUN GOES ON: a model that no adapter can be made for here is trained without
# any to try.
# Each step is one of the programs the page's cards follow (evaluate.sh, adapters.mjs, session.sh), started as the page starts it
# and written down where the page looks (.work/<job>/ui-run.json), so each card shows its step while it runs.
# (The adapters are made by mixture.mjs, which the page follows where it follows adapters.mjs: the same live.json.)
cd "$(dirname "$0")/.." || exit 1
ROOT=$(pwd)
LIMIT=20; PROOF=; TRAIN=classes; MINUTES=; ITEMS=; CLASSES=
while [ $# -gt 0 ]; do
  case "$1" in
    --limit) LIMIT=$2; shift 2 ;;
    --proof) PROOF=1; shift ;;
    --train) TRAIN=$2; shift 2 ;;
    --train-minutes) MINUTES=$2; [ "$MINUTES" = none ] && MINUTES=; shift 2 ;;
    --items) ITEMS=$2; shift 2 ;;
    --classes) CLASSES=$2; shift 2 ;;
    *) echo "run.sh: not understood: $1"; exit 2 ;;
  esac
done
pick_node() {
  local c v
  for c in "${NODE:-}" node $(ls -d "$HOME"/.nvm/versions/node/v*/bin/node 2>/dev/null | sort -t/ -k7 -V -r); do
    [ -n "$c" ] || continue
    v=$("$c" -p 'process.versions.node.split(".")[0]' 2>/dev/null) || continue
    [ "$v" -ge 20 ] && { echo "$c"; return 0; }
  done
  return 1
}
NODE=$(pick_node) || { echo "No Node 20 or later was found."; exit 1; }
export NODE
KEY=$("$NODE" -e "import('./src/catalog.mjs').then(c=>console.log(c.CONFIG_KEY))") || exit 1
SIZE=$([ -n "$PROOF" ] && echo "--proof" || echo "--limit $LIMIT")
ASK="$SIZE${ITEMS:+ --items $ITEMS}"
LIMJ=$([ -n "$PROOF" ] && echo -1 || echo "$LIMIT")
# (what each step runs, and where the run keeps its place: its own programs and .work, or a test's)
EVALUATE=${RUN_EVALUATE:-sh training/evaluate.sh}
MAKE=${RUN_MAKE:-$NODE training/mixture.mjs make}
SESSION=${RUN_SESSION:-bash training/session.sh}
WORK=${RUN_WORK:-.work}
# (the classes a person chose are the session's to train: training/session.sh TRAIN_CLASSES. Another choice is another run)
[ -n "$CLASSES" ] && export TRAIN_CLASSES="$CLASSES"
WHAT="$KEY | $ASK | train $TRAIN${CLASSES:+ ($CLASSES)}"
. training/support/steps.sh
open_pass "$WORK/run/$KEY" 1 "$WHAT"
say() { echo "$(date +%H:%M:%S) $1"; }
now() { date "+%Y-%m-%d %H:%M:%S"; }
# step <name> <the page's job> <its ui-run.json's own fields, as JSON without braces> <command...>
# One step: passed over where it ended well; else started as the page starts that job, written down where its card looks, and
# waited for. Exit 3 is a step that refused (nothing to pretrain, no adapter to measure): said, and the run goes on.
step() {
  local name=$1 job=$2 keep=$3; shift 3
  local t0 code pid why
  if grep -qF "END   $name exit 0 " "$OUT/status.txt"; then
    # (ended well, and made by what is here now: passed over. Made by something that has since changed, a trainer, the module,
    # the arrangement an evaluation measures: done again, and the status says what changed. training/support/made-by.mjs.
    # A step that ended well before this was written down is taken as made by what is here now, once.)
    "$NODE" training/support/made-by.mjs adopt "$name" "$OUT" 2>/dev/null
    why=$("$NODE" training/support/made-by.mjs changed "$name" "$OUT" 2>/dev/null)
    if [ -z "$why" ]; then echo "$(now | cut -c12-) SKIP  $name" >> "$OUT/status.txt"; return 0; fi
    echo "$(now | cut -c12-) REDO  $name: $why" >> "$OUT/status.txt"
    say "$name is done again: $why."
  fi
  t0=$(date +%s)
  echo "$(now | cut -c12-) START $name" >> "$OUT/status.txt"
  mkdir -p "$WORK/$job"
  "$@" > "$OUT/$name.out" 2>&1 &
  pid=$!
  printf '{%s"pid": %s, "at": "%s", "whole": true}' "${keep:+$keep, }" "$pid" "$(now)" > "$WORK/$job/ui-run.json"
  CHILD=$pid
  wait "$pid"; code=$?
  CHILD=
  echo "$(now | cut -c12-) END   $name exit $code $(( ($(date +%s) - t0) / 60 )) min" >> "$OUT/status.txt"
  # (what made it is written down when it ends well, as things stand then: what the step itself wrote is part of it)
  [ "$code" = 0 ] && "$NODE" training/support/made-by.mjs record "$name" "$OUT" 2>/dev/null
  return "$code"
}
CHILD=
trap '[ -n "$CHILD" ] && kill -TERM "$CHILD" 2>/dev/null; echo "$(now | cut -c12-) STOPPED" >> "$OUT/status.txt"; exit 143' TERM INT
say "The whole run of $KEY: $ASK, training the arrangement: $TRAIN"

# 1  THE MODULE AS CONFIGURED
step 1-evaluate-as-configured eval "\"limit\": $LIMJ" $EVALUATE --variant base $ASK
[ $? = 0 ] || say "The module as configured was not evaluated (see $OUT/1-evaluate-as-configured.out): the other figures have nothing to stand beside."

# 2  TRAINED: adapters are made, and training keeps what betters the module
# (pretraining was a stage of its own, with a figure of its own: adapters kept blind, then an arrangement trained without them,
# 2026-11-22. An adapter is now a thing training TRIES: made for each drafting slot (training/mixture.mjs), on nowhere, and
# put on a slot by a move of the class stage, kept as any change is)
if [ "$TRAIN" = classes ]; then
  step 2-make-adapters pretrain "" $MAKE
  case $? in 0) ;; 3) say "No adapter was made (see $OUT/2-make-adapters.out): the arrangement is trained without any to try." ;; *) say "Making the adapters did not end well (see $OUT/2-make-adapters.out): the arrangement is trained without any to try." ;; esac
  # (the class stage, for so many minutes at most; what it kept by then is kept. Its time ends the session AND the step the
  # session waits on: a shell acts on a signal only when what it waits on ends, so the signal to the session alone left the
  # stage running to its own end, 17 minutes past 20, 2026-11-22)
  if [ -n "$MINUTES" ] && ! grep -qF "END   3-train-classes exit 0 " "$OUT/status.txt"; then
    ( sleep $((MINUTES * 60 + 1)); P=$(cat "$WORK/train/ui-run.json" 2>/dev/null | "$NODE" -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{console.log(JSON.parse(s).pid)}catch{}})"); [ -n "$P" ] && { kill -TERM "$P" 2>/dev/null; pkill -TERM -P "$P" 2>/dev/null; } ) > /dev/null 2>&1 &
    WATCH=$!
  fi
  PASSES=1 SESSION_STEPS=classes step 3-train-classes train "\"passes\": 1, \"first\": 1, \"classes\": []" $SESSION
  code=$?
  # (the watch on its time is ended with it, and the wait it was in: left alone it would hold the run's output open)
  if [ -n "$WATCH" ]; then pkill -P "$WATCH" 2>/dev/null; kill "$WATCH" 2>/dev/null; fi
  # (stopped by its time: what the class stage kept is kept, and the step counts as taken)
  if [ "$code" != 0 ]; then say "The class stage ended at exit $code (${MINUTES:+its $MINUTES minutes, or }a fault: see $OUT/3-train-classes.out). What it kept is measured."; fi
  step 4-evaluate-trained eval "\"limit\": $LIMJ" $EVALUATE --variant trained $ASK
  [ $? = 0 ] || say "The trained module was not evaluated (see $OUT/4-evaluate-trained.out)."
else
  say "Training was not asked for: the second figure is not taken."
fi
echo "$(now | cut -c12-) DONE" >> "$OUT/status.txt"
say "The run is done: the Evaluate card sets what was measured side by side."
# 5  PUBLISHED, WHERE THE RUN WAS A FULL PROOF RUN: the SwOA spec, its card and the adapters it pins are written to specs/, the one
# place training leaves something to commit (ui/data.py publish). Only a lineup that finished a full proof run goes upstream:
# the module as configured evaluated at proof size, every class trained, and evaluated again, with nothing left out. A run of
# some bodies of work, of some classes, at another size, or one that did not train, publishes nothing; nor does a check's run.
# It is refused all the same where the spec has no proof (the trained module was not measured). Nothing is committed here.
PUBLISH=${RUN_PUBLISH:-}
[ -n "$PUBLISH" ] || [ -n "${RUN_WORK:-}" ] || PUBLISH="python3 ui/publish.py"
if [ -n "$PUBLISH" ] && [ -n "$PROOF" ] && [ "$TRAIN" = classes ] && [ -z "$ITEMS" ] && [ -z "$CLASSES" ]; then
  if $PUBLISH > "$OUT/5-publish.out" 2>&1; then
    say "Published to specs/: $(tail -1 "$OUT/5-publish.out")"
  else
    say "Not published: $(tail -1 "$OUT/5-publish.out")"
  fi
fi
