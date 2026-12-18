#!/usr/bin/env bash
# Runs the Todo App backend and frontend together. Press Ctrl+C to stop both.
#
# Usage: ./start.sh
# Secrets come from backend/.env or the environment (JWT_SECRET, SEED_PASSWORD).
# If neither provides them, throwaway values are generated for this run only.
# PORT sets the backend port and takes precedence over backend/.env.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
FRONTEND_PORT=5173 # fixed in frontend/vite.config.js
READY_ATTEMPTS=120
POLL_SECONDS=0.5

export PORT="${PORT:-4000}"
export API_PROXY_TARGET="http://localhost:${PORT}"

pids=()

fail() {
  echo "Error: $*" >&2
  exit 1
}

random_hex() {
  node -e "console.log(require('node:crypto').randomBytes($1).toString('hex'))"
}

require_free_port() {
  if lsof -nP -iTCP:"$1" -sTCP:LISTEN >/dev/null 2>&1; then
    fail "port $1 is already in use"
  fi
}

install_if_missing() {
  if [ ! -d "$ROOT_DIR/$1/node_modules" ]; then
    echo "Installing $1 dependencies..."
    npm --prefix "$ROOT_DIR/$1" ci
  fi
}

# Each server runs in its own process group, so this also stops npm's children.
stop_all() {
  trap - EXIT INT TERM
  for pid in ${pids[@]+"${pids[@]}"}; do
    kill -TERM -- "-$pid" 2>/dev/null || true
  done
  wait 2>/dev/null || true
}

start_server() {
  (cd "$ROOT_DIR/$1" && exec npm run dev </dev/null) &
  pids+=($!)
}

require_running() {
  for pid in "${pids[@]}"; do
    kill -0 "$pid" 2>/dev/null || fail "a server stopped; see the output above"
  done
}

wait_for() {
  for _ in $(seq 1 "$READY_ATTEMPTS"); do
    require_running
    curl -fsS -o /dev/null "$1" 2>/dev/null && return 0
    sleep "$POLL_SECONDS"
  done
  fail "no response from $1"
}

command -v node >/dev/null || fail "Node.js is not installed"
require_free_port "$PORT"
require_free_port "$FRONTEND_PORT"
install_if_missing backend
install_if_missing frontend

if [ ! -f "$ROOT_DIR/backend/.env" ]; then
  if [ -z "${JWT_SECRET:-}" ]; then
    JWT_SECRET="$(random_hex 32)"
    export JWT_SECRET
  fi
  if [ -z "${SEED_PASSWORD:-}" ]; then
    SEED_PASSWORD="$(random_hex 8)"
    export SEED_PASSWORD
    echo "Generated demo password for this run: $SEED_PASSWORD"
  fi
fi

set -m # give each background job its own process group
trap stop_all EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

start_server backend
wait_for "http://localhost:${PORT}/api/health"
start_server frontend
wait_for "http://localhost:${FRONTEND_PORT}/api/health"

echo
echo "Todo App is running at http://localhost:${FRONTEND_PORT}"
echo "Sign in as employee@example.com or manager@example.com. Press Ctrl+C to stop."

while true; do
  require_running
  sleep "$POLL_SECONDS"
done
