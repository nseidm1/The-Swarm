# wiki_search.py - THE FIXED COPY OF WIKIPEDIA BEHIND THE SEARCH TEST THAT NEEDS NO WEB (training/wiki.json pins it;
# training/support/wiki.mjs asks the questions). Run by the Python of the evaluation harness (.work/lmeval/venv), which has pyarrow.
#   wiki_search.py fetch  <dir>          fetch the pinned files into <dir>, each checked against its SHA-256 (carries on where it stopped)
#   wiki_search.py index  <dir>          build <dir>/wiki.sqlite from the corpus (SQLite FTS5: keyword search ranked by BM25)
#   wiki_search.py sample <dir>          write <dir>/questions.json: the questions asked, drawn the same on every machine
#   wiki_search.py ready  <dir>          exit 0 where all three are done for the wiki.json as it stands
#   wiki_search.py serve  <dir> <port>   answer GET /search?q=...&k=5 -> [{ title, text }] until it is stopped
#   wiki_search.py query  <dir> <words>  one search, printed (to look at by hand)
# Everything it does is the same on every machine: the files are pinned, the index is built from them alone, and a search has no
# clock and no chance in it. Nothing here is part of the swarm.
import hashlib
import json
import os
import re
import sqlite3
import sys
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
WIKI = json.load(open(os.path.join(HERE, "..", "wiki.json"), encoding="utf-8"))

# the words a keyword search leaves out (Lucene's English stop words: the list the standard BM25 baselines use)
STOP = set(
    "a an and are as at be but by for if in into is it no not of on or such that the their then there these they this to was will with".split()
)


def say(text):
    print(text, flush=True)


