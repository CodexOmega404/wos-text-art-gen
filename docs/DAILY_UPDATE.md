# Daily event update

The page works out "today", the matrix, the calculator, the checklist and the chat messages from two files:

| File | Holds | Changed by |
| --- | --- | --- |
| `data/calendar.json` | Event dates for State 2931 | `tools/update_calendar.py` only |
| `data/events.json` | Names, summaries, point values, 13 languages | Whoever adds event details |

A daily update changes only `data/`. It never changes `index.html`, `tools/`, `server.js`, or `package.json`.

## Steps

1. Start from the latest `gemini` branch (`git fetch origin gemini && git checkout -B gemini origin/gemini`). `gemini` is the repository's default branch and powers the live site.
2. Run `python3 tools/update_calendar.py`.
   - `STOP`: the site could not be read safely. Publish nothing and report it. The live page keeps working, because its dates reach four weeks ahead.
3. Handle what the report lists:
   - **NEW EVENTS**: add an entry under `events`. Use the exact id from the report.
   - **NEW GUIDE PAGES**: read the page and add its details (see below).
   - **CHANGED GUIDE PAGES**: compare the page's facts with ours and correct what differs. Set `checked` to today.
   - **UNREADABLE GUIDE PAGES**: keep the current details and mention it in the report.
   - **LEFT OUT**: WoS Guru marks these "Some states" and doesn't say which, so they stay out of the guide. Mia's Fortune Hut was not in State 2931's calendar on 26 December 2026.
   - **REMOVED** dates that are still in the future: normal when an event moves. Mention it in the report.
   - If members will notice the change, such as a new event or new point values, rewrite `update` (see "The update message"). Moved dates alone don't count.
4. Run `python3 tools/validate_data.py`. Fix every error. (Automated GitHub Actions sync runs at `23:15 UTC` before reset, `01:00 UTC` after reset, and whenever `data/events.json` is pushed to `gemini`; it passes `--allow-new` so brand-new event dates publish immediately with fallback titles while opening a GitHub Issue for 13-language details.)
5. Run `node tools/check_page.js` (or both `--part=1/2` and `--part=2/2`; each takes a minute or two). It starts its own temporary local server automatically and must report 0 problems.
6. Commit to `gemini` and push (`git push origin gemini`).
7. About two minutes later, confirm that `https://guide.oxpro.stream/data/calendar.json` shows today's `checked` date.

Open pages notice the new version within five minutes and offer a refresh. They compare their own contents with the live files, so nothing needs a version number.

Stop without publishing if a step fails and cannot be fixed with certainty.

## Adding event details

Read only the pages the report names. WoS Guru's terms bar bulk scraping and republishing substantial portions, so:

- Take facts: dates, point values, stages, targets.
- Write two or three short summary lines in our own words. Never paste its sentences.
- Keep the `url`, which becomes the source link on the page.

**Fallback source when WoS Guru is missing or incomplete:** If WoS Guru does not list an event, has no guide page for it, or has incomplete information (missing missions, goals, rewards, or tips), get the event details instead from the official Whiteout Survival Wiki at `https://www.whiteoutsurvival.wiki/event` (which includes event data, mission/goal screenshots, schedules, and tips). Put those summaries in the event's `summary` array (not `guides`, which is reserved for WoS Guru URLs checked by `tools/update_calendar.py`) and credit the exact page URL in `from`.

Rules for the data:

