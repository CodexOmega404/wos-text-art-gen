#!/usr/bin/env python3
"""Write data/research.json and the research and expert pictures, for Do Research in the SvS Points Planner.
Usage: npm pack whiteout-survival-data@0.13.0, unpack it, then
       python3 tools/build_research.py <unpacked package>
Needs Pillow for the pictures. Sources, checks and what is left out: docs/SVS_PLANNER.md."""
import json
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PACKAGE = Path(sys.argv[1])
RES = ['meat', 'wood', 'coal', 'iron', 'steel', 'fire-crystal-shard']
CLASSES = ['infantry', 'lancer', 'marksman']
SLOTS = ['squad', 'health', 'lethality', 'attack', 'defense', 'legion', 'helios', 'training', 'healing', 'firstaid']

# Where the package has a slip. Each value is WoS Guru's (game version 1.34.19); Out of Games' totals confirm the costs.
FIX = {
    ('bandaging-iv', 3, 'coal'): 370000, ('camp-expansion-vi', 1, 'meat'): 1100000, ('meat-output-vi', 2, 'iron'): 210000,
    ('wood-output-vi', 2, 'iron'): 210000, ('regimental-expansion-vi', 4, 'coal'): 1300000,
    ('picket-lines-iv', 5, 'seconds'): 240000, ('bulwark-formations-iv', 5, 'seconds'): 240000,
    ('flame-squad-2', 1, 'fire-crystal-shard'): 0,
    ('flame-legion-3', 5, 'meat'): 2300000, ('flame-legion-3', 5, 'coal'): 470000, ('helios-marksman-first-aid', 3, 'steel'): 27000,
    **{(f'helios-{c}-{x}', 10, 'fire-crystal-shard'): 1530 for c in CLASSES for x in ('training', 'healing')},
    **{(i, 8, 'seconds'): 272560 for i in ('flame-tomahawk', 'flame-protection', 'blazing-lance', 'blazing-guardian', 'crystal-arrow', 'crystal-protection')},
}
GATE_FIX = {('camp-expansion-i', 2): 2, ('camp-expansion-i', 3): 3, ('iron-output-ii', 2): 16, ('iron-output-ii', 3): 17, ('close-combat-iii', 1): 17}
SKILL_FIX = {('fabian', 'Crisis Rescue', 2): 53400}
# What each War Academy level needs: the building's FC level, then (from this level on, another research, its level).
# The package leaves many of these out, so they are written here. They are the same for all three troop types.
BRANCH_GATE = [1, 2, 2, 2, 3, 3, 4, 5]
SECOND_GATE = [3, 3, 4, 4, 4, 4] + [5] * 6
ACADEMY = {
    'squad': ([1] * 5, []),
    'health': (BRANCH_GATE, [(1, 'squad', 3), (4, 'squad', 4), (5, 'squad', 5)]),
    'lethality': (BRANCH_GATE, [(1, 'squad', 3), (4, 'squad', 4), (5, 'squad', 5)]),
    'attack': (SECOND_GATE, [(1, 'lethality', 6), (7, 'lethality', 7), (8, 'lethality', 8)]),
    'defense': (SECOND_GATE, [(1, 'health', 6), (7, 'health', 7), (8, 'health', 8)]),
    'legion': ([4, 4, 4] + [5] * 9, [(n, s, lv) for n, lv in ((1, 6), (7, 7), (8, 8)) for s in ('lethality', 'health')]),
    'helios': ([5], [(1, 'attack', 12), (1, 'defense', 12), (1, 'legion', 12)]),
    **{s: ([5] * 10, [(1, 'helios', 1)]) for s in ('training', 'healing', 'firstaid')},
}


def amounts(node, level):
    cost = {c['itemId']: c['amount'] for c in level['cost']}
    n = level['level']
    row = [FIX.get((node['id'], n, k), cost.get(k, 0)) for k in RES]
    return row, FIX.get((node['id'], n, 'seconds'), level['researchTimeSeconds'])


def picture(source, folder, name, size=96):
    out = ROOT / 'images' / folder / f'{name}.webp'
    out.parent.mkdir(parents=True, exist_ok=True)
    img = Image.open(source).convert('RGBA')
    img.thumbnail((size, size))
    img.save(out, 'WEBP', quality=82, method=6)
    return f'images/{folder}/{name}.webp'


research = json.loads((PACKAGE / 'data/chief/research.json').read_text())
nodes = []

# ---------- Research Center ----------
main = [r for r in research if r['queue'] == 'main']
pictures = {}
NAMES = {'Assaut Techniques': 'Assault Techniques', 'Lancer Upgrade': 'Lance Upgrade', 'Defensive Formation': 'Defensive Formations'}
tiers = {}
for r in main:
    study = re.sub(r'\s+[IV]+$', '', r['name'])
    study = NAMES.get(study, study)
    key = study.lower().replace(' ', '-').replace("'", '')
    tiers[r['id']] = (key, r['tier'])
    if r['tier'] == 1:
        pictures[key] = picture(PACKAGE / r['img'].lstrip('/'), 'research', key)
