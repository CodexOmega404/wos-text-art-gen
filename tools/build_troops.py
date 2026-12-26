#!/usr/bin/env python3
"""Write data/troops.json: cost and time of every troop tier, for the SvS Points Planner.
Usage: npm pack whiteout-survival-data@0.13.0, unpack it, then
       python3 tools/build_troops.py <unpacked package>/data/chief/troops.json
Sources, checks and what is left out: docs/SVS_PLANNER.md."""
import json
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'data' / 'troops.json'
RES = ['meat', 'wood', 'coal', 'iron']
TIERS = 11
# WoS Guru and WoSTools both have 1,743 meat for a T10 Marksman, the package has 1,740
FIX = {('marksman', 10, 'meat'): 1743}
# "Train 1 Lv. N Troop" on SvS Prep Day 4. T10 and T11 are also in data/events.json, and tools/check_troops.js compares them.
POINTS = [3, 4, 5, 8, 12, 18, 25, 35, 45, 60, 75]

troops = {t['id']: t['tiers'][:TIERS] for t in json.loads(Path(sys.argv[1]).read_text())}
seconds = [r['trainingTimeSeconds'] for r in troops['infantry']]
camp = [r.get('unlockCampLevel', 30) for r in troops['infantry']]
cost = {}
for kind, rows in troops.items():
    assert [r['trainingTimeSeconds'] for r in rows] == seconds, kind
    assert [r.get('unlockCampLevel', 30) for r in rows] == camp, kind
    cost[kind] = []
    for r in rows:
        amounts = {c['itemId']: c['amount'] for c in r['cost']}
        cost[kind].append([FIX.get((kind, r['tier'], k), amounts[k]) for k in RES])

lines = [f'  "checked": "2026-12-26",', f'  "seconds": {json.dumps(seconds)},', f'  "camp": {json.dumps(camp)},', f'  "points": {json.dumps(POINTS)},', '  "cost": {']
lines.append(',\n'.join(f'    "{k}": {json.dumps(v)}' for k, v in cost.items()))
OUT.write_text('{\n' + '\n'.join(lines) + '\n  }\n}\n')
print(f'{OUT}: {len(cost)} troop types, {TIERS} tiers')
