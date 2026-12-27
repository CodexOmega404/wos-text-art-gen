# SvS Points Planner

The button on the Points Calculator opens a planner: choose what to do, enter resources and bonuses, set building levels, and it lists the upgrades that can be finished and their SvS Prep points. Research is a placeholder marked "Coming soon". Train Troops has its own section at the end; everything before it is about buildings.

"What you have" can be filled in from screenshots (Auto Mode) or by typing (Manual Mode). How screenshots are read: SCREEN_READER.md.

## Points

Read from `svsprep` in `data/events.json`, so they are kept in one place: Fire Crystal 2,000, Refined Fire Crystal 30,000, one minute of speedup 30. They are the same on Days 1, 2 and 5. Power gained by building earns no SvS points. Daily targets come from the same event's `targets`.

Crystals and speedups score when they are used, so an upgrade that is started but not finished still scores. The planner mentions this as a tip and keeps it out of the total.

## How it decides

- **Smart suggestion**: Furnace first, with the buildings it needs, because it limits every other building. Then troop camps, Embassy and Command Center, War Academy, Infirmary, Research Center, and the rest. Within a group the lowest building goes first, one full level at a time. This order is our reading of "strategic growth", not a rule from the game. It is written on the page too, so change both.
- **One building**: each building alone with everything the player has, sorted by points.
- **Several buildings**: only the chosen ones, lowest first.
- The shortage for the next upgrade is counted against what is left after the whole plan, so it agrees with the "Left over" column.
- A plan only counts upgrades that finish. Construction speedups are used before general ones.
- The construction bonuses are all optional. See the next section.

## Construction bonuses

| Bonus | Value | How it works |
| --- | --- | --- |
| City Growth Bonus | typed by the player | Construction Speed under Growth in the game's Bonus Overview |
| President Skill: Mercantilism | +10% speed | Whole state, 24 hours |
| Chief Order: Double Time | −20% time | Upgrades started in its 5 minutes |
| Pet Skill: Builder's Aide | +5 / 7 / 9 / 12 / 15% speed | Upgrades started in its 5 minutes |
| Vice President | +10% speed, +15% under a Supreme President | While holding the seat, in 30-minute slots. +10% confirmed in the game by the alliance; +15% comes from guides only |
| Agnes: Project Management | −2 / 3 / 4 / 6 / 8 hours | Every upgrade, steps like FC 9-1 included |
| Zinman: Bastionist | −3% resources and +3% speed per level | Not on crystals |
| Valeria: Well Prepared | +2% SvS points per level | |

Minutes = base ÷ (1 + all speed) × 0.8 with Double Time − Agnes, never below zero. Speed bonuses add up with each other.

The Bonus Overview number includes buffs that are running, as plain percentage points. The alliance confirmed it in the game with the Vice President seat on 26 December 2026: Construction Speed and Research Speed both read 105.80%, and Construction Speed had read 95.80% before. For Builder's Aide and Mercantilism it rests on WoS Guru and TGA's calculator. So the page takes off the ones that were running when the player read the number, and adds the ones chosen for the plan. Most players read it with nothing running, so those choices appear only after ticking "A speed buff was on when I read this". WoS Guru says the number also includes Zinman's speed, so his counts by itself only when the permanent bonus is lower than his.

Sources, 26 December 2026: values from `whiteout-survival-data` and WoS Guru's calculator, which agree on all of them. Second opinions: Heaven Guardian (Builder's Aide, Double Time, Zinman, Vice President 10% and 15%), TGA's calculator (Mercantilism, Agnes, Builder's Aide, Double Time), Whiteout Survival Wiki (Vice President 10% and 15%). The formula is WoS Guru's. Heaven Guardian confirms the division and that Double Time is separate. Taking Agnes's hours off last rests on WoS Guru alone.

`images/find-power.png` and `images/find-speed.png` are cropped from the alliance's screenshots. The player's picture and power number are replaced. `images/find-training.png` is too; its title bar is moved down to the Military heading, and the numbers of the other rows are painted over.

## Where the numbers come from

`data/buildings.json` holds 15 buildings. Furnace levels start at 10. `tools/build_buildings.py` writes it from the npm package `whiteout-survival-data` 0.13.0 (MIT, `docs/licenses/whiteout-survival-data.txt`):

    npm pack whiteout-survival-data@0.13.0
    python3 tools/build_buildings.py <unpacked package>/data/chief/buildings.json

Checked on 26 December 2026:

- WoS Guru's calculator (game version 1.34.19): 627 levels compared. Four differ, each by one minute.
- WoSTools' building calculator, the alliance's chosen source, read by Claude in the user's desktop browser, building by building. The alliance's own example, Furnace FC 9 to FC 10, matches exactly.
- Both sites agree against the package on two points, which the script corrects: camps and War Academy FC8 cost 18 Refined Fire Crystals per step, and War Academy FC4-1 to FC5 cost 8.4M coal.
- What the Furnace needs first comes from WoS Guru and WoS Atlas.

Not confirmed:

- Sawmill and Coal Mine were not opened on WoSTools. Their values equal Hunter's Hut and Iron Mine, which were.
- FC1 of Hunter's Hut, Sawmill, Coal Mine and Iron Mine is left out: only one source lists it.
- Turkish, Indonesian and Italian building names, and Storehouse, Hunter's Hut, Sawmill, Barricade and most mine names in the other languages, are our own translations.

