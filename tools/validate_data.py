#!/usr/bin/env python3
"""Check data/calendar.json and data/events.json before publishing.

Usage: python3 tools/validate_data.py [--allow-new]
Exit code 0 = safe to publish, 1 = errors that must be fixed first.
With --allow-new, calendar runs missing from events.json warn instead of failing
when they carry a fallback title from update_calendar.py.
"""
import datetime as dt
import json
import re
import sys
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / 'data'
LANGS = ['en', 'ko', 'zh', 'ja', 'es', 'pt', 'tr', 'ar', 'id', 'de', 'fr', 'it', 'ru']
errors = []
warnings = []


def numbers(value):
    """Numbers of two or more digits, without thousands separators, so translations can be compared.
    Single digits are skipped: some languages write them as words or add them as counters."""
    joined = re.sub(r'(?<=\d)[.,\u00a0\u202f ](?=\d{3}(?!\d))', '', value)
    return sorted(re.findall(r'\d{2,}', joined))


def check_text(where, value, compare_numbers=False):
    if not isinstance(value, dict) or set(value) != set(LANGS):
        missing = sorted(set(LANGS) - set(value if isinstance(value, dict) else {}))
        errors.append(f'{where}: needs exactly the {len(LANGS)} languages, missing {missing}')
        return
    for lang, words in value.items():
        if not isinstance(words, str) or not words.strip():
            errors.append(f'{where}: {lang} is empty')
        elif re.search(r'[<>]', words):
            errors.append(f'{where}: {lang} contains < or >')
        elif compare_numbers and numbers(words) != numbers(value['en']):
            errors.append(f'{where}: numbers differ in {lang}: {numbers(words)} vs {numbers(value["en"])}')


def check_short(where, value, icon=False):
    """A name that has to fit beside the five day marks in the game's chat."""
    check_text(where, value)
    for lang, words in value.items():
        width = sum(2 if ord(c) > 0x2E80 else 1 for c in words) + (3 if icon else 0)
        if width > 13:
            errors.append(f'{where}: {lang} is too wide for the chat ({width} of 13)')


def check_run(where, start, end):
    try:
        if dt.date.fromisoformat(start) > dt.date.fromisoformat(end):
            errors.append(f'{where}: ends before it starts')
    except (TypeError, ValueError):
        errors.append(f'{where}: bad date {start} / {end}')


def check_research(research):
    """Do Research: every picture exists, every need can be met, and costs never fall below zero."""
    nodes = {n['id']: n for n in research['nodes']}
    for item in research['nodes'] + research['experts']:
        if not (DATA.parent / item['image']).is_file():
            errors.append(f'research {item["id"]}: no picture {item["image"]}')
    for name, node in nodes.items():
        size = 6 if 'slot' in node else 5
        gate = 0
        for i, (cost, seconds, power, level, needs) in enumerate(node['levels'], 1):
            if len(cost) != size or min(cost) < 0 or not all(cost[:5]) or seconds <= 0 or power <= 0:
                errors.append(f'research {name} {i}: bad cost, time or power')
            if level < gate:
                errors.append(f'research {name} {i}: needs a lower building level than the level before')
            gate = level
            for need, lv in needs:
                if need not in nodes or not 1 <= lv <= len(nodes[need]['levels']):
                    errors.append(f'research {name} {i}: unknown need {need} {lv}')
                elif nodes[need]['levels'][lv - 1][3] > level:
                    errors.append(f'research {name} {i}: {need} {lv} needs a higher building level')
    for expert in research['experts']:
        if len(expert['sigils']) != 10 or len(expert['skills']) != 4:
            errors.append(f'expert {expert["id"]}: needs 10 sigil costs and 4 skills')
        for skill in expert['skills']:
            for a, b in zip(skill['levels'], skill['levels'][1:]):
                if min(b[:2]) <= 0 or b[2] < a[2] or b[3] < a[3]:
                    errors.append(f'expert {expert["id"]}, {skill["name"]}: bad level {b}')


def check_buildings(buildings):
    known = {b['id']: [row[0] for row in b['levels']] for b in buildings}
    for b in buildings:
        check_text(f'building {b["id"]}', b['name'])
        if not (DATA.parent / b['image']).is_file():
            errors.append(f'building {b["id"]}: no picture at {b["image"]}')
        if len(set(known[b['id']])) != len(b['levels']):
            errors.append(f'building {b["id"]}: a level is listed twice')
        for label, cost, seconds, power, needs in b['levels']:
            if len(cost) != 6 or any(not isinstance(n, int) or n < 0 for n in [*cost, seconds]) or power <= 0:
                errors.append(f'building {b["id"]} {label}: bad numbers')
            if any(level not in known.get(other, []) for other, level in needs):
                errors.append(f'building {b["id"]} {label}: needs a level that is not listed')