- Every text needs all 13 languages: `en ko zh ja es pt tr ar id de fr it ru`. The page lists them under the names in `UI_I18N`.
- Take event and item names from WoS Guru's own translated pages where they exist (`/ko`, `/ja`, `/zh-TW`, `/es`, `/pt-BR`, `/de`, `/fr`, `/ar`), because those follow the game. Convert `zh-TW` to Simplified Chinese, and provide natural game terminology for languages WoS Guru does not publish (`tr`, `id`, `it`, `ru`).
- Never guess a number. If the page gives no point values, leave out `scoring`. The popup then says that only dates are available.
- State 2931 opened on 25 May 2025. Skip values for older states until our state reaches that day. Level 12 troops score from state day 695 (20 April 2027).
- `scoring[].action` must exist in `actions`. Add a new action when none fits, and set its `row` to the matching matrix row or `null`.
- Events with daily stages list `stages` in order, and each score names its stage numbers. The number of stages must equal the number of days.
- A rating needs a real mission: the event itself must pay for spending or gathering that resource on that day (alliance, 26 December 2026). Before adding `scoring`, `counts` or `daily`, name the mission. An event without missions, such as a page with a video, stays out.
- State-versus-State wins (alliance, 27 December 2026): on its Preparation days, every resource with an `svs` list gets that day's rating from the list, whatever other events or daily missions ask for. The one exception is Epic Recruitment Keys: they are OK while an event with the daily 2-key mission runs, because they never score in State-versus-State. The details popup still names those missions. `tools/check_page.js` compares the two matrices.
- Alliance Mobilization never sets a rating. Its missions depend on what each player picks.
- A one-time goal, such as "gather 10 million resources", counts on its best day only: list that day in `counts.days`.
- `during` gives an event the dates of its parent event. A parent with `hidden: true` lends its dates and shows only as one "ends" line in the daily message. Winter Festivities is one: in the game that page is only a video, so its English name is the game's title for the whole set, Wintertide Celebration.
- `daily` links a resource row to a daily mission. Never link training speedups to the Troop Power mission: normal training covers it (alliance, 26 December 2026). The page itself names the safest speedup for the 1,000-minute mission: the one State-versus-State wants most that day, or healing when it isn't running. Healing is therefore never recommended on State-versus-State days. A row's `chat` name shows the mission's amount in the daily message.
- The `beast` row stands for Chief Stamina items (alliance's rule, 26 December 2026). It is best on days when an event has its own mission to hunt beasts or rally Polar Terrors, as on State-versus-State Day 3. Give such an event `scoring` with a beast or `polar` action on that day, or `counts.rows: ["beast"]` alone when no points are published. Daily missions and mixed task lists never recommend it, because regular stamina and the two free refills a day cover normal hunting.
- `by: "alliance"` marks events that WoS Guru does not list. They have fixed `runs` and disappear when those end. If WoS Guru starts listing one, remove the alliance copy.
- `targets` holds an event's point targets, one list per stage (or a single list). The calculator recommends amounts only against these, so add them only when the source publishes them.
- `targetsFrom` credits targets that come from other sites. The State-versus-State Preparation targets do, because WoS Guru does not print them. A changed WoS Guru page is no reason to remove them.
- Gathering has its own matrix row. When an event pays points for it, use the `gather` action (points per 1,000 Meat, 1,000 Wood, 200 Coal or 50 Iron). When it only has a gathering mission, add `gather` to the event's `counts.rows`, with `counts.days` if it counts on some days only.
- `from` credits details that come from sites other than WoS Guru (such as `https://www.whiteoutsurvival.wiki/event/...`). Use `summary` on the event itself alongside `from` whenever the details come from Whiteout Survival Wiki or another non-WoS-Guru source.
- If WoS Guru answers "busy" (429), the script waits a minute and tries again. Read its pages one at a time.
- Armament Competition has two versions that score different items. WoS Guru's Alliance Showdown page says version 1 (hero shards, Expert Sigils, Books of Knowledge, Fire Crystals, speedups, Chief Gear) starts on Showdown Day 1, and version 2 on Day 5. Our values are for version 2. When a new Armament Competition date appears, check which version it is before publishing its points.
- Officer Project also has versions that score different items. Ours comes from the alliance's screenshots of the 27 December 2026 run: Chief Gear materials, hero shards, Essence Stones, Widgets and Mithril. Its last target is 453,000. When a new date appears, ask for a screenshot of its point list before relying on these values.
- Defeat Nearby Beasts (`nearby-beasts`) scoring and targets come from the alliance's in-game screenshots of the 29–30 December 2026 run: Defeat 1 Beast (`beast_1_30`) = 1 point, Call rally and hunt down 1 Polar Terror (`polar`) = 3 points; point targets are 1, 30, 50, and 80. Keep reusing these values whenever Defeat Nearby Beasts reappears unless WoS Guru publishes different details.
- Treasure Hunt Drill & Frosty Fortune (`treasure-hunt`) has the recurring standard 6 daily missions resetting at 00:00 UTC (confirmed by alliance in-game screenshots and Whiteout Survival Wiki): Log in, Use 1,000m of Any Speedup, Use Epic Recruitment 2 time(s), Finish 5 Intel Mission(s), Defeat 10 Beasts, and Train/Promote up 30,000 Troop Power (`daily: { "heal": "speedup", "beast": "beasts", "ekey": "epic" }`; never link training speedups to `troops`). Keep reusing these daily missions and standard summary whenever Treasure Hunt Drill returns.
- Emporium of Enigma (`emporium-of-enigma`) is the Frosty Fortune exchange shop (Whiteout Survival Wiki). Thorns of Enigma expire into resources when the shop closes, while Gems of Enigma stay in the Backpack for future Frosty Fortune events.
- Flame and Fangs (`flame-and-fangs`) runs for 3 days during SvS Preparation Phase (Whiteout Survival Wiki): Monday and Tuesday to earn and exchange Crystallite Cores via Lighthouse Intel Missions (10 per Fire Beast Intel, 1 per regular Intel; 168 cores normally or 184 by holding Sunday's 08:00 UTC Intel rewards until start), plus Wednesday exchange-only (unused cores convert into 10,000 Meat each). Do not add `counts.rows: ["beast"]`, because it pays only for Intel Missions, not spending Chief Stamina items on wild beasts.
- Hall of Heroes (`hall-of-heroes`) runs weekly from Sunday to Tuesday (Whiteout Survival Wiki). Keep reusing its standard summary (100 free Gems/day, 1 free Mark of Valor + up to 99 at 150 Gems each, Marks of Valor stay permanently in their generation's shop, previous-gen Widget Chests cost 18 down to 10 Marks of Valor) and update its Sunday–Tuesday `runs` as the calendar advances.
- A matrix row's `image` is its picture from the game, a square PNG in `images/`. A row without one shows its `icon` emoji. The alliance picks these pictures, so keep both fields when you edit a row.
- An event's `image` is its official in-game icon stored as a 72×72 transparent WebP in `images/badges/` (not `images/events/`, which can trigger false-positive `/events/` tracker filters in Brave Shields / EasyPrivacy). Source new event icons from WoS Guru (`https://wosguru.com/img/events/<slug>.webp`) first, falling back to the official Whiteout Survival Wiki (`https://www.whiteoutsurvival.wiki/event/`, `jump_icon_*.png`) or cropping an active-tab in-game screenshot.
- The guide sits in a frame inside a Google Site. `scrollIntoView()`, and `focus()` without `preventScroll`, also scroll the site around it, and visitors can't scroll that back. Use `scrollToCard()` in `index.html` instead. Run `node tools/check_embed.js` after any page change that scrolls or moves the focus.
- On phones the site can stay scrolled down by the height of the browser's toolbar, with the guide's top behind the site's bar, and a refresh keeps it there. iPhone browsers don't let the embed scroll the site back, so `keepTopVisible()` moves the page down by `--site-top` instead. Anything pinned to the top must add `var(--site-top, 0px)`. `SITE_BAR` (56) is the height of the site's bar.
- Alliance Chat messages are pasted into the game. They may use only the emojis in `tools/in_game_emojis.txt`, with at most 500 characters and 10 line breaks (the game drops the 11th). `tools/check_page.js` checks all three. Never add an emoji to that list unless the alliance has confirmed it in the game.
- The daily chat message has one item per line and uses full names (alliance, 26 December 2026: short names are unclear). `name` is what it shows. Resources with a confirmed game picture look as they do in the State-versus-State message, such as the Fire Crystal picture and "Shard" (alliance, 26 December 2026). This applies to every alliance chat message. On days when healing speedups are the pick for the 1,000-minute mission, the line reads "1,000 Min Healing Speedup or other speedup", because members without wounded troops need another type (alliance, 27 December 2026).
- On days with more than 11 rows, the daily message uses the 500 characters instead of more line breaks (alliance, 27 December 2026). The rows that need the least filling end in full-width spaces (U+3000) and one normal space, so the game itself moves the next row down. `joinRows()` in `index.html` does this with letter widths measured on in-game screenshots. Korean, Chinese, Japanese and Arabic were not measured, so in those languages rows still share a line or drop out.
- The State-versus-State chat message is a grid with one resource per row. A name beside the marks must stay within 13 characters (Chinese, Japanese and Korean characters count double), or the game wraps it.
- The chat messages use seven of the game's own pictures: E010 Fire Crystal, E013 building speedup, E014 training speedup, E015 research speedup, E016 Essence Stone, E017 plain speedup, E019 Hero Shard. An icon takes 3 of the 13 characters. Never add another code unless the alliance has confirmed its picture in the game.

## Refined Fire Crystal rates

The Refined Fire Crystal calculator's costs and odds are `RFC_STEPS` in `index.html`. They come from the game's Player Guides page (alliance's recording, 26 December 2026), and WoSTools shows the same numbers. The daily update never changes them. Change them only when the game's own odds window shows other numbers.

## The update message

The "AVG Event Guide Update" box in the Alliance Chat tab tells the alliance what is new. It is pasted into the game's Alliance Inbox, not its chat, so it has its own limits (alliance, 26 December 2026): 512 characters, 11 line breaks and no emojis or game pictures, with one update per line after a "•". `tools/check_page.js` checks them in every language.

It comes from `update` in `data/events.json`: a `date` and up to 5 `items`, each in 13 languages. The page adds the title, the date and the footer.

- Every inbox announcement, for any tool, ends with the same footer (alliance, 26 December 2026): the link line of the tool being updated (`For daily event reward guide, visit is.gd/avg_event`), a blank line, "To visit all other tools of the alliance, go here:", and `is.gd/avg_toolkit`.
- Five items make 10 line breaks. The game's chat dropped the 11th in a test, so the message leaves it unused.
- Rewrite it whenever something members will notice goes live, whether in the data or on the page. Fixes and internal changes don't count.
- On a new day, replace all items and set `date`. On the same day (Philippine time), add to them, and merge or drop the least important ones to stay within the limits.
- Say only what is new, in a few plain words. Members already know the tool.
- When nothing is new, leave it alone. The message shows its date, so it never reads as today's news.
