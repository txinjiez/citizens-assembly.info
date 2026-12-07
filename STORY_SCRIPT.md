# The Invitation: story script

All the words in the story, in reading order. Edit the text directly, and write suggestions in
the `> Notes:` lines. Tell me when you're done and I'll update the story to match.

**How to read this file**
- `{like this}` is a number or name the page calculates from the tracker. Move it around or
  delete it, but don't type a number in its place. The value it shows today (with the default
  picks: Connecticut, Akron Housing, Culver City budget) is in grey after it, like this: `{n}` *(43)*.
  If you want a new number, describe it in a note and I'll compute it.
- *Graphic:* lines describe what the picture does at that step. They aren't shown to readers;
  edit them if you want the graphic to change.
- Buttons are written as `[Button text]`.
- The short questions on the envelopes live in [data/questions.json](data/questions.json), and
  the preset picks in [data/presets.json](data/presets.json). Edit those files directly.

> General notes:

**See another assembly:** the steps that zoom into one assembly (`mail-guess`, `mail-lottery`, `seat-open`, `pay-guess`, `cal-open`) have a menu under the card text: **See another assembly** · *Default: `{lead}`* plus every assembly that has the data for that step.

---

## 0 · Opening

### Step `open`
*Graphic:* scattered, drifting hexagons in the site's colours.

**Kicker:** Data Visualization Essay

**Headline:** Across the United States, residents receive invitations to help decide a public question through a Citizens' Assembly.

**Hint:** Scroll ↓

> Notes:

### Step `honeycomb`
*Graphic:* the hexagons settle into a US honeycomb map; each state shows its number of assemblies.

The tracker lists `{n}` *(43)* assemblies from `{yearMin}` *(2017)* to `{yearMax}` *(2027)*: `{nLocal}` *(40)* in `{nStates}` *(18)* states and `{nNational}` *(3)* national or multi-state.

> Notes:

### Step `media0`
*Graphic:* map stays.

**Placeholder:** Opening video
**Placeholder:** Types of assemblies (coming soon)

> Notes:

### Step `scatter`
*Graphic:* hexagons fade; envelopes fly out of their states onto a table.

Each of these is an invitation. Click one to learn more.

> Notes:

---

## 1 · The mailbox

### Step `mailbox`
*Graphic:* 43 envelopes scattered on the table.

**Kicker:** 1 · The mailbox

Each envelope represents one assembly.

*Small note:* Envelopes paraphrase original mandates and questions.

> Notes:

### Step `examples`
*Graphic:* four envelopes come forward (Hughes, Snohomish, Connecticut, Culver City budget); the rest dim.

The topics could be any issue. Here are some examples:

> Notes:

### Step `tap`
*Graphic:* back to the full table.

Tap any envelope to open it.

> Notes:

---

## 2 · Choose your invitations

### Step `choose`
*Graphic:* the table; picked envelopes get a coloured stamp and outline.

**Kicker:** 2 · Choose your invitations

Pick two or three envelopes to follow. Their stamps stay with you to the end.

`[Same issue, different places]` `[Same organizer, different questions]` `[Different ties to government]`

*(Then the list of current picks, each with an × to remove it.)*
*If nothing is picked:* No picks yet: the story will choose examples for you.

*Small note:* Tap envelopes on the table to add or swap. We started you with three.

> Notes:

---

## 3 · The mailbox: who gets invited?

### Step `mail-open`
*Graphic:* every assembly as a hexagon on one scale of invitations mailed (log scale); your picks are labelled; missing ones in a "?" pile.

**Kicker:** 3 · The mailbox: who gets invited?

`{mailLeadName}` *(Connecticut ’26)* mailed `{mailLeadSent}` *(222,060)* invitations.

Across the `{sentN}` *(16)* assemblies that record it, mailings ranged from `{sentMin}` *(3,000)* to `{sentMax}` *(222,060)* invitations.

> Notes:

### Step `mail-guess`
*Graphic:* before you guess, a big "?" and "letters for one seat". After [Reveal], a grid of letter marks: filled marks are the real number, outlined marks are your guess.

