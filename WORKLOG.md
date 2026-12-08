# Work log: Citizens' Assemblies Visual Essay

This file records what was requested and what was built for the visual essay ([story.html](story.html)) and the site around it, in order. Nothing listed here has been committed. Everything is in the working tree.

Related files:
- [STORY_SCRIPT.md](STORY_SCRIPT.md): every word on the story page, in reading order. Kept in sync with each change below.
- [DATA_ISSUES.md](DATA_ISSUES.md): data inconsistencies found along the way.
- [data/research.json](data/research.json): the local research snapshot that the newsstand, case files and "Why this assessment?" panel read.
- [data/screenshot-manifest.csv](data/screenshot-manifest.csv): one row per screenshot asset.

Standing rules for this project:
- Every number is computed from the data.
- Missing data stays visible.
- No invented facts. Inconsistencies go in DATA_ISSUES.md.
- Reduced motion is respected, keyboard access works, and the page works from 360px wide.
- Don't add features that weren't asked for.
- Never use the middle dot character in copy, labels or docs.
- Commit only when asked.

---

## 1. Earlier rounds (before the research brief)

**Requests:**
- Mailbag, credits and news changes.
- The postmark, the $ icon, the directory text and the isotype.
- Bring the bill closer to the shape of a reference image.
- Then a batch of fixes:
  - change the page title
  - add explore buttons to the credits
  - shorten the minority report's scroll length
  - remove the text about process fields (the 12% line)

**Done:** All of the above went into the story's chapter files, `story.css` and `story.html`. The page title is now "Citizens' Assemblies Visual Essay". The Credits section ends with "Explore the rest of the site" buttons for the Map, About and Resources pages.

---

## 2. Research brief: newsstand, case files, "Why this assessment?"

**Request (pasted brief):** extend the essay with three connected scenes, after researching them from the private research tracker.
1. A searchable, filterable **media newsstand** of screenshot cards. Each card opens an accessible detail dialog with the headline, summary, publication, date, original link and a "What happened next?" button.
2. **Case files**: each shows the recommendations, the public response and the follow-through on a dated timeline, with expandable evidence and contrasting outcomes.
3. A **"Why this assessment?"** explanation attached to the existing impact assessment. It reuses the rubric and gives no composite score.

The brief also set the research rules:
- Keep publication dates separate from event dates.
- Classify every source.
- Save in batches.
- Log searches, barriers, contradictions and next leads.
- Never fabricate.
- Use a text card when a page can't be captured.
- Keep acceptance, promised funding, appropriated funding and implementation as separate findings.
- "No coverage found does not mean no impact."
- Use a local data snapshot; never make the private sheet public.

### Research (written to the research tracker through the Google Sheets connector)
- **All 46 assemblies** have a first pass, with the searches run, a coverage note, a next lead and the date last checked. 9 discrepancy notes were added.
- **Sources up to SRC-0191.** Each has a type, a publication date and an event date (kept separate), a summary and a review status. PDFs and Google Drive files that couldn't be read are marked "Not reviewed" or "Inaccessible", each with a next step.
- **22 outcome claims** (CLM-0001 to CLM-0022). Each has a status, the responsible authority, its sources, a causal limitation and counter-evidence. All are set to "Pending review" for the owner.
- **82 screenshot rows:**
  - 73 captured, visually checked and approved
  - 7 inaccessible, shown as text cards: 3 paywalls, 1 CAPTCHA (not bypassed), 2 pop-ups that stayed after a retake, 1 redirect to a homepage
  - 2 PDFs, cited as text
- Before writing, three data defects were fixed: an "[object Object]" author placeholder, an HTML entity in an author name, and "the The" in 9 image descriptions.
- Every write was read back at its boundary rows. The update log is in the temporary research folder (`sync_log.txt`).
- The master dataset sheet was not changed, and no sharing settings were changed.

### Built
- **`data/research.json`**: the snapshot, as of Dec 7, 2026. It holds 46 assemblies, 101 sources (79 on the newsstand), 22 claims and 8 cases.
- **`assets/press/`**: 73 new screenshots, 960 x 667 WebP, named `assembly-id__source-id__publisher__date-or-undated__hero.webp`. The original 6 JPGs are kept for the chapter 8 collage.
- **`data/screenshot-manifest.csv`**: the screenshot list, one row per asset.
- **`story/js/research.js`** (new module), wired in through `main.js`. Wide steps hide the graphic on phones.
  - **Newsstand:**
    - Search plus filters for assembly, year (including "Undated"), topic and source type.
    - Gallery and "By date" views, in pages of 12 with "Show more".
    - A live result count.
    - An empty state showing the assembly's coverage note and searches, plus "No coverage found does not mean no impact."
    - A card dialog with the full alt text and a "What happened next?" button.
  - **Case files** for 8 assemblies with different outcomes, from "Adopted by voters" to "No reply found". Each has:
    - a status chip
    - the headline next to what the evidence shows
    - a dated timeline with evidence drop-downs, including "What this does not show"
    - unresolved discrepancies
  - **"Why this assessment?"**: an expandable panel in the impact step, with a menu covering any of the 46 assemblies. It shows:
    - why the assembly is in its pile
    - a stage table (Promised / Documented)
    - the research claims with their limits
    - what remains uncertain
    - the line "There is no score."
- **DATA_ISSUES.md** gained three sections:
  - research tracker vs dataset: 4 tracker assemblies missing from the CSV, the unnamed Richmond row, ASM-002 possibly duplicating Culver City's July 2026 session, and a possible missing Maplewood, MN assembly from 2018
  - sources that disagree with each other
  - pages that could not be captured

