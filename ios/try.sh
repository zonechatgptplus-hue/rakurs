#!/bin/bash
# Запускает игру в симуляторе айфона и снимает экран
set -uo pipefail
cd "$(dirname "$0")/out"; mkdir -p shots
ID=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];L=[(k,x) for k in sorted(d) if 'iOS' in k for x in d[k] if x['name'].startswith('iPhone')];P=[x for k,x in L if 'Pro' in x['name'] and 'Max' not in x['name']] or [x for k,x in L];print(P[-1]['udid']);print(P[-1]['name'],file=sys.stderr)")
xcrun simctl boot "$ID"; xcrun simctl bootstatus "$ID" -b >/dev/null
xcrun simctl install "$ID" sim/Rakurs.app && xcrun simctl launch "$ID" com.pvrvdise.rakurs
for t in 2 2 4 10 20; do sleep $t; n=$((${n:-0}+1)); xcrun simctl io "$ID" screenshot shots/$n.png; done
xcrun simctl terminate "$ID" com.pvrvdise.rakurs && echo "приложение работало до конца"
