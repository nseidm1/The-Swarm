#!/usr/bin/env python3
"""snapshot.py - THE DASHBOARD FOR A SITE THAT ONLY SERVES FILES, with everything such a site needs beside it.

    python3 ui/snapshot.py <folder>              writes the folder (see below), from what this repository has COMMITTED
    python3 ui/snapshot.py <folder> --root R     of another checkout
    python3 ui/snapshot.py <folder> --worktree   from the files as they are here, committed or not (to try a change)

The dashboard (ui/swarm_ui.py) is a page served by a program on a person's own machine: it reads the repository's
files, and its buttons start and stop things there. A site that serves files has no such program. What is written here
makes the same page work on such a site, and become the real thing when the program is started:

  index.html      the dashboard as it stands now, whole. It looks and works as the dashboard does. What it would have
                  read from the program while open (its figures, its tables, its folded parts) is carried inside it.
                  What RUNS or CHANGES something, or reads this machine's own state, opens a box, "Start The Swarm on
                  this machine", with one command; the page then looks for the program on the person's machine, and when
                  it is there the page carries on with it: every read and every button goes to the program from then on.
  fonts/          the page's faces
  theswarm.sh     the one command's script, and
  theswarm.mjs    the launcher it hands over to (bin/): fetch The Swarm from the site, check every file, start it
  manifest.json   every file of The Swarm with its SHA-256: the launcher fetches by this list and refuses what does not
                  match it
  app/            those files: WHAT THE DASHBOARD NEEDS TO RUN, as it is committed (the repository's head): the program,
                  training with its published proofs, and the published SwOAs in specs/. Not the documentation, the
                  checks or the repository's own housekeeping (see runs() below): those are for a clone. The page a
                  person sees before starting it is the page a clone would show them: nothing of this machine's own runs.

HOW THE PAGE IS TAKEN. The repository's head is laid out in a folder of its own (as a clone would be); ITS dashboard is
started there on a port of its own, on this machine only, with nothing looked up on the network; the whole page and every
address the page's script reads are asked of it once; it is stopped and the folder is taken away. The page's script is
left exactly as it is: a few lines put before it stand where the program would. Because the page is that clone's, it does
not change under the person when their own copy starts: what they saw is what theirs shows.

WHAT IS LEFT OUT. A part of the page that names a place under the person's own folder (what is installed on this machine,
and where: the Uninstall Helper, the recommendations) is about this machine and not about the swarm: it is not carried,
and a folder that would still carry such a path is not written (it is checked).
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

# what the page's script reads with no question after the address
PLAIN = ["/api/build", "/api/busy", "/api/eval", "/api/live", "/now/busy", "/now/codes", "/now/ready", "/fragment/app",
         "/fragment/body", "/fragment/cfgmeta", "/fragment/chips", "/fragment/converse", "/fragment/eval", "/fragment/memory",
         "/fragment/picks", "/fragment/plan", "/fragment/recs", "/fragment/recslot", "/fragment/score", "/fragment/spec",
         "/fragment/steer", "/fragment/tidy", "/fragment/tools", "/fragment/trainq", "/fragment/whole"]
# and with one: the few values each can take
ASKED = {"/fragment/evtable?view=": ["table", "paper", "chart"], "/fragment/list?split=": ["held", "train"],
         "/fragment/trainq?split=": ["held", "train"]}
# where the program listens on a person's machine: the page looks at these and no others (bin/theswarm.mjs)
PORTS = [8787, 8788, 8789]


def taken(root):
    """Start the dashboard on a port of its own, ask it for the page and what the page reads, stop it.
    -> (the whole page, {address: [content type, body]})"""
    os.environ["SWARM_NO_LOOKUP"] = "1"  # (nothing is asked of the network for this)
    # (the dashboard that draws the page is the laid-out repository's own, not the one this file sits beside)
    sys.path.insert(0, str(Path(root) / "ui"))
    for name in ("swarm_ui", "data", "cleanup", "questions", "sample", "upstream", "publish"):
        sys.modules.pop(name, None)
    import swarm_ui

    swarm_ui.ARGS = argparse.Namespace(port=0, card_starts=False, root=str(root), site="")
    swarm_ui.CARD_STARTS = False
    swarm_ui.ENGINES_SEEN = True
    swarm_ui.ENGINE_LOOKUP = False
    srv = ThreadingHTTPServer(("127.0.0.1", 0), swarm_ui.Handler)
    base = "http://127.0.0.1:%d" % srv.server_address[1]
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()

    def get(path):
        try:
            with urllib.request.urlopen(base + path, timeout=120) as r:
                return r.headers.get("content-type", "text/html; charset=utf-8"), r.read().decode("utf-8")
        except Exception:  # an address that does not answer is left out: the page then asks the person's own program
            return None

    try:
        page = get("/page")
        if not page:
            raise SystemExit("the dashboard did not give its page: nothing was written")
        kept = {}
        asks = list(PLAIN) + [k + v for k, vs in ASKED.items() for v in vs]
        # (a face the page shows is asked for by its key, which the page carries)
        asks += ["/fragment/faces?k=" + k for k in sorted(set(re.findall(r'data-k="([^"]*)"', page[1])))]
        for path in asks:
            got = get(path)
            if got is not None:
                kept[path] = [got[0], got[1]]
        return page[1], kept
    finally:
        srv.shutdown()
        srv.server_close()


SHIM = r"""
// THE PAGE'S SCRIPT BELOW IS THE DASHBOARD'S OWN, UNCHANGED. These lines stand where its program would. Until The Swarm
// is running on this machine, what the script READS is answered from what the page carries, and what it would RUN or
// CHANGE opens the box that starts it. Once it is running (the page looks for it after the command was copied here, as
// the site's command says), everything goes to it, and this page is the dashboard.
(()=>{
  const KEPT=__KEPT__, PORTS=__PORTS__;
  const WHY='The Swarm is not running on this machine yet.';
  const real=window.fetch.bind(window);
  const RAN='theswarm.ran', PORT='theswarm.port';
  const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}};
  let base=null, looking=0, asking=false, wanted=null, lastClick=0, lastEl=null;
  const $=(s)=>document.querySelector(s);
  const key=(input)=>{let p='';try{const u=new URL(typeof input==='string'?input:input.url,location.href);p=u.pathname+u.search;}catch(e){p=String(input);}
    // (the page asks from the site's root; it may live in a folder of the site: only the address after the folder counts)
    const at=p.search(/\/(api|now|fragment|run|serve|eval|whole|converse|config|steer|spec|engine|questions|uninstall)(\/|\?|$)/);return at>=0?p.slice(at):p;};
  // THE STATE LINE, AS THE CREW'S START CARD HAS IT. Nothing is shown and the machine is not looked at until the command has
  // been copied here. Then: waiting for the command (three dots, and a way to stop looking), running and the page coming
  // over to it, this page as the dashboard; and for someone who has run it before, "not running right now".
  let mode='idle', since=0, may='';
  const WORDS={joining:['Running on this machine','Bringing this page over to it…'],active:['Running on this machine','This page is now your dashboard.'],
    rest:['Not running right now','Run the command to start The Swarm on this machine.'],
    barred:['Your browser is keeping this page from this machine','Allow "Local network access" for this site (the icon at the left of the address bar, then Site settings), and reload the page.']};
  const paint=()=>{const d=$('#start-swarm');if(!d)return;const s=d.querySelector('.state');s.hidden=mode==='idle';s.dataset.state=mode;if(mode==='idle')return;
    const w=mode==='waiting'?['Waiting for the command',
      Date.now()-since>90000?'Nothing seen yet. If Terminal says The Swarm is running, this browser is not letting the page reach this machine: allow "Local network access" for this site, or open the address Terminal shows.'
      :may==='prompt'?'Paste it into Terminal and press Return. If your browser asks to let this page reach apps on this device, allow it: that is how the page finds The Swarm. This page carries on by itself.'
      :'Paste it into Terminal and press Return. This page carries on by itself.']:WORDS[mode];
    const mark=mode==='waiting'?'<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>':mode==='joining'?'<span class="spin" aria-hidden="true"></span>':'<span class="dot" aria-hidden="true"></span>';
    s.innerHTML=mark+'<div class="t"><b></b><span></span></div>'+(mode==='waiting'?'<button type="button" class="stop" data-start-stop>Stop looking</button>':'');
    s.querySelector('b').textContent=w[0];s.querySelector('.t span').textContent=w[1];};
  const box=()=>{const d=$('#start-swarm');if(!d)return;if(!d.open)d.showModal();if(mode==='idle'&&store(RAN)==='1')mode='rest';paint();tick();};
  // ONE PORT: is The Swarm answering there?
  // THE BROWSER'S OWN LEAVE. A browser may ask the person before a site's page reaches a program on their machine (Chrome:
  // "Local network access"; found on the live site 2026-11-30, where the page never found The Swarm running beside it).
  // While it is asking, the page waits for the answer and says what the question is for: a look that gives up after a
  // second would be refused before the person could answer. Where it was refused, the box says how to allow it.
  // (a page that is itself on this machine needs no leave, whatever the browser answers about it)
  const HERE=/^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname);
  const leave=async()=>{if(HERE)return '';try{return (await navigator.permissions.query({name:'local-network-access'})).state;}catch(e){return '';}};
  const ask=async(port,patient)=>{try{const o=!patient&&typeof AbortSignal!=='undefined'&&AbortSignal.timeout?{signal:AbortSignal.timeout(1200)}:{};
      const j=await (await real('http://127.0.0.1:'+port+'/api/hello',{cache:'no-store',...o})).json();return j&&j.app==='theswarm'?port:0;}catch(e){return 0;}};
  const look=async(patient)=>{const last=Number(store(PORT))||0;const tries=[...new Set([last,...PORTS].filter(Boolean))];
    return (await Promise.all(tries.map((p)=>ask(p,patient)))).find(Boolean)||0;};
  // IT IS RUNNING: from here every read and every button goes to it. The dashboard as it is on this machine is drawn in
  // place of what the page carried, and what the person pressed to get here is pressed for them.
  const live=async(port)=>{clearTimeout(looking);looking=0;mode='joining';paint();base='http://127.0.0.1:'+port;store(PORT,String(port));
    try{const r=await real(base+'/fragment/app',{cache:'no-store'});if(r.ok){const top=$('#top');if(top)top.innerHTML=await r.text();}}catch(e){}
    mode='active';paint();
    const d=$('#start-swarm');if(d&&d.open)setTimeout(()=>d.close(),700);
    const again=wanted;wanted=null;
    if(again&&again.id){setTimeout(()=>{const b=document.getElementById(again.id);if(b&&!b.disabled)b.click();},900);}
    window.dispatchEvent(new CustomEvent('swarm:running'));};
  const gone=()=>{if(!base)return;base=null;mode='rest';paint();tick();
    window.dispatchEvent(new CustomEvent('swarm:stopped'));};
  // (a first visit never looks at the machine: only once the command has been copied in this browser)
  async function tick(){clearTimeout(looking);looking=0;if(base||mode==='idle'||mode==='joining'||asking)return;
    may=await leave();
    if(may==='denied'){mode='barred';paint();looking=setTimeout(tick,4000);return;}
    if(mode==='barred')mode='waiting';
    if(may==='prompt')paint();
    asking=true;const p=await look(may==='prompt');asking=false; // (while the browser is asking the person, the answer is waited for)
    if(base||mode==='idle')return;
    if(p)return live(p);
    if(mode==='waiting'&&Date.now()-since>15*60000)mode='rest';
    paint();looking=setTimeout(tick,mode==='waiting'?1200:2500);}
  window.theSwarm={start:box,running:()=>!!base};
  window.fetch=(input,opts)=>{
    const k=key(input), method=((opts&&opts.method)||'GET').toUpperCase();
    if(base)return real(base+k,opts).catch((e)=>{gone();if(method==='GET'&&KEPT[k])return new Response(KEPT[k][1],{status:200,headers:{'content-type':KEPT[k][0]}});throw e;});
    const pressed=Date.now()-lastClick<1500;
    if(method!=='GET'){wanted=lastEl;box();return Promise.resolve(new Response(JSON.stringify({ok:false,error:WHY,why:WHY}),{status:503,headers:{'content-type':'application/json'}}));}
    const had=KEPT[k];
    if(had)return Promise.resolve(new Response(had[1],{status:200,headers:{'content-type':had[0]}}));
    // (something this machine alone can say: asked for by a press, it opens the box; asked for by the page itself, quietly nothing)
    if(pressed){wanted=lastEl;box();}
    if(k.startsWith('/api/'))return Promise.resolve(new Response(JSON.stringify({ok:false,error:WHY}),{status:503,headers:{'content-type':'application/json'}}));
    return Promise.resolve(new Response('<p class="start-needs">'+WHY+' <button type="button" class="btn" data-start-swarm>Start The Swarm</button></p>',{status:200,headers:{'content-type':'text/html; charset=utf-8'}}));
  };
  document.addEventListener('click',(ev)=>{lastClick=Date.now();lastEl=ev.target.closest('button,[role=button],a,select,input')||ev.target;},true);
  document.addEventListener('click',(ev)=>{
    if(ev.target.closest('[data-start-swarm]')){ev.preventDefault();box();}
    if(ev.target.closest('[data-start-stop]')){mode='idle';clearTimeout(looking);looking=0;paint();}
    if(ev.target.closest('[data-start-close]')){const d=$('#start-swarm');if(d)d.close();}
    const y=ev.target.closest('[data-start-copy]');
    if(y){const text=$('#start-swarm code').textContent;store(RAN,'1');if(!base){mode='waiting';since=Date.now();paint();}tick();
      const done=()=>{y.textContent='Copied';setTimeout(()=>{y.textContent='Copy';},1500);};
      if(navigator.clipboard)navigator.clipboard.writeText(text).then(done,()=>{y.textContent='Select it and copy';});else y.textContent='Select it and copy';}
  });
  document.addEventListener('DOMContentLoaded',()=>{
    // the command names this very address: wherever the site is, that is where The Swarm is fetched from
    const site=new URL('.',location.href).href;
    const c=$('#start-swarm code');if(c)c.textContent='curl -fsSL '+site+'theswarm.sh | sh -s '+site;
    document.querySelectorAll('#start-swarm a[data-file]').forEach((a)=>{a.href=site+a.dataset.file;});
    if(store(RAN)==='1'){mode='rest';tick();}
  });
})();
"""

STYLE = """
#start-swarm{width:min(760px,94vw);border:1px solid color-mix(in srgb,var(--teal) 55%,transparent);border-radius:26px;background:linear-gradient(160deg,var(--panel),#0a1916);
  color:var(--fog);padding:34px 36px;box-shadow:var(--shadow);font:16px/1.55 var(--body, system-ui, sans-serif)}