Guess first: how many letters did `{perSeatName}` *(Connecticut ’26)* mail for each seat it filled?

*(Slider, then)* `[Reveal]`

*After reveal:* About `{perSeatValue}` *(2,495)* letters per seat.

> Notes:

### Step `mail-scale`
*Graphic:* every assembly as a hexagon on one scale; missing ones in a "?" pile; your guess as a dashed line.

Across the `{perSeatN}` *(11)* assemblies that record both, it took from `{perSeatMin}` *(233)* to `{perSeatMax}` *(2,495)* letters to fill a seat.

`[Letters per seat]` `[Letters sent]` `[Share who said yes]`

> Notes:

### Step `mail-funnel`
*Graphic:* your picks side by side: Mailed → Said yes → Seated, one mark = 100 people or letters.

Most letters go unanswered: the median yes rate is `{replyMedian}` *(3%)* (`{replyN}` *(6)* assemblies report it).

> Notes:

### Step `mail-lottery`
*Graphic:* dots for everyone who said yes; the lottery lights some up and moves them into the seats.

A lottery then draws `{lotterySeats}` *(89)* seats from the `{lotteryPool}` *(1,507)* people in `{lotteryName}` *(Connecticut ’26)* who said yes.

`[Draw again]`

> Notes:

---

## 4 · The seat: who participates?

### Step `seat-open`
*Graphic:* the lead assembly as a honeycomb of seats; outlined seats were planned but not filled.

**Kicker:** 4 · The seat: who participates?

`{seatLeadName}` *(Connecticut ’26)* seated `{seatLeadCount}` *(89)* residents. Outlined seats were planned but not filled.

> Notes:

### Step `seat-compare`
*Graphic:* your picks' rooms side by side, same seat size; label under each: "`{seated}` of `{planned}` seats".

Your picks, side by side. One hexagon is one seat.

> Notes:

### Step `seat-all`
*Graphic:* every assembly on a scale of people seated, with a "?" pile.

Rooms range from `{seatMin}` *(18)* to `{seatMax}` *(94)* people. `{seatMissing}` *(18)* assemblies don't record a final count.

> Notes:

### Step `pay-guess`
*Graphic:* before you guess, "$?" and "for one seat". After [Reveal], two stacks of $100 bills: actual and your guess.

Guess first: what did a seat at `{payLeadName}` *(Connecticut ’26)* pay?

*(Slider, then)* `[Reveal]`

*After reveal:* It paid `{payLeadValue}` *($1,200)*.

> Notes:

### Step `pay-scale`
*Graphic:* every assembly on a pay scale, with a "?" pile and your guess as a dashed line.

Pay runs from `{payMin}` *($100)* to `{payMax}` *($1,800)*.

*Small note:* Hourly rates count only where total hours are known (`{payDerived}` *(2)* converted, `{payHourlyOnly}` *(0)* left out).

> Notes:

### Step `seat-method`
*Graphic:* assemblies sorted into piles by selection method.

Here are some examples of public events around selecting assembly participants through civic lottery.

**Placeholder:** Public lottery events (coming soon)

*Small note:* **Civic lottery:** invitations go to randomly chosen households. From the people who say yes, a second random draw picks a group that reflects the community, for example by age, gender, race and neighborhood. *(Draft definition: edit freely.)*

> Notes:

---

## 5 · The calendar: what does it ask of people?

### Step `cal-open`
*Graphic:* month calendars from the lead assembly's first meeting to its last. The first and last meeting days are filled in its stamp colour; the days between are shaded. Key: "first and last meeting · the other `{n}` meeting days fall in this span; the tracker doesn't record which".

**Kicker:** 5 · The calendar: what does it ask of people?

`{calLeadName}` *(Connecticut ’26)* met on `{calLeadDays}` *(8)* days, `{calLeadHours}` *(42 hours in all)*.

> Notes:

