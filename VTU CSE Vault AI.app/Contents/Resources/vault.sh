#!/bin/zsh -l
# start: starts the local server if it is off and opens the Vault in its own Chrome window
# alive: fails once that Chrome has quit      stop: closes that Chrome and the server
# shortcut: needs Node.js and Google Chrome on this Mac.
APP="$(cd "$(dirname "$0")/../.." && pwd)"
DIR="$(dirname "$APP")"
[ -f "$DIR/server/index.js" ] || DIR="$HOME/Downloads/chatbot"
URL=http://localhost:3456
PROFILE="$HOME/Library/Application Support/VTU CSE Vault"
LOG="$HOME/Library/Logs/vtu-vault.log"
PID="${TMPDIR:-/tmp}/vtu-vault.pid"
CHROME="/Applications/Google Chrome.app"
up() { curl -s -m 2 -o /dev/null "$URL/api/status" }
chrome() { pgrep -f -- "^$CHROME/Contents/MacOS/Google Chrome .*--user-data-dir=$PROFILE" }
fail() { echo "$1" >&2; exit 1 }

case "$1" in
  start)
    [ -d "$CHROME" ] || fail "Install Google Chrome, then open the app again."
    if ! up; then
      cd "$DIR" 2>/dev/null && [ -f server/index.js ] || fail "Put the chatbot folder back in Downloads, then open the app again. If macOS asks, let the app use Downloads."
      command -v node >/dev/null || fail "Install Node.js, then open the app again."
      nohup node server/index.js >> "$LOG" 2>&1 < /dev/null &!
      echo $! > "$PID"
      for i in {1..60}; do up && break; sleep 0.5; done
      up || fail "The local server did not start. The reason is at the end of Library/Logs/vtu-vault.log in your home folder."
    fi
    open -n -a "$CHROME" --args --app="$URL" --no-first-run --user-data-dir="$PROFILE"
    for i in {1..40}; do chrome >/dev/null && exit 0; sleep 0.25; done
    fail "Google Chrome did not open." ;;
  alive) chrome >/dev/null ;;
  stop)
    chrome | xargs kill 2>/dev/null
    S=$(cat "$PID" 2>/dev/null) && ps -o command= -p "$S" | grep -q "server/index.js" && kill "$S"
    rm -f "$PID" ;;
esac