def main():
    allow_new = '--allow-new' in sys.argv
    calendar = json.loads((DATA / 'calendar.json').read_text('utf-8'))
    data = json.loads((DATA / 'events.json').read_text('utf-8'))
    events, guides, actions = data['events'], data['guides'], data['actions']
    rows = {row['id']: row for row in data['rows']}
    missions = {mission['id'] for mission in data['dailyMissions']}

    if calendar.get('state') != '2931' or not calendar.get('runs') or not calendar.get('weeks'):
        errors.append('calendar.json: wrong state, or no weeks or runs')
    for run in calendar['runs']:
        check_run(f'calendar {run["id"]}', run.get('start'), run.get('end'))
        if run['id'] not in events:
            if allow_new and isinstance(run.get('title'), str) and run['title'].strip():
                warnings.append(f'calendar {run["id"]}: no entry in events.json yet (using fallback title "{run["title"]}")')
            else:
                errors.append(f'calendar {run["id"]}: no entry in events.json')
    seen = {(run['id'], run['start']) for run in calendar['runs']}
    if len(seen) != len(calendar['runs']):
        errors.append('calendar.json: duplicate runs')

    for name, action in actions.items():
        check_text(f'action {name}', action['name'])
        if action['row'] is not None and action['row'] not in rows:
            errors.append(f'action {name}: unknown row {action["row"]}')
    for name, row in rows.items():
        check_text(f'row {name}', row['name'])
        if 'image' in row and not (DATA.parent / row['image']).is_file():
            errors.append(f'row {name}: no picture at {row["image"]}')
        if 'tip' in row:
            check_text(f'row {name} tip', row['tip'])
        if 'short' in row:
            check_short(f'row {name} short name', row['short'])
        if ('svs' in row) == ('event' in row):
            errors.append(f'row {name}: needs either svs or event')
        if 'svs' in row and (len(row['svs']) != 5 or set(row['svs']) - {'best', 'ok', 'hold'}):
            errors.append(f'row {name}: bad svs list')
        if 'chat' in row:
            check_text(f'row {name} chat name', row['chat'], compare_numbers=True)
        if 'event' in row and row['event'] not in events:
            errors.append(f'row {name}: unknown event {row["event"]}')
    for mission in data['dailyMissions']:
        check_text(f'mission {mission["id"]}', mission['name'])
        if 'tip' in mission:
            check_text(f'mission {mission["id"]} tip', mission['tip'])
    for name, guide in guides.items():
        if not guide['url'].startswith('https://wosguru.com/'):
            errors.append(f'guide {name}: unexpected address')
        for i, line in enumerate(guide['summary']):
            check_text(f'guide {name} line {i + 1}', line, compare_numbers=True)

    for name, event in events.items():
        check_text(f'event {name}', event['name'])
        if 'image' in event and not (DATA.parent / event['image']).is_file():
            errors.append(f'event {name}: no picture at {event["image"]}')
        if 'tip' in event:
            check_text(f'event {name} tip', event['tip'])
        for i, line in enumerate(event.get('summary', [])):
            check_text(f'event {name} summary line {i + 1}', line, compare_numbers=True)
        for i, site in enumerate(event.get('from', [])):
            if not site.get('name') or not str(site.get('url', '')).startswith('https://'):
                errors.append(f'event {name} from {i + 1}: needs name and https url')
        if 'guide' in event and event['guide'] not in guides:
            errors.append(f'event {name}: unknown guide {event["guide"]}')
        if 'during' in event and event['during'] not in events:
            errors.append(f'event {name}: unknown parent {event["during"]}')
        for start, end in event.get('runs', []):
            check_run(f'event {name}', start, end)
        stages = event.get('stages', [])
        for i, stage in enumerate(stages):
            check_text(f'event {name} stage {i + 1}', stage)
        for i, line in enumerate(event.get('chat', {}).get('rows', [])):
            if 'name' in line:
                check_short(f'event {name} chat row {i + 1}', line['name'], 'icon' in line)
            if 'svs' not in line and 'svs' not in rows.get(line.get('row'), {}):
                errors.append(f'event {name} chat row {i + 1}: no day marks')
            if 'name' not in line and 'icon' not in line:
                errors.append(f'event {name} chat row {i + 1}: needs a name or an icon')
        for score in event.get('scoring', []):
            if score['action'] not in actions:
                errors.append(f'event {name}: unknown action {score["action"]}')
            if not isinstance(score['points'], (int, float)) or score['points'] <= 0:
                errors.append(f'event {name}: bad points for {score["action"]}')
            if bool(stages) != ('stages' in score):
                errors.append(f'event {name}: {score["action"]} must list stages only when the event has stages')
            if any(not 1 <= n <= len(stages) for n in score.get('stages', [])):
                errors.append(f'event {name}: {score["action"]} uses a stage that does not exist')
        if 'targets' in event:
            if len(event['targets']) != (len(stages) or 1) or any(t != sorted(t) for t in event['targets']):
                errors.append(f'event {name}: bad targets')
        if stages:
            for run in calendar['runs']:
                if run['id'] == event.get('during', name):
                    days = (dt.date.fromisoformat(run['end']) - dt.date.fromisoformat(run['start'])).days + 1
                    if days != len(stages):
                        errors.append(f'event {name}: {len(stages)} stages but the run lasts {days} days')
        for row in list(event.get('counts', {}).get('rows', [])) + list(event.get('daily', {})):
            if row not in rows:
                errors.append(f'event {name}: unknown row {row}')
        if any(n not in range(1, 8) for n in event.get('counts', {}).get('days', [])):
            errors.append(f'event {name}: counts days must be 1 to 7')
        if set(event.get('daily', {}).values()) - missions:
            errors.append(f'event {name}: unknown daily mission')

    update = data.get('update')
    if update:
        check_run('update', update.get('date'), update.get('date'))
        if not 1 <= len(update['items']) <= 5:
            errors.append('update: needs 1 to 5 items, or the message gets too long')
        for i, line in enumerate(update['items']):
            check_text(f'update line {i + 1}', line, compare_numbers=True)

    check_research(json.loads((DATA / 'research.json').read_text(encoding='utf-8')))
    check_buildings(json.loads((DATA / 'buildings.json').read_text(encoding='utf-8'))['buildings'])

    for line in warnings:
        print('WARNING:', line)
    for line in errors:
        print('ERROR:', line)
    warn_note = f', {len(warnings)} warnings' if warnings else ''
    print(f'{len(events)} events, {len(guides)} guides, {len(actions)} actions, {len(calendar["runs"])} dates: '
          f'{len(errors)} errors{warn_note}')
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main())
