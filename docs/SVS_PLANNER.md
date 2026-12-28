# SvS Points Planner

The button on the Points Calculator opens a planner: choose what to do, enter resources and bonuses, set building levels, and it lists the upgrades that can be finished and their SvS Prep points. Train Troops and Do Research (Beta) have their own sections at the end; everything before them is about buildings.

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

- Smart suggestion solves for the most points (simplex method) with the speedups, the four resources and the owned troops as limits. New troop training always focuses exclusively on the highest unlocked tier across the chosen camps (for example T11 Helios when unlocked), never training lower-tier troops for minor SvS point gains at the cost of combat strength. When plans tie, the one with the shortest busiest camp wins, so camps share the work.
- Promote only and Train only use one of the two. Train only trains new troops in the highest unlocked tier across the chosen camps.
- Promotions always go to the highest unlocked tier of each camp, as the game does (WoS Guru).
- "I have no troops to promote" in step 3 hides the promotion boxes and the mode selector (since only highest-tier new troop training applies), and numbers typed before don't count. They come back when it is unticked.
- A camp set in step 3 but not used stays in the list with the reason. A camp capped at a lower tier (such as T10 when another camp has T11 unlocked) with no troops to promote is skipped with a note explaining the plan focuses on the highest unlocked tier. If one resource or speedups alone runs out among eligible camps, it compares the points of a day of speedups (or 1M of the resource) in that camp and in the camps used.
- "Finish by itself" is one full batch per eligible camp from what the plan leaves over. It is not in the total.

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

## Do Research (Beta)

Asked for by the alliance on 27 December 2026. Step 1 asks for the kind of research first, because each needs different things: War Academy, Research Center or Experts. It is marked Beta on the page until its order, wording and design are settled.

**Points** come from `svsprep` in `data/events.json`: a Fire Crystal Shard 1,000 and a minute of research 30 on Days 1, 2 and 5; an Expert Sigil 6,000 and a Book of Knowledge 60 on Days 2 and 3; a minute of learning 30 on Days 1, 2, 3 and 5. The page names only the days on which everything in the plan scores.

**How it decides.** The order is ours, not the game's. It is written on the page (`rules`), so change both. Within a group the lowest level (Research Center: the lowest tier) goes first, and what a level needs is added before it.

- War Academy: Flame Squad for all three types, then one troop type at a time: Health and Lethality, Attack and Defense, Flame Legion, Helios, Helios Training, Healing and First Aid. The player picks the first type, or the one that needs the fewest shards comes first. WoS Guru advises buffs before Helios and one type at a time.
- "Use the rest in the Research Center" plans a second list with the speedups and resources the War Academy leaves over. Both are added up in one total.
- Research Center: Tool Enhancement, Tooling Up and Command Tactics, then Regimental Expansion, the rest of Battle, the rest of Growth, Economy.
- Experts: sigils first, then the skill level with the least Learning XP.
- An expert the player entered, or a research they picked, is in the plan or has its reason there.
- A research that only lacks time can be started. The tip counts its shards and the speedups left, outside the total.

**Formulas**

- Minutes = base ÷ (1 + all speed), rounded up per level. The speed is Research Speed under Growth in Bonus Overview, with running buffs taken off as for construction, plus Research Advancement (President Skill, +10%, 24 hours) and Vice President (+10%, +15% under a Supreme President).
- One minute of learning is 60 Learning XP. XP the player already has is used first and earns nothing. No speed bonus for learning was found.
- An expert's level gives the relationship: 1 to 10 Stranger, 11 to 20 Acquaintance 1, and so on. At 10, 20, 30 the next one waits for sigils, so a plan holds at most one advancement per expert. A new relationship opens a skill at level 1.
- Research tiers are not one after another: a tier often opens with level 1 of the tier before, so each tier is set by itself. Setting a level raises what it needs, and lowering one lowers what needed it.

**Data.** `tools/build_research.py` writes `data/research.json` and the pictures from the npm package `whiteout-survival-data` 0.13.0 (MIT). Checked on 27 December 2026:

- 984 research levels compared with WoS Guru (game version 1.34.19): after the corrections listed in the script, cost, time and building level are equal. Three levels name one need that another need already includes. Out of Games' totals confirm the corrected costs.
- 500 expert skill levels: books, relationship and total skill level are equal. Learning XP differs in 19 levels by at most 480 (8 minutes).
- In the game (alliance's screenshots): Helios Infantry and Marksman Training level 1 cost 102 shards, 30,000 steel, 2.5M meat, 2.5M wood, 500K coal and 120K iron and take 2d 02:00:00 before bonuses. All equal.

**Not confirmed**

- WoSTools' War Academy, Experts and Research calculators, the alliance's chosen source, block automated visitors. They were not compared.
- What Lance Upgrade needs (Regimental Expansion) follows WoS Guru alone; the package says Survival Techniques.
- Research and expert names stay in English in every language. The rest of the new wording is our own translation.
- Left out: T12 research, raising an expert with gifts, and the research that opens at Intimate.

    node tools/check_research.js 45

It plays every plan again level by level for random players, checks examples worked out by hand, the menus, and the layout in 12 languages.
