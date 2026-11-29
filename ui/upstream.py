"""upstream.py - A PUBLISHED SwOA, PROPOSED UPSTREAM AS A MERGE REQUEST (the dashboard's Publish; ui/publish.py --propose).

Publishing writes a SwOA into specs/ (ui/data.py publish). This takes it the rest of the way, and only when a person asked:
the SwOA's own files are committed to a new branch, the branch is pushed to the repository's remote, and a merge request is
opened against its main branch.

WHAT IT TOUCHES, AND WHAT IT DOES NOT. The commit is made from the remote's main branch as it is now, plus the SwOA's files
(specs/<name>.swoa.json, its card, its adapters) and nothing else, through an index of its own. The working copy, the branch
checked out, its index and anything else changed there are left exactly as they were: a person's unfinished work is never
committed, and never rides along in the merge request. It signs in to nothing and holds no key: the push is `git push` with
whatever the person's git already uses. Where the GitHub CLI is installed and signed in, it opens the merge request; where it
is not, the branch is pushed all the same and the address that opens the request in a browser is returned.
  web_of(url)                          the remote's web address, from any of the forms git writes one in (None: not known)
  open_url(web, base, branch)          the address that opens a merge request for the branch in a browser
  where(root)                          {"remote", "web", "base"} for the page to say before it is pressed (or {"why"})
  propose(root, name, paths, title, body)
        -> {"ok": True, "branch", "commit", "remote", "base", "url", "opened": whether the request was opened here}
        or {"ok": False, "why"} with nothing pushed (a branch made before a push failed is said)
"""
import os
import re
import shutil
import subprocess
import tempfile
import time
from pathlib import Path


def _git(root, *args, env=None, timeout=600):
    """-> (exit code, what it printed, what it said went wrong)"""
    try:
        r = subprocess.run(["git", "-C", str(root)] + list(args), capture_output=True, text=True, timeout=timeout,
                           env=dict(os.environ, GIT_TERMINAL_PROMPT="0", **(env or {})))
        return r.returncode, r.stdout.strip(), r.stderr.strip()
    except (OSError, subprocess.SubprocessError) as x:
        return 1, "", str(x)


def web_of(url):
    """https://host/owner/repo(.git), git@host:owner/repo(.git) and ssh://git@host/owner/repo(.git) -> https://host/owner/repo"""
    u = str(url or "").strip()
    m = (re.match(r"^https?://(?:[^@/]+@)?([^/]+)/(.+?)(?:\.git)?/?$", u) or re.match(r"^ssh://(?:[^@/]+@)?([^/:]+)(?::\d+)?/(.+?)(?:\.git)?/?$", u)
         or re.match(r"^(?:[^@/]+@)([^:/]+):(.+?)(?:\.git)?/?$", u))
    return "https://%s/%s" % (m.group(1), m.group(2)) if m and "/" in m.group(2) else None


def open_url(web, base, branch):
    """The page that opens a merge request for `branch` against `base`, by the form its host uses (GitHub's, else GitLab's)."""
    if not web:
        return None
    from urllib.parse import quote
    if re.match(r"^https://github\.", web):
        return "%s/compare/%s...%s?expand=1" % (web, quote(base, safe=""), quote(branch, safe=""))
    return "%s/-/merge_requests/new?merge_request%%5Bsource_branch%%5D=%s&merge_request%%5Btarget_branch%%5D=%s" % (web, quote(branch, safe=""), quote(base, safe=""))


def where(root, remote="origin"):
    """Where a merge request would go: {"remote": its address, "web", "base": its main branch}, or {"why"}."""
    code, inside, _ = _git(root, "rev-parse", "--is-inside-work-tree")
    if code or inside != "true":
        return {"why": "This copy is not a git repository, so there is nowhere to propose it: the files are written in specs/."}
    code, url, _ = _git(root, "remote", "get-url", remote)
    if code or not url:
        return {"why": "This repository has no remote named %s, so there is nowhere to propose it: the files are written in specs/." % remote}
    code, head, _ = _git(root, "symbolic-ref", "--short", "refs/remotes/%s/HEAD" % remote)
    base = head.split("/", 1)[1] if not code and "/" in head else "main"
    return {"remote": url, "web": web_of(url), "base": base}


