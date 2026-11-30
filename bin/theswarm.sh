#!/bin/sh
# theswarm.sh - STARTS THE SWARM ON YOUR OWN MACHINE, from a site that carries it:
#   curl -fsSL https://<the site>/theswarm.sh | sh -s https://<the site>/
#   sh ~/.theswarm/app/bin/theswarm.sh            (any time after that)
# For a Mac with Apple silicon only (see below). It makes sure there is a Node.js and a Python 3 to run it with, and then hands over to theswarm.mjs, which fetches The
# Swarm from the site, checks every file against the site's own list, and starts it on 127.0.0.1, where only this machine
# can reach it. It never asks for a password and installs nothing: where Node.js or Python 3 is missing it says how to
# get it, and stops, having changed nothing.
set -eu
say() { printf 'The Swarm: %s\n' "$1"; }
die() {
  printf 'The Swarm: %s\n' "$1" >&2
  exit 1
}

SITE="${1:-}"
HOME_DIR="${SWARM_HOME:-$HOME/.theswarm}"
APP="$HOME_DIR/app"

# THE SWARM RUNS ON A MAC WITH APPLE SILICON, and was proven on one with 64 GB of memory (an M2 Ultra). Serving the swarm
# takes about 3 GB; training it against a larger model takes that model's memory too (about 20 GB for the one it was proven
# against). Nothing else is supported, and it is said here rather than found out half way.
[ "$(uname -s)" = "Darwin" ] || die "The Swarm runs on a Mac with Apple silicon. This machine is $(uname -s): it is not supported, and nothing was changed."
[ "$(uname -m)" = "arm64" ] || die "The Swarm runs on a Mac with Apple silicon. This Mac has an Intel processor: it is not supported, and nothing was changed."
MEM_GB=$(( $(sysctl -n hw.memsize 2> /dev/null || echo 0) / 1073741824 ))
if [ "$MEM_GB" -gt 0 ] && [ "$MEM_GB" -lt 16 ]; then
  die "The Swarm needs a Mac with at least 16 GB of memory to serve the swarm and train it (it was proven on one with 64 GB). This one has ${MEM_GB} GB: nothing was changed."
fi
[ "$MEM_GB" -ge 32 ] || [ "$MEM_GB" -eq 0 ] || say "this Mac has ${MEM_GB} GB of memory: serving the swarm fits; training it against a 30B model, as it was proven, needs about 32 GB."

command -v node > /dev/null 2>&1 || die "this needs Node.js 20 or later, and there is none on this machine. Get it at https://nodejs.org, then run the command again."
command -v "${SWARM_PYTHON:-python3}" > /dev/null 2>&1 || die "this needs Python 3, and there is none on this machine. On a Mac, run: xcode-select --install   and then the command again."

mkdir -p "$APP/bin"
if [ -n "$SITE" ]; then
  case "$SITE" in */) ;; *) SITE="$SITE/" ;; esac
  # the launcher itself comes from the site too (it is two short files: read them first if you like)
  curl -fsSL "${SITE}theswarm.mjs" -o "$APP/bin/theswarm.mjs.part" || die "the site could not be reached: $SITE"
  mv "$APP/bin/theswarm.mjs.part" "$APP/bin/theswarm.mjs"
elif [ ! -f "$APP/bin/theswarm.mjs" ]; then
  die "say where The Swarm comes from: sh theswarm.sh https://<the site>/"
fi
if [ -n "$SITE" ]; then
  exec node "$APP/bin/theswarm.mjs" "$SITE"
fi
exec node "$APP/bin/theswarm.mjs"