#start-swarm::backdrop{background:rgba(2,4,8,.72)}
#start-swarm h2{margin:0 0 6px;font:400 38px/1.1 var(--display, Georgia, serif);text-transform:none;letter-spacing:0;color:var(--fog)}
#start-swarm p{margin:8px 0;color:var(--mist)}
#start-swarm h3{margin:22px 0 10px;font:600 17px/1.3 var(--body, system-ui, sans-serif);text-transform:none;letter-spacing:0;color:var(--fog)}
#start-swarm .cmd{display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:18px;border:1px solid var(--line);background:var(--ink)}
#start-swarm code{flex:1;font:600 14px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--fog);white-space:pre-wrap;word-break:break-all}
#start-swarm .cmd button{flex:none;font:600 16px/1 var(--body, system-ui, sans-serif);border:0;border-radius:999px;background:var(--teal);color:var(--onfill);padding:13px 22px;cursor:pointer}
#start-swarm .state{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;margin:14px 0 4px;padding:16px 18px;border-radius:18px;border:1px solid var(--line);background:rgba(5,7,12,.5)}
#start-swarm .state[hidden]{display:none}
#start-swarm .state[data-state=waiting],#start-swarm .state[data-state=barred]{border-color:rgba(232,185,112,.45)}
#start-swarm .state[data-state=active],#start-swarm .state[data-state=joining]{border-color:rgba(52,211,153,.55);background:rgba(52,211,153,.1)}
#start-swarm .state .t{flex:1 1 260px;min-width:0}
#start-swarm .state b{display:block;color:var(--fog);font-weight:600}
#start-swarm .state .t span{color:var(--mist);font-size:14px;overflow-wrap:anywhere}
#start-swarm .state .dot{flex:none;width:12px;height:12px;border-radius:50%;background:var(--dim)}
#start-swarm .state[data-state=active] .dot{background:var(--teal);box-shadow:0 0 16px rgba(52,211,153,.8)}
#start-swarm .state .dots{display:inline-flex;gap:5px;align-items:center;flex:none}
#start-swarm .state .dots i{width:7px;height:7px;border-radius:50%;background:var(--teal);animation:start-bounce 1s ease-in-out infinite}
#start-swarm .state .dots i:nth-child(2){animation-delay:.15s}
#start-swarm .state .dots i:nth-child(3){animation-delay:.3s}
#start-swarm .state .spin{flex:none;width:18px;height:18px;border-radius:50%;border:2px solid var(--line);border-top-color:var(--teal);animation:start-spin .8s linear infinite}
#start-swarm .state .stop{flex:none;font:600 15px/1 var(--body, system-ui, sans-serif);border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--fog);padding:11px 18px;cursor:pointer}
@keyframes start-bounce{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-4px);opacity:1}}
@keyframes start-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){#start-swarm .state .dots i,#start-swarm .state .spin{animation:none}}
#start-swarm ul{margin:14px 0 6px;padding-left:20px;color:var(--mist)}
#start-swarm li{margin:8px 0}
#start-swarm a{color:var(--fog)}
#start-swarm .small{font-size:14px}
#start-swarm .row{display:flex;justify-content:flex-end;margin-top:14px}
#start-swarm .row button{font:600 15px/1 var(--body, system-ui, sans-serif);border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--mist);padding:10px 18px;cursor:pointer}
.start-needs{color:var(--mist)}
"""

BOX = (
    '<dialog id="start-swarm"><h2>Start The Swarm on this machine</h2>'
    "<p>One command, and this page becomes your dashboard: it serves the swarm, trains it and measures it on your own machine, "
    "with your own models. Nothing is hosted by us.</p>"
    "<h3>Paste this one command into Terminal</h3>"
    '<div class="cmd"><code>curl -fsSL theswarm.sh | sh</code><button type="button" data-start-copy>Copy</button></div>'
    '<div class="state" role="status" aria-live="polite" hidden></div>'
    "<ul>"
    "<li><b>For a Mac with Apple silicon.</b> It does not run on Windows or on Linux. The Swarm was proven on a Mac with 64 GB "
    "of memory: that holds the swarm and the 30B model it was trained against, and not much more. Serving the trained swarm "
    "takes about 3 GB and fits any such Mac; with less than 64 GB, train against a smaller model.</li>"
    "<li>Paste it into Terminal. Nothing has to be installed first, and it never asks for a password. Where this Mac has no "
    "Node.js or no Python 3, it fetches their own builds into ~/.theswarm, for this only. No Homebrew, and nothing else on "
    "the machine is changed.</li>"
    "<li>It fetches The Swarm from this address, checks every file against the site's own list, and starts it on 127.0.0.1, "
    "where only this machine can reach it. Then this page carries on as your dashboard: no new page opens.</li>"
    "<li>It runs until you stop it in Terminal with Ctrl+C: a training run can take hours. The models are fetched later, when "
    "you choose them, and the Uninstall Helper takes everything away again.</li>"
    "</ul>"
    '<p class="small">Read it first if you like, it is two short files: <a data-file="theswarm.sh" href="theswarm.sh">theswarm.sh</a> and '
    '<a data-file="theswarm.mjs" href="theswarm.mjs">theswarm.mjs</a>.</p>'
    '<div class="row"><button type="button" data-start-close>Close</button></div></dialog>'
)


def page_of(page, kept):
    """The whole page for a site: its faces found beside it, the box put in, and the lines that stand where the program
    would put before the page's own script."""
    out = page.replace("'/fonts/", "'fonts/").replace('"/fonts/', '"fonts/')
    out, n = re.subn(r"</head>", lambda m: "<style>" + STYLE + "</style></head>", out, count=1)
    if n != 1:
        raise SystemExit("the page has no head: nothing was written")
    at = out.find("<script")
    if at < 0:
        raise SystemExit("the page has no script: nothing was written")
    # (a "</" inside what is carried would end the script early: it is written so that it cannot)
    carried = json.dumps(kept, ensure_ascii=False).replace("</", "<\\/")
    shim = "<script>" + SHIM.replace("__PORTS__", json.dumps(PORTS)).replace("__KEPT__", carried) + "</script>"
    return out[:at] + BOX + shim + out[at:]


def private_in(text):
    """What of this machine a site must not be given: a path under a person's own folder. -> the first found, or ''"""
    for needle in (str(Path.home()), "/Users/", "/home/"):
        at = text.find(needle)
        if at >= 0:
            return text[max(0, at - 40):at + 80].replace("\n", " ")
    return ""


def laid_out(root, worktree=False):
    """The repository in a folder of its own, as a clone of it would be: its head (what is committed), or with `worktree`
    the files as they are here (what git knows of or would, not what it ignores). -> the folder (the caller takes it away)"""
    def git(*args, **kw):
        return subprocess.run(["git", "-C", str(root)] + list(args), capture_output=True, timeout=300, **kw)

    out = Path(tempfile.mkdtemp(prefix="the-swarm-head-"))
    if worktree:
        names = set()
        for args in (["ls-files"], ["ls-files", "-o", "--exclude-standard"]):
            r = git(*args)
            if r.returncode:
                raise SystemExit("this is not a checkout of The Swarm that git can list: nothing was written")
            names |= set(n for n in r.stdout.decode("utf-8").splitlines() if n)
        for name in sorted(names):
            f = Path(root) / name
            if f.is_file() and "__pycache__" not in name:
                (out / name).parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(f, out / name)
        # (the lineup this machine chose goes as the repository has it, not as this machine set it)
        head = git("show", "HEAD:src/config.json")
        if head.returncode == 0:
            (out / "src" / "config.json").write_bytes(head.stdout)
    else:
        a = git("archive", "--format=tar", "HEAD")
        if a.returncode:
            raise SystemExit("this is not a checkout of The Swarm with a commit to take (%s): nothing was written" % a.stderr.decode("utf-8", "replace").strip()[:200])
        x = subprocess.run(["tar", "-x", "-C", str(out)], input=a.stdout, capture_output=True, timeout=300)
        if x.returncode:
            raise SystemExit("the repository's head could not be laid out: nothing was written")
    for need in ("bin/theswarm.mjs", "bin/theswarm.sh", "ui/swarm_ui.py"):
        if not (out / need).is_file():
            shutil.rmtree(out, ignore_errors=True)
            raise SystemExit("what is committed here has no %s yet, so it could not be started from a site: commit it first, "
                             "or use --worktree to write from the files as they are. Nothing was written." % need)
    if "--site" not in (out / "ui" / "swarm_ui.py").read_text(encoding="utf-8"):
        shutil.rmtree(out, ignore_errors=True)
        raise SystemExit("the dashboard that is committed here does not know the site it is started from yet: commit it first, "
                         "or use --worktree. Nothing was written.")
    return out


def served_as(name):
    """The name a file goes by on the site. A site will not serve a file whose name (or folder's) starts with a dot, nor
    one called package.json; and the gateway this was first published through (eth.limo) answers 502 for package.json.txt
    as well, so the word is kept out of the name altogether. Those go under another name, and the list says which name
    is which."""
    parts = ["dot-" + p[1:] if p.startswith(".") else p for p in name.split("/")]
    # (and the same gateway answers 404 for anything in a folder called bin, though the pin holds it: found on the live
    # site, where the one command stopped at app/bin/published.mjs. A folder of that name goes as "programs".)
    parts = ["programs" if p == "bin" and i < len(parts) - 1 else p for i, p in enumerate(parts)]
    last = {"package.json": "pkg-json.txt", "package-lock.json": "pkg-lock-json.txt"}.get(parts[-1])
    if last:
        parts[-1] = last
    return "app/" + "/".join(parts)


# WHAT A SITE CARRIES IS WHAT THE DASHBOARD NEEDS TO RUN, not the repository. The documentation and its pictures (more than
# half of the repository's size), the checks, the tools for working on the repository and its own housekeeping files are
# for someone who has cloned it: nothing that runs reads them. Left in: the program (src, bin, ui, python), training with
# its published proofs, the published SwOAs (specs), package.json, and the README, LICENSE and NOTICE.
NOT_TO_RUN_UNDER = ("docs/", "tests/", "tools/", "assets/")
NOT_TO_RUN = {"ui/check.py", "ui/snapshot.py", "python/test_the_swarm.py", "CHANGELOG.md", "CONTRIBUTING.md", "SECURITY.md"}


def runs(name):
    """Is this file of the repository part of what runs? (a name that starts with a dot, at the top, never is)"""
    return not (name.startswith(".") or name.startswith(NOT_TO_RUN_UNDER) or name in NOT_TO_RUN)


def app_files(laid):
    """The files of the laid-out repository that the dashboard needs to run. -> [(its path in the repository, its bytes)], in order"""
    out = []
    for f in sorted(p for p in Path(laid).rglob("*") if p.is_file()):
        name = f.relative_to(laid).as_posix()
        if "__pycache__" in name or not runs(name):
            continue
        out.append((name, f.read_bytes()))
    return out


def version_of(listed, page):
    """The version of what a site is given: the files The Swarm runs from AND the page. The page is made here, not in
    that list, so a change to it alone (the Start box, what the page carries) used to leave the version as it was, and
    whoever publishes the site was told nothing had changed. The moments written into the page (when a spec was
    written out) are left out of it, so that the same repository gives the same version each time."""
    still = re.sub(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)?", "", page)
    said = "\n".join(f["path"] + ":" + f["sha256"] for f in listed) + "\npage:" + hashlib.sha256(still.encode("utf-8")).hexdigest()
    return hashlib.sha256(said.encode("utf-8")).hexdigest()[:12]


def write(folder, root=None, worktree=False):
    root = Path(root or HERE.parent).resolve()
    laid = laid_out(root, worktree)
    try:
        files = app_files(laid)  # (before its dashboard runs there and writes its own working files)
        page, kept = taken(laid)
    finally:
        shutil.rmtree(laid, ignore_errors=True)
    home = str(Path.home())
    mine = lambda t: home in t or home.replace("/", "\\/") in t or str(laid) in t  # noqa: E731
    left = sorted(k for k, v in kept.items() if mine(v[1]))
    kept = {k: v for k, v in kept.items() if k not in left}
    text = page_of(page, kept)
    found = private_in(text)
    if found:
        raise SystemExit("the page would carry a path of this machine (%s): nothing was written" % found)
    for name, raw in files:
        if home.encode("utf-8") in raw:
            raise SystemExit("%s carries a path of this machine: nothing was written" % name)

    folder = Path(folder)
    if folder.exists():
        shutil.rmtree(folder)
    (folder / "fonts").mkdir(parents=True)
    faces = sorted(set(re.findall(r"fonts/([a-z-]+\.woff2)", text)))
    by_name = dict(files)
    for name in faces:
        (folder / "fonts" / name).write_bytes(by_name["ui/fonts/" + name])
    (folder / "index.html").write_text(text, encoding="utf-8")
    # the launcher, beside the page (the command fetches these two by name)
    for name in ("theswarm.sh", "theswarm.mjs"):
        (folder / name).write_bytes(by_name["bin/" + name])
    # THE SWARM ITSELF, and the list the launcher fetches by
    listed = []
    for name, raw in files:
        where = served_as(name)
        dest = folder / where
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(raw)
        listed.append({"path": name, "from": where, "bytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest()})
    version = version_of(listed, text)
    (folder / "manifest.json").write_text(json.dumps({"app": "theswarm", "version": version, "files": listed}, indent=1), encoding="utf-8")
    return {"folder": str(folder), "page": len(text.encode("utf-8")), "kept": len(kept), "left": left, "faces": faces,
            "files": len(listed), "bytes": sum(f["bytes"] for f in listed), "version": version,
            "specs": sorted(n for n, _ in files if n.startswith("specs/") and n.endswith(".swoa.json")), "worktree": worktree}


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Write the dashboard, and The Swarm beside it, for a site that only serves files.")
    ap.add_argument("folder")
    ap.add_argument("--root", default=None, help="the repository to write from (default: this one)")
    ap.add_argument("--worktree", action="store_true", help="write from the files as they are here, committed or not (default: what is committed)")
    a = ap.parse_args()
    got = write(a.folder, a.root, a.worktree)
    print("wrote %s: the page (%d kB, %d of its reads carried), The Swarm %s (%d files, %d kB, version %s, %d published SwOA) and its launcher"
          % (got["folder"], got["page"] // 1000, got["kept"], "as its files are here" if got["worktree"] else "as it is committed",
             got["files"], got["bytes"] // 1000, got["version"], len(got["specs"])))
    if got["left"]:
        print("left out of the page, being about this machine (they name places under your own folder): " + ", ".join(got["left"]))