WoSTools' terms bar bots and WoS Guru's bar bulk copying. Use them to check values, a page at a time, never as an automatic source.

## Checks

    python3 tools/validate_data.py
    node tools/check_planner.js 45

The second one replays each plan for random players and checks costs, prerequisites, points and leftovers, the FC 9 to FC 10 example, number formats, and the layout in 12 languages.

## Train Troops

Same four steps: what to do, what you have and the training bonuses, camps with the troops that can be promoted, and the plan.

**Points.** Training a troop scores on Day 4 only: 3, 4, 5, 8, 12, 18, 25, 35, 45, 60, 75 for T1 to T11. A promotion scores the difference between the two tiers. Both are in Out of Games, and WoSTools gives the same totals. Speedups score 30 a minute on Days 1, 2 and 5 and nothing on Day 4, so the page compares the two and says which day is worth more. At low training speed the other days win.

**How it decides**

- Smart suggestion solves for the most points (simplex method) with the speedups, the four resources and the owned troops as limits. It trains only the two highest tiers of each camp, although lower tiers give more points per resource, because players rarely want those troops. When plans tie, the one with the shortest busiest camp wins, so camps share the work.
- Promote only and Train only use one of the two. Train only uses the highest tier.
- Promotions always go to the highest unlocked tier, as the game does (WoS Guru).
- "I have no troops to promote" in step 3 hides the promotion boxes and "Promote only", and numbers typed before don't count. They come back when it is unticked.
- A camp set in step 3 but not used stays in the list with the reason. If one thing alone runs out, it compares the points of a day of speedups (or 1M of the resource) in that camp and in the camps used. T11 gives 75 points for 180 seconds, T10 60 for 152, so with speedups as the limit a camp without T11 is left out. The camp's level itself plays no part.
- "Finish by itself" is one full batch per camp from what the plan leaves over. It is not in the total.

**Formulas**

- Minutes = seconds per troop × troops ÷ (1 + all speed) ÷ 60. A promotion takes the difference in seconds.
- A promotion costs the difference in resources. Helios Training research takes 5% a level off the T11 price before the subtraction.
- Batch size: the training capacity plus the Minister's extra. A promotion batch holds capacity × seconds of the new tier ÷ seconds of the promotion, rounded up. This is WoSTools' rule (1,000 capacity gives 7,239 T9 to T10); no second source.

| Bonus | Value |
| --- | --- |
| Military Bonus | typed by the player, Training Speed under Military in the game's Bonus Overview (seen in the game, 26 December 2026) |
| President Skill: Mobilize | +30% speed, 24 hours |
| Chief Order: Advanced Training | +20% speed, 2 hours |
| Vice President | +10% speed, +15% under a Supreme President |
| Minister of Education | +50% speed and +200 capacity, +75% and +300 under a Supreme President |
| Valeria: Well Prepared | +2% SvS points per level |

A player holds one seat at a time. Speed bonuses add up. Mobilize, Advanced Training and both seats: `whiteout-survival-data` and WoSTools agree.

**Data.** `tools/build_troops.py` writes `data/troops.json` from the same npm package. Checked on 26 December 2026: all 33 rows of cost, time and camp level equal WoS Guru's calculator (game version 1.34.19) after one correction, T10 Marksman meat, 1,743 instead of 1,740, which WoSTools confirms. Several values were also read on WoSTools' page in the user's browser.

**Confirmed in the game** (alliance, 26 December 2026, FC 9 camps)

- Training Speed and Training Capacity are under Military in Bonus Overview, and both already include the camp's own bonus: 10.6% + 279.1% = 289.7%, and 434 + 1,057 = 1,491. Nothing is added for the camp's level.
- Training Speed includes running buffs as plain percentage points, like Construction Speed: 289.70% with the Vice President seat, 279.70% after it ended (27 December 2026). So the page takes off the ones that were running, as in the building plan.
- 1,491 T11 Marksmen at 289.7%: 3d 02:33:00 before bonuses (180 seconds each) and 19:07:48 after, which is the formula to the second.
- The same batch costs 6.4M meat, 9.6M wood, 1.6M coal and 520,359 iron, which are this page's costs without Helios Training research. The player's Helios Marksman Training was at level 0, and the game shows 5.00% cost reduction for level 1, for Marksmen and Infantry alike (27 December 2026).

**Not confirmed in the game**

- What Bonus Overview shows when the camps have different levels. A camp's own part goes from 209 troops and 8% at level 30 to 459 and 11% at FC 10 (`whiteout-survival-data`; its FC 9 row, 434 and 10.6%, equals the game). The page uses one speed for all camps, which from level 30 up is at most about 3 percentage points off, and asks for the lowest capacity.
- Helios Training above level 1. The game shows 5% for level 1 (see above); 5% for each further level rests on the package and Out of Games.
- That points count when the training finishes (one guide, FCCrazy).
- Minister of Education in every language but English, and all new wording, are our own translations. Mobilize and Advanced Training stay in English.

T12 is left out: State 2931 can't have it before about April 2027 (WoS Guru: around day 697), and the package and WoS Guru list different costs for it.

    node tools/check_troops.js 40

It adds up every plan again for random players, and checks examples worked out by hand and the layout in 12 languages. On 26 December 2026 120 of its plans were also compared with a separate solver (SciPy): none was more than 100 points below the best possible.
