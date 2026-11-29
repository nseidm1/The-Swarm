#!/usr/bin/env python3
"""publish.py - PUBLISH THIS LINEUP'S SwOA TO specs/, from a terminal or at the end of a full proof run (training/run.sh).

Writes specs/<name>.swoa.json, its card, and the adapters it pins (specs/<name>.swoa.adapters/): what a fresh clone needs to
serve the trained swarm that was measured. Refused, with why in one line, unless this lineup's whole run was a full proof run
that finished and its spec has proof (ui/data.py publish). Nothing is committed: that is a person's act.
  python3 ui/publish.py [--root <the repository>]
  python3 ui/publish.py --propose      and commit the SwOA's own files to a new branch, push it, and open a merge request
                                       (ui/upstream.py: nothing of the working copy is committed or changed)
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import data  # noqa: E402

if __name__ == "__main__":
    root = Path(sys.argv[sys.argv.index("--root") + 1]) if "--root" in sys.argv else Path(__file__).resolve().parent.parent
    got = data.propose(str(root)) if "--propose" in sys.argv else data.publish(str(root))
    if not got["ok"]:
        print(got["why"])
        sys.exit(1)
    extra = (" and %d adapter file%s (%.1f MB)" % (len(got["files"]) - 2, "" if len(got["files"]) == 3 else "s", got["bytes"] / 1e6)) if len(got["files"]) > 2 else ""
    print("%s.swoa.json and its card%s" % (got["name"], extra))
    pr = got.get("proposal")
    if pr is not None:
        if not pr["ok"]:
            print(pr["why"])
            sys.exit(1)
        print(("Merge request opened: %s" if pr["opened"] else "Pushed as %s. Open the merge request here: %%s" % pr["branch"]) % (pr.get("url") or pr["remote"]))
