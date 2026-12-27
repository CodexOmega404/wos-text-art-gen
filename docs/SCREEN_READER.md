# Reading screenshots (Auto Mode)

"What you have" in the SvS Points Planner has two ways (alliance, 27 December 2026): **Auto Mode**, where the player uploads screenshots and confirms the numbers, and **Manual Mode**, where they type them. Numbers count only after the player's yes. They stay editable, and switching ways keeps them.

Screenshots are read in the player's browser by `screen-reader.js`. The page has no server, and nothing is sent anywhere. The code and `data/screen-reader.json` (about 60 KB together) load when the first screenshot is chosen.

## What it reads

| Screen | Numbers |
| --- | --- |
| Backpack, Resources tab | Fire Crystal, Refined Fire Crystal, Fire Crystal Shard |
| Resource & Speedup Summary, Resources tab | Meat, Wood, Coal, Iron, Steel: the Total Resources column |
| Resource & Speedup Summary, Speedup tab | General, Troop Training, Construction, Research, Learning |

Each plan shows only the numbers it uses: `PL_FIELDS` and `RS_FIELDS` in `index.html`. Books of Knowledge, Learning XP and Expert Sigils are on none of these screens, so they are always typed. A new number needs its icon in `data/screen-reader.json`, its kind in `KINDS` (`screen-reader.js`) and a place in those lists. Fire Crystal Shards, Steel and Learning were added on 27 December 2026 and are tested on the samples and on drawn screens, not on a second player's screenshots.

## Samples and the way to each screen

The upload step shows a sample of each screen, and "Where do I find these screens?" shows the way with a red ring around what to tap (alliance, 27 December 2026). `images/sample-*.webp` are the alliance's own screens with every number replaced by a made-up one. `images/find-backpack.webp` is only the game's bottom menu. The rings are drawn by the page (`SHOT_WAY`), so the samples stay clean, and `tools/check_screens.js` checks that the reader reads them.

## How

- The Summary is found by its two row colours and Backpack items by the orange frame. Icons say which row or item it is, not words.
- Digits are compared with shapes taken from the game. A general text reader (Tesseract) was tried first and could not read these screens.
- Speedups are stored in minutes, so hours and minutes are kept. The page also shows them as "20d 5h 30m".

## When in doubt, leave it empty

A number that is not clear stays empty and is marked for the player. These rules are there because a wrong number is worse than none:

- every digit must be a close match and clearly better than the next one;
- K, M and B numbers have exactly two decimals, and counts have a comma every three digits;
- Total Resources can't be lower than Total Items;
- hours stay below 24 and minutes below 60, and each unit word must look like the same word elsewhere;
- something bright right beside a Backpack number may hide a digit, so that number is left out;
- a Summary list narrower than 330 pixels is not read at all;
- two screenshots with different numbers are marked.

Each number is shown under the piece of the screenshot it came from, so the player can compare.

## Tested on 27 December 2026

- The alliance's four game screenshots: all 14 numbers of the fields above are right. Three of them supplied the shapes. The fourth, older and smaller (561 pixels wide), did not.
- Resized and compressed copies, and random numbers put into those screens from cut-out digits: no wrong number. Summary numbers were all read from 561 pixels up. On the Backpack, about 98% were read at 920 pixels, 84% at 736 with compression, and few at 561. The rest were left empty.

Not tested, because there are no screenshots yet:

- the game in any language but English. Numbers and icons should work. Speedups need at least two rows with days, hours and minutes, which teach the unit words; otherwise they stay empty;
- screenshots from an iPhone, an Android phone or a tablet, whose screens have other proportions;
- the Speedup tab with Hrs or Min ticked.

## Checks and new shapes

    node tools/check_screens.js

It draws its own screens, so it shows that the page works, not how well real screenshots are read. Give it a folder with real ones for that. Real screenshots show a player's stock, so keep them out of this public repository.

When the game changes its look, `tools/build_screen_reader.js` makes the shapes again from new screenshots.
