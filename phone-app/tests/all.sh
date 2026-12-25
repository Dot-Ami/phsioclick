#!/bin/bash
# Runs suites side by side, keeps each log, prints the last line and exit code. Usage: bash all.sh "a" "b 3" ...
cd "$(dirname "$0")"; export L=${LOGS:-logs}; mkdir -p "$L"
one(){ n=$(echo "$1"|tr ' /' '__'); s=$(date +%s); timeout 280 node ${1/ /.cjs } > $L/$n.log 2>&1; c=$?; b=$(grep -cE '^(ERR|BAD|XX|!!|FAIL)|bad [1-9]|[1-9][0-9]* bad|pageerror|TypeError|ReferenceError' $L/$n.log); echo "$1 | exit $c | flagged $b | $(( $(date +%s)-s ))s | $(tail -1 $L/$n.log|cut -c1-170)"; }
export -f one; printf '%s\n' "$@" | sed -E 's/^([^ ]+)$/\1 /' | xargs -d '\n' -P ${P:-4} -I{} bash -c 'one "{}"'
