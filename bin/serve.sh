#!/usr/bin/env bash
# serve.sh - THE MODULE SERVED AT AN ADDRESS, as the page's button starts it (ui/swarm_ui.py /serve/start).
# First what the configured lineup needs is fetched and made ready where it is missing (training/setup.mjs --small: the
# engines and the small models), so a lineup that was just chosen can be served with one press. Then the module's own
# server takes this process's place (bin/swarm.mjs serve), built from the SwOA published for the lineup where this machine has
# not trained it.
#   bash bin/serve.sh [port]
set -u
cd "$(dirname "$0")/.."
NODE=${NODE:-node}
mkdir -p .work/train
"$NODE" training/setup.mjs --small > .work/train/setup.out 2>&1 || { cat .work/train/setup.out; echo "NOT READY: what the lineup needs could not be made ready. The module is not served."; exit 1; }
# WHICH ARRANGEMENT IT IS SERVED WITH (bin/published.mjs): what this machine has trained, where it has; else the SwOA published
# for this lineup in specs/ (written only by a full proof run that finished), so that a fresh clone serves the trained swarm
# that was measured; else the arrangement every swarm starts from. What was chosen is written down for the page.
mkdir -p .work/serve
"$NODE" bin/published.mjs > .work/serve/from.json 2>/dev/null || echo '{"from":"start"}' > .work/serve/from.json
SPEC=$("$NODE" bin/published.mjs path 2>/dev/null)
if [ -n "$SPEC" ]; then
  echo "Serving the published SwOA: $SPEC"
  exec "$NODE" bin/swarm.mjs serve --port "${1:-8090}" --spec "$SPEC"
fi
exec "$NODE" bin/swarm.mjs serve --port "${1:-8090}"