new_id = {old: f'{key}-{tier}' for old, (key, tier) in tiers.items()}
for r in main:
    key, tier = tiers[r['id']]
    study = re.sub(r'\s+[IV]+$', '', r['name'])
    levels = []
    gate = 0
    for level in r['levels']:
        row, seconds = amounts(r, level)
        needs = [[p['id'], p['level']] for p in level['prerequisites'] if p['type'] == 'research' and p['id'] != r['id']]
        gate = max(gate, GATE_FIX.get((r['id'], level['level']), 0) or next((int(p['level']) for p in level['prerequisites'] if p['type'] == 'building'), 0))
        # The game's own table: Lance Upgrade follows Regimental Expansion, and the tree begins with Tooling Up
        if r['id'].startswith('lancer-upgrade') and level['level'] == 1:
            needs = [[f"regimental-expansion-{r['id'].rsplit('-', 1)[1]}", 1]]
        if r['id'] in ('ward-expansion-i', 'camp-expansion-i') and level['level'] == 1:
            needs = [['tooling-up-i', 1]]
        levels.append([row[:5], seconds, level['power'], gate, [[new_id[a], b] for a, b in needs]])
    nodes.append({'id': new_id[r['id']], 'group': r['category'].lower(), 'study': key, 'tier': tier, 'name': NAMES.get(study, study), 'image': pictures[key], 'levels': levels})

# ---------- War Academy, up to Helios ----------
BRANCH = {
    'infantry': {'health': 'Flame Shield', 'lethality': 'Flame Strike', 'attack': 'Flame Tomahawk', 'defense': 'Flame Protection'},
    'lancer': {'health': 'Blazing Armor', 'lethality': 'Blazing Charge', 'attack': 'Blazing Lance', 'defense': 'Blazing Guardian'},
    'marksman': {'health': 'Crystal Armor', 'lethality': 'Crystal Vision', 'attack': 'Crystal Arrow', 'defense': 'Crystal Protection'},
}
for c in CLASSES:
    mine = {r['name']: r for r in research if r['category'] == f'T11 {c.capitalize()}'}
    helios = f'Helios {c.capitalize()}'
    names = {'squad': 'Flame Squad', 'legion': 'Flame Legion', 'helios': helios, 'training': f'{helios} Training', 'healing': f'{helios} Healing', 'firstaid': f'{helios} First Aid', **BRANCH[c]}
    for slot in SLOTS:
        r = mine[names[slot]]
        gates, rules = ACADEMY[slot]
        assert len(gates) == len(r['levels']), r['id']
        levels = []
        for level, gate in zip(r['levels'], gates):
            row, seconds = amounts(r, level)
            levels.append([row, seconds, level['power'], gate, [[f'{c}-{s}', lv] for at, s, lv in rules if at == level['level']]])
        nodes.append({'id': f'{c}-{slot}', 'group': c, 'slot': slot, 'name': r['name'], 'image': picture(PACKAGE / r['img'].lstrip('/'), 'research', f'{c}-{slot}'), 'levels': levels})

# ---------- Experts ----------
experts = []
for e in json.loads((PACKAGE / 'data/chief/experts.json').read_text()):
    sigils = [a['advancementCost'] for a in e['affinityLevels'] if a.get('advancementCost')]
    assert len(sigils) == 10, e['id']
    skills = []
    for s in e['skills']:
        steps = []
        bond = total = 0  # both carry over to the levels above
        for cost in s['costs']:
            n = cost['level']
            bond = max(bond, next((a['affinityLevel'] // 10 for a in s['affinityRequirements'] if a['level'] == n), 0))
            total = max(total, next((t['totalSkillLevel'] for t in s.get('totalSkillRequirements', []) if t['level'] == n), 0))
            steps.append([cost['books'], SKILL_FIX.get((e['id'], s['name'], n), cost['exp']), bond, total])
        skills.append({'name': {'Spirit of Aeetis': 'Spirit of Aeetes'}.get(s['name'], s['name']), 'levels': steps})
    experts.append({'id': e['id'], 'name': e['name'], 'image': picture(PACKAGE / e['img'].lstrip('/'), 'experts', e['id'], 128), 'sigils': sigils, 'skills': skills})
bonds = ['Stranger', *[f'{name} {n}' for name in ('Acquaintance', 'Casual', 'Close') for n in (1, 2, 3)], 'Intimate']
picture(PACKAGE / 'images/items/steel.png', 'research', 'steel')


def lines(rows):
    return ',\n'.join('    ' + json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows)


out = ROOT / 'data' / 'research.json'
out.write_text(f"""{{
  "checked": "2026-12-27",
  "columns": ["[meat, wood, coal, iron, steel, Fire Crystal Shards]", "seconds", "power gained", "building level", "needs"],
  "skillColumns": ["Books of Knowledge", "Learning XP", "relationship", "total skill level before the upgrade"],
  "bonds": {json.dumps(bonds)},
  "nodes": [
{lines(nodes)}
  ],
  "experts": [
{lines(experts)}
  ]
}}
""")
print(f'{out}: {len(nodes)} researches, {sum(len(n["levels"]) for n in nodes)} levels, {len(experts)} experts')
