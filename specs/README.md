# SwOA specs

Published SwOAs, two files each: `<small models>+<decider>--<larger model>.swoa.json`, the SwOA spec, and `.swoa.md`, its
SwOA card (the format: [docs/swoa.md](../docs/swoa.md)). A SwOA here has proof: harness results for the module and its
target, measured on exactly it, at least 100 questions a task, losses included. It holds what a swarm is built
from (each model's pinned file and SHA-256, the decider and how it is started, the engine, the arrangement and what every
slot is told), what training kept question by question to get there, and where it stands.

This is the only thing training leaves that is committed. Everything a session writes as it trains (the pass it is on,
what it read, what each configuration tried, every measurement) stays on the machine that trained it, and is ignored by git.

Only a lineup that has finished a full proof run is published here: the module as configured evaluated at proof size, every
class trained, and the trained module evaluated again, with no body of work left out. A run that ends so writes the SwOA here
by itself (`training/run.sh`; `python3 ui/publish.py` does the same from a terminal). A smaller run, a run of some bodies of
work or some classes, or one that did not finish publishes nothing, and says why. Publishing again replaces what is here, so a
SwOA here is always the newest for its configuration. Writing it here commits nothing.

**To send it upstream**, open the dashboard's **SwOA spec** and press **Publish as a merge request** (from a terminal:
`python3 ui/publish.py --propose`). The page first says what it will do and waits for a yes. Then the SwOA's own files, and
only those, are committed to a new branch made from the remote's main branch, the branch is pushed with your own git sign-in,
and a merge request is opened: by the GitHub CLI where it is installed and signed in, otherwise you are given the address
that opens it. Your working copy, the branch you are on and anything unfinished there are left exactly as they were. If the
repository is not yours to push to, fork it and point `origin` at your fork first. A merge request is public.

Where a SwOA pins adapters, they are written beside it in `<name>.swoa.adapters/`, each checked against its SHA-256 when a
swarm is built from the spec. They are model weights, 10 to 15 MB each, so a lineup served with several adds tens of megabytes
to the repository each time it is published.

**A fresh clone serves it.** Choose the lineup at the top of the dashboard and press **Serve the module**: where a SwOA for
that lineup is here, the swarm it describes is what is served (the button reads "trained"), with the adapters it pins. A
machine that has trained the lineup itself serves what it trained. From a terminal:
`node bin/swarm.mjs serve --spec specs/<name>.swoa.json`.