### Step `cal-all`
*Graphic:* a row of icons per assembly, longest first (isotype): a calendar page per meeting day or week, a clock per hour. Striped = hybrid, pale = online; "?" pile. On small screens one clock can stand for 2, 5 or 10 hours; the key says which.

From `{daysMin}` *(1)* to `{daysMax}` *(15)* meeting days, and `{hoursMin}` *(6)* to `{hoursMax}` *(90)* hours.

`[Days]` `[Hours]` `[Weeks start to end]`

> Notes:

### Step `cal-format`
*Graphic:* assemblies sorted into piles by meeting format.

`{fmtIn}` *(18)* met in person, `{fmtHybrid}` *(5)* hybrid and `{fmtOnline}` *(2)* online.

> Notes:

---

## 6 · The table: how do people decide?

### Step `dec-threshold`
*Graphic:* every assembly on a scale of support needed (50%–100%), with a "?" pile.

**Kicker:** 6 · The table: how do people decide?

To pass, a recommendation needed between `{thrMin}` *(66%)* and `{thrMax}` *(90%)* support. Only `{thrN}` *(12)* assemblies record a threshold.

> Notes:

### Step `dec-gaps`
*Graphic:* one row per process field, one column per assembly; filled dot = recorded.

On average, only `{procPct}` *(12%)* of the process fields are filled in.

*Small note:* What to collect next:
*(The 4 emptiest fields, calculated. Today: How experts were chosen (0 of 43 so far) · Facilitators (0 of 43) · Participant survey (3 of 43) · Experts heard (5 of 43).)*

> Notes:

---

## 7 · The report: what did the citizens come up with?

### Step `rep-sprawl`
*Graphic:* report booklets scattered on the table (tap to open); two "?" piles: no report yet, no report found.

**Kicker:** 7 · The report: what did the citizens come up with?

`{repN}` *(30)* assemblies have a final report on file. Tap one to read it.

*Small note:* Covers show each report's first page; plain covers are placeholders where we don't have the file yet.

> Notes:

### Step `rep-recs`
*Graphic:* one row per assembly, one tick per recommendation; "?" pile.

Reports range from `{recMin}` *(3)* to `{recMax}` *(42)* recommendations, where the count is recorded (`{recN}` *(12)* assemblies).

> Notes:

### Step `rep-minority`
*Graphic:* booklets sorted into three piles: minority report / none / not recorded.

`{minorityYes}` *(5)* assemblies record a minority report; `{votesN}` *(5)* publish final vote results.

> Notes:

---

## 8 · In the news

### Step `media`
*Graphic:* a collage of press clippings. Screenshots from [data/media.json](data/media.json) are large tiles, each captioned "`{outlet}` · `{name}` · `{date}`" and linked where a URL is known. Tracker links without a screenshot sit in a small strip below, labelled "Linked in the tracker, screenshot to come".

**Kicker:** 8 · In the news

What is the media saying about specific assemblies?

*Small note:* This is non-exhaustive.

> Notes:

---

## 9 · The reply: what comes back? (placeholder)

### Step `impact`
*Graphic:* return letters sorted into five piles (see the pile names below).

**Kicker:** 9 · The reply: what comes back?

`{replyOnRecord}` *(4)* assemblies have a documented government response. The other piles show why a reply is missing.

*(Calculated list. Today: Culver City ’26: 30 accepted of 42 · Akron ’26: 9 accepted of 9.)*

**Placeholder:** Impact barometer (coming soon)

> Notes:

---

## 10 · Back to the table

### Step `end`
*Graphic:* the opening table again; each envelope carries five trail dots.

**Kicker:** Back to the table

Every invitation leaves a trail. Here is how many assemblies `{trailVerb}` each stage.
*(`{trailVerb}` changes with the buttons: "have a recorded plan for" / "have documented" / "leave unknown".)*

`[What was promised]` `[What was documented]` `[What remains unknown]`

*(Then a count per stage. Today, documented: Participation 25 · Deliberation 22 · Recommendations 30 · Response 4 · Documented action 0.)*