### Still unresolved
- Many final-report PDFs and Google Drive files are unread.
- Raleigh's council response rests on a machine-written summary.
- Fort Collins' second reading is unconfirmed.
- The Los Angeles council file is unread.
- 3 of Culver City's 42 response labels couldn't be recovered.
- Statewide proposals can't show results before the 2027 sessions.
- Member and recommendation counts conflict across sources for Lexington, Akron, Snohomish, Hunter, Deschutes, Eugene and the Oregon COVID pilot.

---

## 3. Site navigation, footer and copy changes

**Requests:**
- Add "Last updated December 2026" at the bottom of the story page.
- Add the story to every page's nav bar as "Visual Essay".
- Add a section on the home page to highlight it.
- Remove the newsstand's screenshot and snapshot note.
- Retitle "8 assemblies, 8 different endings" as "What are the impacts of assemblies?".
- Replace its intro with a note that the results are preliminary (WIP).
- Cut the ending card down to one sentence.

**Done:**
- The nav on [index.html](index.html), [about.html](about.html), [resources.html](resources.html) and [story.html](story.html) reads Map, Visual Essay, About, Resources. On phones it wraps onto two lines.
- The story page has the site footer: "Last updated December 2026", plus About, Resources and Contact.
- The home page has a card under the logo: "New: Visual Essay", **Citizens' Assemblies Visual Essay**, a one-line summary and a "Read the visual essay →" button. Styles are in `styles.css`.
- The newsstand note is removed.
- The impacts section is titled "What are the impacts of assemblies?", and its paragraph reads "The results for this section are preliminary. WIP!"
- The ending card reads only "This is what we know about Citizens' Assemblies in the U.S." The trail buttons, counts and dot key are gone, and `story/js/ch10-ending.js` was deleted (the deletion is staged in git).

---

## 4. Meeting-format icons (chapter 5)

**Requests:**
- "Half human/computer is not right anymore, and why are there double computers?"
- Then: hybrid should be split in half and combined.

**Done (in `story.css`):**
- In person: a person (unchanged).
- Online: a single screen with a person on it. This replaced the two computers.
- Hybrid: one icon split down the middle, half a person on the left and half a computer screen on the right. The screen's stand sits on the split line.

---

## 5. State map labels and key (opening)

**Request:** some hex labels were overlapping; use a key with the colour and assembly counts instead.

**Done (in `story/js/ch0-opening.js` and `story.css`):**
- Each state hex now shows only its letters. National and multi-state assemblies show as "US".
- The key lists each colour with its states and counts, for example "3–5: CA 5, OR 5, OH 4, CO 3, MN 3, US 3", plus "US = national or multi-state".
- The map reserves the key's real height, so the key never covers it on phones.

---

## 6. The ending animation

**Requests:**
- The letters should re-form the hex map of America, like the opening.
- Then: the letters should turn into the hexagons, without repeating the opening's scatter.

**Done (in `story/js/main.js`, `ch0-opening.js`, `units.js` and `story.css`):**
1. Every envelope flies to a free honeycomb cell near its state.
2. Each envelope then turns into a hexagon in that cell's colour.
3. The rest of the US honeycomb fades in outward from those letter-hexagons.
4. The letters fade out over hexes of the same colour.

With reduced motion turned on, the finished map just appears. Scrolling back up returns to the previous step normally.

---

## 7. "So, what are citizens' assemblies?" and taxonomy placeholder

**Request:**
- Replace the opening video placeholder with an animated explanation, quoting the six "How It Works" points from the Democracy Institute at The Ohio State University (https://democracyinstitute.osu.edu/citizens-assembly), with credit.
- Link to Wikipedia and Participedia.
- Add a taxonomy placeholder section that lists the other names and variations of deliberative mini-publics.

**Done (new `story/js/ch0-what.js`, plus `story.html` and `story.css`):**
- **Step `what`:** "So, what are citizens' assemblies?" Six numbered hexagons pop in around a centre hexagon reading "Citizens' Assembly".
- **Steps `how-1` to `how-6`:** each card quotes one point verbatim, as provided, with a linked credit line. That part's hexagon lights up, and the centre plays a small pictogram animation:
  - a lottery of dots
  - a question mark drawn on a page
  - an open book
  - two speech bubbles
  - a report with a check mark
  - a reply arrow
- The last card links to [Wikipedia](https://en.wikipedia.org/wiki/Citizens%27_assembly) and [Participedia](https://participedia.net/method/citizens-assembly).
- **Step `taxonomy`:** the list of other names (citizens' jury, citizens' panel, people's panel, people's jury, policy jury, consensus conference, citizens' convention, plus forums and civic assemblies), a note that the project looks at the broad concept, and a "Taxonomy of citizens' assemblies (coming soon)" box.
- Credits now say that "How it works" is quoted from the Democracy Institute page.
- The quotes were not checked against the live Ohio State page. Please confirm the wording before publishing.

---

## Testing

Each round was checked with headless Chrome at 1440 x 900 and 390 x 844, with reduced motion emulated:
- the newsstand
- the case files and focus moving to the case title
- the "Why this assessment?" panel
- the opening map
- the format icons
- the ending (frames captured partway through the animation)
- the new explanation steps
- the home page

The last runs reported no exceptions.

## Note on temporary files

The research scripts, the raw captures, the tracker write payloads and `sync_log.txt` live in this session's temporary scratchpad (`/private/tmp/claude-501/s/109270558290/scratchpad/research/`). A reboot or cleanup can delete them. The durable results are in the research tracker, `data/research.json`, `data/screenshot-manifest.csv` and `assets/press/`.