def propose(root, name, paths, title, body, remote="origin", gh=None, now=None):
    root = Path(root)
    at = where(root, remote)
    if at.get("why"):
        return {"ok": False, "why": at["why"]}
    base = at["base"]
    for key in ("user.name", "user.email"):
        if _git(root, "config", key)[0]:
            return {"ok": False, "why": "git does not know who you are (%s is not set), so a commit cannot be made: set it, and press again." % key}
    code, _, err = _git(root, "fetch", remote, base)
    if code:
        return {"ok": False, "why": "The remote could not be read (%s): nothing was committed or pushed." % (err.splitlines() or ["no reason given"])[-1][:200]}
    code, base_sha, err = _git(root, "rev-parse", "%s/%s" % (remote, base))
    if code:
        return {"ok": False, "why": "The remote has no branch %s: nothing was committed or pushed." % base}
    # THE COMMIT, MADE THROUGH AN INDEX OF ITS OWN: the remote's main branch, and over it the SwOA's files as they are on disk
    # (added, changed, and taken away where an earlier publishing had more). The working copy's own index is never read or written.
    tmp = tempfile.mkdtemp(prefix="swoa-index-")
    try:
        env = {"GIT_INDEX_FILE": str(Path(tmp) / "index")}
        code, _, err = _git(root, "read-tree", base_sha, env=env)
        if code:
            return {"ok": False, "why": "The commit could not be prepared (%s): nothing was pushed." % err[:200]}
        for p in paths:
            rel = str(Path(p).resolve().relative_to(root.resolve())) if Path(p).is_absolute() else str(p)
            there = (root / rel).exists()
            known = bool(_git(root, "ls-files", "--", rel, env=env)[1])
            if not there and not known:
                continue
            code, _, err = _git(root, "add", "-A", "-f", "--", rel, env=env)
            if code:
                return {"ok": False, "why": "%s could not be added to the commit (%s): nothing was pushed." % (rel, err[:200])}
        code, tree, err = _git(root, "write-tree", env=env)
        if code:
            return {"ok": False, "why": "The commit could not be prepared (%s): nothing was pushed." % err[:200]}
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    if tree == _git(root, "rev-parse", base_sha + "^{tree}")[1]:
        return {"ok": False, "why": "This SwOA is upstream already, exactly as it is here: there is nothing to propose."}
    code, commit, err = _git(root, "commit-tree", tree, "-p", base_sha, "-m", title + "\n\n" + body)
    if code:
        return {"ok": False, "why": "The commit could not be made (%s): nothing was pushed." % err[:200]}
    branch = "swoa/%s-%s" % (re.sub(r"[^\w.+-]+", "_", str(name)), time.strftime("%Y%m%d-%H%M%S", time.gmtime(now)))
    code, _, err = _git(root, "update-ref", "refs/heads/" + branch, commit)
    if code:
        return {"ok": False, "why": "The branch %s could not be made (%s): nothing was pushed." % (branch, err[:200])}
    code, _, err = _git(root, "push", remote, "refs/heads/%s:refs/heads/%s" % (branch, branch))
    if code:
        return {"ok": False, "branch": branch,
                "why": ("The branch could not be pushed to %s (%s). If the repository is not yours to push to, fork it, point %s at your fork "
                        "(git remote set-url %s <your fork>), and press again. The commit is kept here on the branch %s; nothing else was changed."
                        % (at["remote"], (err.splitlines() or ["no reason given"])[-1][:200], remote, remote, branch))}
    out = {"ok": True, "branch": branch, "commit": commit, "remote": at["remote"], "base": base, "url": open_url(at["web"], base, branch), "opened": False}
    # THE MERGE REQUEST ITSELF, where the GitHub CLI is here and signed in; where it is not, the address that opens it is returned
    gh = shutil.which("gh") if gh is None else gh
    if gh and at["web"] and re.match(r"^https://github\.", at["web"]):
        try:
            r = subprocess.run([gh, "pr", "create", "--head", branch, "--base", base, "--title", title, "--body", body], cwd=str(root),
                               capture_output=True, text=True, timeout=120, stdin=subprocess.DEVNULL, env=dict(os.environ, GH_PROMPT_DISABLED="1"))
            made = [l for l in r.stdout.splitlines() if l.startswith("http")]
            if r.returncode == 0 and made:
                out.update(url=made[-1].strip(), opened=True)
        except (OSError, subprocess.SubprocessError):
            pass
    return out