*Small note:* Dots on each envelope, left to right: participation, deliberation, recommendations, response, documented action. "Promised" means the tracker records a plan: a target size, scheduled dates, a mandate or a government sponsor.

> Notes:

---

## 11 · Credits

**Heading:** Credits

Created by Tina Zeng.

Dataset: US Citizens' Assemblies tracker *(links to the Google Sheet)*. Every number on this page is calculated from it when the page loads.

*Small note:* Envelopes, seats, letters and reports are illustrations built from tracker fields, not reproductions of real documents, except the report covers and letters marked as real. Short questions are editorial paraphrases.

> Notes:

---

## Labels inside the graphics

Shorter text drawn on the pictures. Edit any of it here too.

**When a reader's picks lack a number** (appears under a card):
None of your picks records this, so here is `{name}`.

**Assembly names in labels:** place plus year, e.g. "Connecticut ’26", "Culver City ’26".

**Map key (opening):** Assemblies per state · None tracked · 1 · 2 · 3–5 · 6+ · the national hexagon is labelled "US-wide".

**Envelopes** (design from the Oakland mockup, `media/envelope/`): `{place}` · `{year}` postmark · stamp (assembly artwork from [data/stamps.json](data/stamps.json), otherwise a hexagon with ★ ★ ★ `{PLACE}` `{year}`) · `{short question}` · a short rule, then `{full assembly name}` · if the question is missing: Question not recorded

**Envelope pop-up:**
- Status chip (e.g. Completed) · if missing: Status not recorded
- Mandate · if missing: No mandate recorded in the tracker.
- Convened by · Government sponsor · Dates · Authority · if missing: Not recorded
- `[Website ↗]` `[Final report ↗]`
- If the report link is broken: The tracker's report link is incomplete, so it is not linked here.
- If a real letter exists: tag on the envelope "Real letter" · `[See the real letter ↻]` · back side: The real invitation · `{source}` · `[Back to the summary ↻]` · if the image is missing: Letter image not found

**"?" piles:** each pile is labelled "? `{count}` …" plus:
- Mailbox: missing letters or seats · not recorded · missing letters or replies
- Seat: final count not recorded · pay not recorded · method not recorded
- Calendar: not recorded · format not recorded
- Decision: threshold not recorded
- Report: no report yet · no report found · count not recorded · not recorded

**Axis titles:**
- Letters mailed per seat filled (log scale)
- Invitations mailed (log scale)
- Share of letters that got a yes
- Residents seated
- Total paid per participant
- Support needed to adopt a recommendation

**Legends and stage labels:**
- One mark = `{n}` letters. Filled: `{actual}` actual · Outlined: `{guess}` your guess
- Mailed: · Said yes: · Seated: (with "(at least)" when the tracker says "200+")
- One mark = 100 people or letters
- Said yes: `{n}` · Seats: `{n}` · One dot = `{n}` people
- Your guess: `{value}` · Actual: `{value}` · One bill = $100
- Month names, S M T W T F S, first and last meeting
- One page = one meeting day · One clock = one hour of meetings (or `{n}` hours) · One page = one calendar week, first meeting to last
- One mark = one recommendation
- `{count}` of `{total}` (on gap-matrix rows)

**Group names:**
- Selection method: shown as typed in the tracker (Civic lottery, Stratified random selection, Random selection), plus "method not recorded"
- Support rows: Travel reimbursement · Childcare · Accessibility accommodations · Languages supported
- Format: in person · hybrid · online · format not recorded
- Process rows: Approval threshold · Experts heard · How experts were chosen · Facilitators · Briefing materials public · Digital tools · Public input · Participant survey · Final vote results
- Minority report: record a minority report · record none · not recorded
- Reply piles: reply on record · not yet due · paused · not found in reviewed sources · not researched
- Trail stages: Participation · Deliberation · Recommendations · Response · Documented action

**Press clippings:** `{outlet}` · `{name}` · `{date}` (screenshots) · `{outlet website}` · `{name}` (links without a screenshot) · strip label: Linked in the tracker, screenshot to come

> Notes on labels:
