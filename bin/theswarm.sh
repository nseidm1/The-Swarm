#!/bin/sh
# theswarm.sh - STARTS THE SWARM ON YOUR OWN MACHINE, from a site that carries it:
#   curl -fsSL https://<the site>/theswarm.sh | sh -s https://<the site>/
#   sh ~/.theswarm/app/bin/theswarm.sh            (any time after that)
# FOR A MAC WITH APPLE SILICON (see below). Nothing has to be installed first, and it never asks for a password:
#   - where this machine has no Node.js 20 or later, Node's own build is fetched into ~/.theswarm/node, for this only
#   - where it has no Python 3.9 or later, a Python build is fetched into ~/.theswarm/python, for this only
#   each checked against its publisher's checksum, and nothing else on the machine is changed. No Homebrew.
# It then hands over to theswarm.mjs, which fetches The Swarm from the site, checks every file against the site's own
# list, and starts it on 127.0.0.1, where only this machine can reach it.
# Wrapped in one function that is called on the last line, so that a download cut short can never run half of it.
main() {
  set -eu
  say() { printf 'The Swarm: %s\n' "$1"; }
  die() {
    printf 'The Swarm: %s\n' "$1" >&2
    exit 1
  }

  SITE="${1:-}"
  HOME_DIR="${SWARM_HOME:-$HOME/.theswarm}"
  APP="$HOME_DIR/app"
  NODE_DIR="$HOME_DIR/node"
  PY_DIR="$HOME_DIR/python"

  # THE SWARM RUNS ON A MAC WITH APPLE SILICON. It was proven on one with 64 GB of memory, which holds the swarm and the
  # 30B model it was trained against, and not much more. Serving the trained swarm takes about 3 GB and fits any such
  # Mac. Nothing else is supported, and it is said here rather than found out half way.
  [ "$(uname -s)" = "Darwin" ] || die "The Swarm runs on a Mac with Apple silicon. This machine is $(uname -s): it is not supported, and nothing was changed."
  [ "$(sysctl -n hw.optional.arm64 2> /dev/null || echo 0)" = "1" ] || die "The Swarm runs on a Mac with Apple silicon. This Mac has an Intel processor: it is not supported, and nothing was changed."
  MEM_GB=$(($(sysctl -n hw.memsize 2> /dev/null || echo 0) / 1073741824))
  if [ "$MEM_GB" -gt 0 ] && [ "$MEM_GB" -lt 8 ]; then
    die "The Swarm needs a Mac with at least 8 GB of memory to serve the swarm. This one has ${MEM_GB} GB: nothing was changed."
  fi
  if [ "$MEM_GB" -gt 0 ] && [ "$MEM_GB" -lt 64 ]; then
    say "this Mac has ${MEM_GB} GB of memory. Serving the trained swarm fits (about 3 GB). Training it as it was proven, against a 30B model, took a Mac with 64 GB and not much less will do: here, train against a smaller model, or serve the published swarm as it is."
  fi

  if [ -n "$SITE" ]; then
    host="${SITE#*://}"
    host="${host%%/*}"
    host="${host%%:*}"
    case "$SITE" in
      https://*) ;;
      http://*) case "$host" in localhost | 127.0.0.1) ;; *) die "The Swarm is only fetched over https (or from this machine): $SITE" ;; esac ;;
      *) die "The Swarm is only fetched over https (or from this machine): $SITE" ;;
    esac
    case "$SITE" in */) ;; *) SITE="$SITE/" ;; esac
  fi
  command -v curl > /dev/null 2>&1 || die "this needs curl, which was not found on this machine."
  mkdir -p "$APP/bin"
  sum_of() { shasum -a 256 "$1" | cut -d' ' -f1; }

  # ---- NODE.JS: one already here that is new enough and built for this processor, else Node's own build, fetched
  node_fits() { "$1" -e 'var v=process.versions.node.split(".").map(Number);process.exit(v[0]>=20&&process.arch==="arm64"?0:1)' > /dev/null 2>&1; }
  install_node() {
    dist="${SWARM_NODE_DIST:-https://nodejs.org/dist/latest-v22.x}"
    tmp="$HOME_DIR/tmp"
    rm -rf "$tmp"
    mkdir -p "$tmp/node"
    say "no Node.js 20 or later on this machine, so fetching Node's own build from $dist (about 45 MB). Nothing outside $HOME_DIR is changed."
    curl -fsSL "$dist/SHASUMS256.txt" -o "$tmp/sums" || die "could not reach $dist."
    line="$(grep -E ' node-v[0-9.]+-darwin-arm64\.tar\.gz$' "$tmp/sums" | head -n 1)"
    [ -n "$line" ] || die "Node's list has no build for this Mac."
    want="${line%% *}"
    name="${line##* }"
    curl -fSL --progress-bar "$dist/$name" -o "$tmp/$name" || die "the Node.js download failed."
    [ "$(sum_of "$tmp/$name")" = "$want" ] || {
      rm -rf "$tmp"
      die "the Node.js download does not match Node's published checksum. Nothing was installed."
    }
    tar -xzf "$tmp/$name" -C "$tmp/node" --strip-components 1 || die "the Node.js download could not be unpacked."
    "$tmp/node/bin/node" -v > /dev/null 2>&1 || {
      rm -rf "$tmp"
      die "the fetched Node.js does not run on this machine."
    }
    rm -rf "$NODE_DIR"
    mv "$tmp/node" "$NODE_DIR"
    rm -rf "$tmp"
    say "Node.js $("$NODE_DIR/bin/node" -v) is in $NODE_DIR, for The Swarm only."
  }
  NODE=""
  if [ "${SWARM_OWN_NODE:-}" != "1" ]; then
    for c in "$NODE_DIR/bin/node" "$(command -v node 2> /dev/null || true)" /opt/homebrew/bin/node /usr/local/bin/node "$HOME"/.nvm/versions/node/v*/bin/node; do
      if [ -n "$c" ] && [ -x "$c" ] && node_fits "$c"; then
        NODE="$c"
        break
      fi
    done
  elif [ -x "$NODE_DIR/bin/node" ] && node_fits "$NODE_DIR/bin/node"; then
    NODE="$NODE_DIR/bin/node"
  fi
  if [ -z "$NODE" ]; then
    install_node
    NODE="$NODE_DIR/bin/node"
  fi

  # ---- PYTHON 3: one already here, else a build fetched. A Mac with no developer tools has a python3 that is only a
  # sign saying "install the tools": asking it anything opens that window, so it is not asked.
  py_fits() { "$1" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 9) else 1)' > /dev/null 2>&1; }
  # the build that is fetched: python-build-standalone's, one release, named whole, with its SHA-256
  PY_URL="${SWARM_PYTHON_URL:-https://github.com/astral-sh/python-build-standalone/releases/download/20261124/cpython-3.12.16%2B20261124-aarch64-apple-darwin-install_only_stripped.tar.gz}"
  PY_SHA="${SWARM_PYTHON_SHA256:-9d6d9d0d85feda3f9cb4eb3e048f0fed21ed280feda087927eaa4fbc7124826f}"
  install_python() {
    tmp="$HOME_DIR/tmp"
    rm -rf "$tmp"
    mkdir -p "$tmp/python"
    say "no Python 3.9 or later on this machine, so fetching a Python build (about 25 MB). Nothing outside $HOME_DIR is changed."
    curl -fSL --progress-bar "$PY_URL" -o "$tmp/python.tar.gz" || die "the Python download failed."
    [ "$(sum_of "$tmp/python.tar.gz")" = "$PY_SHA" ] || {
      rm -rf "$tmp"
      die "the Python download does not match its published checksum. Nothing was installed."
    }
    tar -xzf "$tmp/python.tar.gz" -C "$tmp/python" --strip-components 1 || die "the Python download could not be unpacked."
    py_fits "$tmp/python/bin/python3" || {
      rm -rf "$tmp"
      die "the fetched Python does not run on this machine."
    }
    rm -rf "$PY_DIR"
    mv "$tmp/python" "$PY_DIR"
    rm -rf "$tmp"
    say "$("$PY_DIR/bin/python3" --version) is in $PY_DIR, for The Swarm only."
  }
  PYTHON=""
  if [ "${SWARM_OWN_PYTHON:-}" != "1" ]; then
    for c in "${SWARM_PYTHON:-}" "$PY_DIR/bin/python3" "$(command -v python3 2> /dev/null || true)" /opt/homebrew/bin/python3 /usr/local/bin/python3; do
      [ -n "$c" ] && [ -x "$c" ] || continue
      # (the sign that only says "install the developer tools")
      if [ "$c" = /usr/bin/python3 ] && ! xcode-select -p > /dev/null 2>&1; then continue; fi
      if py_fits "$c"; then
        PYTHON="$c"
        break
      fi
    done
  elif [ -x "$PY_DIR/bin/python3" ] && py_fits "$PY_DIR/bin/python3"; then
    PYTHON="$PY_DIR/bin/python3"
  fi
  if [ -z "$PYTHON" ]; then
    install_python
    PYTHON="$PY_DIR/bin/python3"
  fi

  if [ -n "$SITE" ]; then
    # the launcher itself comes from the site too (it is two short files: read them first if you like)
    curl -fsSL "${SITE}theswarm.mjs" -o "$APP/bin/theswarm.mjs.part" || die "the site could not be reached: $SITE"
    mv "$APP/bin/theswarm.mjs.part" "$APP/bin/theswarm.mjs"
  elif [ ! -f "$APP/bin/theswarm.mjs" ]; then
    die "say where The Swarm comes from: sh theswarm.sh https://<the site>/"
  fi
  SWARM_PYTHON="$PYTHON"
  export SWARM_PYTHON
  if [ -n "$SITE" ]; then
    exec "$NODE" "$APP/bin/theswarm.mjs" "$SITE"
  fi
  exec "$NODE" "$APP/bin/theswarm.mjs"
}
main "$@"