def sha256_of(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for part in iter(lambda: f.read(1 << 20), b""):
            h.update(part)
    return h.hexdigest()


def file_of(d, name):
    return os.path.join(d, name + ".parquet")


def fetched(d, name):
    """is this file here, whole and the pinned one (said once it was checked, so it is not hashed again each run)"""
    spec, path = WIKI["files"][name], file_of(d, name)
    try:
        return os.path.getsize(path) == spec["bytes"] and open(path + ".sha256").read().strip() == spec["sha256"]
    except OSError:
        return False


def fetch(d):
    os.makedirs(d, exist_ok=True)
    for name, spec in WIKI["files"].items():
        if fetched(d, name):
            say(name + ": here already")
            continue
        url = "%s/%s/resolve/%s/%s" % (WIKI["host"], spec["repo"], spec["rev"], spec["path"])
        path, part = file_of(d, name), file_of(d, name) + ".part"
        have = os.path.getsize(part) if os.path.exists(part) else 0
        if have > spec["bytes"]:
            os.remove(part)
            have = 0
        if have < spec["bytes"]:
            req = urllib.request.Request(url, headers={"User-Agent": "the-swarm-evaluate", "Range": "bytes=%d-" % have})
            with urllib.request.urlopen(req, timeout=120) as r:
                # (a server that sends the whole file whatever was asked: begun again from nothing)
                mode = "ab" if r.status == 206 else "wb"
                done = have if r.status == 206 else 0
                said = -1
                with open(part, mode) as f:
                    for chunk in iter(lambda: r.read(1 << 20), b""):
                        f.write(chunk)
                        done += len(chunk)
                        pct = int(100 * done / spec["bytes"])
                        if pct // 5 != said:
                            said = pct // 5
                            say("%s: %d%% of %d MB" % (name, pct, spec["bytes"] // 1000000))
        got = sha256_of(part)
        if got != spec["sha256"]:
            os.remove(part)
            raise SystemExit("%s: what was fetched is not the pinned file (SHA-256 %s): taken out, run it again" % (name, got))
        os.replace(part, path)
        with open(path + ".sha256", "w") as f:
            f.write(spec["sha256"])
        say(name + ": fetched and checked")


def index_mark():
    return json.dumps({"corpus": WIKI["files"]["corpus"]["sha256"], "tokenize": WIKI["search"]["tokenize"], "index": WIKI["index"]}, sort_keys=True)


def indexed(d):
    try:
        return open(os.path.join(d, "wiki.sqlite.made")).read() == index_mark()
    except OSError:
        return False


def index(d):
    if indexed(d):
        say("index: here already")
        return
    import pyarrow.parquet as pq

    db, made = os.path.join(d, "wiki.sqlite"), os.path.join(d, "wiki.sqlite.made")
    for f in (db, made, db + "-journal", db + "-wal", db + "-shm"):
        if os.path.exists(f):
            os.remove(f)
    con = sqlite3.connect(db)
    con.execute("PRAGMA journal_mode=OFF")
    con.execute("PRAGMA synchronous=OFF")
    con.execute("CREATE VIRTUAL TABLE docs USING fts5(title, text, tokenize='%s')" % WIKI["search"]["tokenize"])
    table = pq.ParquetFile(file_of(d, "corpus"))
    total, done = table.metadata.num_rows, 0
    for batch in table.iter_batches(batch_size=50000, columns=["title", "text"]):
        rows = zip(batch.column(0).to_pylist(), batch.column(1).to_pylist())
        con.executemany("INSERT INTO docs(title, text) VALUES (?, ?)", ((t or "", x or "") for t, x in rows))
        done += batch.num_rows
        say("index: %d of %d paragraphs" % (done, total))
    con.commit()
    say("index: merging")
    con.execute("INSERT INTO docs(docs) VALUES ('optimize')")
    con.commit()
    con.close()
    with open(made, "w") as f:
        f.write(index_mark())
    say("index: built")


def sample_mark():
    return json.dumps({"questions": WIKI["files"]["questions"]["sha256"], "sample": WIKI["sample"]}, sort_keys=True)


def sampled(d):
    try:
        return json.load(open(os.path.join(d, "questions.json"), encoding="utf-8")).get("made") == sample_mark()
    except (OSError, ValueError):
        return False


def sample(d):
    if sampled(d):
        say("questions: here already")
        return
    import pyarrow.parquet as pq

    t = pq.read_table(file_of(d, "questions"), columns=["id", "question", "answer", "type", "level"]).to_pylist()
    seed = WIKI["sample"]["seed"]
    t.sort(key=lambda r: hashlib.sha256((seed + "\n" + r["id"]).encode("utf-8")).hexdigest())
    rows = t[: int(WIKI["sample"]["n"])]
    out = {"made": sample_mark(), "of": len(t), "questions": rows}
    tmp = os.path.join(d, "questions.json.tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    os.replace(tmp, os.path.join(d, "questions.json"))
    say("questions: %d drawn of %d" % (len(rows), len(t)))


def match_of(words):
    """a request's words as an FTS5 query: each word once, quoted, any of them (BM25 ranks by how many and how rare)"""
    seen, out = set(), []
    for w in re.findall(r"[^\W_]+", str(words).lower(), flags=re.UNICODE):
        if w in STOP or w in seen or len(w) > 40:
            continue
        seen.add(w)
        out.append('"' + w + '"')
    return " OR ".join(out[:32])


def search(con, words, k):
    m = match_of(words)
    if not m:
        return []
    k = max(1, min(int(k or WIKI["search"]["results"]), 20))
    chars = int(WIKI["search"]["chars"])
    # (ties broken by the paragraph's place in the corpus, so the order is the same on every machine)
    rows = con.execute("SELECT title, text FROM docs WHERE docs MATCH ? ORDER BY bm25(docs), rowid LIMIT ?", (m, k)).fetchall()
    # (chars 0: a passage whole)
    return [{"title": t, "text": x[:chars] if chars > 0 else x} for t, x in rows]


def serve(d, port):
    db = "file:" + urllib.parse.quote(os.path.join(d, "wiki.sqlite")) + "?mode=ro"

    class H(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def do_GET(self):
            u = urllib.parse.urlparse(self.path)
            q = urllib.parse.parse_qs(u.query)
            try:
                if u.path == "/search":
                    con = sqlite3.connect(db, uri=True)
                    try:
                        body = search(con, (q.get("q") or [""])[0], (q.get("k") or [0])[0])
                    finally:
                        con.close()
                elif u.path == "/ready":
                    body = {"ready": True}
                else:
                    self.send_error(404)
                    return
                raw = json.dumps(body, ensure_ascii=False).encode("utf-8")
                self.send_response(200)
                self.send_header("content-type", "application/json; charset=utf-8")
                self.send_header("content-length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)
            except Exception as e:  # a search that fails says so, and the server goes on
                raw = json.dumps({"error": str(e)}).encode("utf-8")
                self.send_response(500)
                self.send_header("content-type", "application/json")
                self.send_header("content-length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)

    ThreadingHTTPServer(("127.0.0.1", int(port)), H).serve_forever()


if __name__ == "__main__":
    cmd, d = (sys.argv[1:3] + ["", ""])[:2]
    if cmd == "fetch":
        fetch(d)
    elif cmd == "index":
        index(d)
    elif cmd == "sample":
        sample(d)
    elif cmd == "ready":
        ok = all(fetched(d, n) for n in WIKI["files"]) and indexed(d) and sampled(d)
        sys.exit(0 if ok else 1)
    elif cmd == "serve":
        serve(d, sys.argv[3])
    elif cmd == "query":
        con = sqlite3.connect(os.path.join(d, "wiki.sqlite"))
        for r in search(con, " ".join(sys.argv[3:]), 5):
            say(r["title"] + " | " + r["text"][:160])
    else:
        raise SystemExit("wiki_search.py fetch|index|sample|ready|serve|query <dir> ...")
