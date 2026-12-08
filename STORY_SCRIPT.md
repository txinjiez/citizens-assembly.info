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

**Site navigation:** every page's top bar links to this page as **Visual Essay** (Map, Visual Essay, About, Resources). The home page has a card under the logo: "New: Visual Essay", **Citizens' Assemblies Visual Essay**, "A scrolling story built from this directory's data: who gets invited, who takes part, how long assemblies meet, how they decide, what they recommend, and what happens next." `[Read the visual essay →]`

> General notes:

**See another assembly:** the steps that zoom into one assembly (`mail-guess`, `mail-lottery`, `seat-open`, `pay-guess`, `cal-open`) have a menu under the card text: **See another assembly**, *Default: `{lead}`* plus every assembly that has the data for that step.

---

## 0 Opening

### Step `open`
*Graphic:* scattered, drifting hexagons in the site's colours.

**Kicker:** Data Visualization Essay

**Headline:** Across the United States, residents receive invitations to help decide a public question through a Citizens' Assembly.

**Hint:** Scroll ↓

> Notes:

### Step `honeycomb`
*Graphic:* the hexagons settle into a US honeycomb map. Each hex shows only its state's letters ("US" for national or multi-state). A key in the corner gives each colour, then the states in it with their counts, e.g. "6+ WI 6", "3–5 CA 5, OR 5, OH 4, CO 3, MN 3, US 3", and the line "US = national or multi-state".

The [Citizens' Assembly Directory](index.html) *(links to the homepage)* tracks `{n}` *(43)* assemblies from `{yearMin}` *(2017)* to `{yearMax}` *(2027)*.

`{nLocal}` *(40)* in `{nStates}` *(18)* states and `{nNational}` *(3)* national or multi-state.

> Notes:

### Step `what`
*Graphic:* the map gives way to a honeycomb flower: a centre hexagon reading "Citizens' Assembly" and six numbered hexagons around it, which pop in one after another (Random Selection, Clear Mandate, Time to Learn, Facilitated Deliberation, Independent Recommendations, Public Accountability).

**Kicker:** What is a citizens' assembly?

## So, what are citizens' assemblies?

The Democracy Institute at The Ohio State University describes how a citizens' assembly works in six parts.

> Notes:

### Step `how-1`
*Graphic:* hexagon 1 lights up in colour (earlier ones stay lightly tinted) and the centre shows a small animation: 16 dots; four light up one by one (a lottery).

**Kicker:** How it works, 1 of 6

**1 Random Selection**

> "Members are chosen via a “democratic lottery” (i.e., sortition) to reflect community diversity (on criteria such as age, gender, geography, socio-economics), reaching past the ‘usual suspects’ of public engagement. Assembly size varies, with usually between 36-60 participants"

*Cite:* From Citizens' Assembly, Democracy Institute, The Ohio State University *(links to https://democracyinstitute.osu.edu/citizens-assembly)*

> Notes:

### Step `how-2`
*Graphic:* hexagon 2 lights up in colour (earlier ones stay lightly tinted) and the centre shows a small animation: a page; a question mark draws itself on it.

**Kicker:** How it works, 2 of 6

**2 Clear Mandate**

> "The mandating body (governmental) defines a specific policy question or contentious public problem to address."

*Cite:* From Citizens' Assembly, Democracy Institute, The Ohio State University *(links to https://democracyinstitute.osu.edu/citizens-assembly)*

> Notes:

### Step `how-3`
*Graphic:* hexagon 3 lights up in colour (earlier ones stay lightly tinted) and the centre shows a small animation: an open book; its lines draw in.

**Kicker:** How it works, 3 of 6

**3 Time to Learn**

> "Participants meet over several sessions (e.g. six day-long meetings across several months) to consider and reason together. They receive balanced information from experts, community stakeholders and those with lived experience and can request additional information."

*Cite:* From Citizens' Assembly, Democracy Institute, The Ohio State University *(links to https://democracyinstitute.osu.edu/citizens-assembly)*

> Notes:

### Step `how-4`
*Graphic:* hexagon 4 lights up in colour (earlier ones stay lightly tinted) and the centre shows a small animation: two speech bubbles appear in turn.

**Kicker:** How it works, 4 of 6

**4 Facilitated Deliberation**

> "Skilled, independent deliberative facilitation fosters active listening and respectful exchange with all voices being heard as collective intelligence emerges."

*Cite:* From Citizens' Assembly, Democracy Institute, The Ohio State University *(links to https://democracyinstitute.osu.edu/citizens-assembly)*

> Notes:

### Step `how-5`
*Graphic:* hexagon 5 lights up in colour (earlier ones stay lightly tinted) and the centre shows a small animation: a report; its lines draw in, then a check mark.

**Kicker:** How it works, 5 of 6

**5 Independent Recommendations**

> "Participants develop recommendations based on considered judgment and prepare a final report of all recommendations with rough consensus."

*Cite:* From Citizens' Assembly, Democracy Institute, The Ohio State University *(links to https://democracyinstitute.osu.edu/citizens-assembly)*

> Notes:

### Step `how-6`
*Graphic:* hexagon 6 lights up in colour (earlier ones stay lightly tinted) and the centre shows a small animation: a letter with a return arrow spinning in.

**Kicker:** How it works, 6 of 6

**6 Public Accountability**

> "A clear plan or time-frame for the mandating body to absorb and respond to final recommendations ensures the process has meaningful policy impact."

*Cite:* From Citizens' Assembly, Democracy Institute, The Ohio State University *(links to https://democracyinstitute.osu.edu/citizens-assembly)*

*Small note:* Learn more: Citizens' assembly on Wikipedia ↗ and Citizens' assembly on Participedia ↗ *(links to https://en.wikipedia.org/wiki/Citizens%27_assembly and https://participedia.net/method/citizens-assembly)*

> Notes:

### Step `taxonomy`
*Graphic:* all six hexagons in full colour around the centre.

**Kicker:** Taxonomy of citizens' assemblies

Other names and variations of deliberative mini-publics include citizens' jury, citizens' panel, people's panel, people's jury, policy jury, consensus conference and citizens' convention. Other types include forums and civic assemblies.

For the purposes of this project, we look at the broad concept of citizens' assemblies.

**Placeholder:** Taxonomy of citizens' assemblies (coming soon)

> Notes:


---

## 1 The mailbox

### Step `mailbox`
*Graphic:* the map fades and the envelopes fly into a 3D curbside mailbox (flag up). Clicking the mailbox, or the button, makes it wiggle, drops the door open and lowers the flag; then the envelopes pop out of the door one by one, arc up and land on the table, and the mailbox steps aside under the table. [Put them back] arcs them back into the door before it closes. The button then reads [Put them back], which closes it again.

**Kicker:** 1 The Mailbox

Each envelope represents one assembly.

Click on an invitation to learn more.

`[Open the mailbox]` / `[Put them back]`

*Label under the closed mailbox:* Click the mailbox to open it

*Small note:* Envelopes paraphrase original mandates and questions.

*Legend (red postmark icon):* A red postmark means you can view the official invitation letter.

> Notes:


### Step `examples`
*Graphic:* four envelopes come forward (Hughes, Snohomish, Connecticut, Culver City budget); the rest dim.

The topics could be any issue. Here are some examples:

> Notes:


---

## 2 Choose your invitations

### Step `choose`
*Graphic:* the table; picked envelopes get a coloured stamp and outline.

**Kicker:** 2 Choose your invitations

Pick two or three envelopes to follow. Their stamps stay with you to the end.

`[Same issue, different places]` `[Same organizer, different questions]` `[Different ties to government]`

*(Then the list of current picks, each with an × to remove it.)*
*If nothing is picked:* No picks yet: the story will choose examples for you.

*Small note:* Tap envelopes on the table to add or swap. We started you with three.

> Notes:

---

## 3 The mailbox: who gets invited?

### Step `mail-open`
*Graphic:* every assembly as a small envelope on one scale of invitations mailed (log scale); your picks get a coloured outline and stamp and are labelled; missing ones in a "?" pile.

`{mailLeadName}` *(Connecticut ’26)* mailed `{mailLeadSent}` *(222,060)* invitations.

Across the `{sentN}` *(16)* assemblies that record it, mailings ranged from `{sentMin}` *(3,000)* to `{sentMax}` *(222,060)* invitations.

> Notes:

### Step `mail-guess`
*Graphic:* before you guess, the assembly's envelope, a mailbag and a pile of envelopes, with the hint "Drag envelopes into the bag, or use the counter". Each envelope dragged in (or each click on the pile or the + button) moves the counter one step up 1, 2, 5, 10, 20, 50, 100 … 10,000; the bag shows the number and fills up. After [Open the mailbag], the actual number of letters fills the screen as a grid of marks: filled marks are the real number, outlined marks are your guess. Changing the counter afterwards closes the bag again.

Guess first: how many letters did `{perSeatName}` *(Connecticut ’26)* mail for each seat it filled?

*(Counter: [−] `{guess}` letters [+], then)* `[Open the mailbag]`

*After opening:* About `{perSeatValue}` *(2,495)* letters per seat.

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

## 4 The seat: who participates?

### Step `seat-open`
*Graphic:* the lead assembly as a honeycomb of seats; outlined seats were planned but not filled.

**Kicker:** 4 The seat: who participates?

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

*(Counter: [−] `{guess}` letters [+], then)* `[Open the mailbag]`

*After opening:* It paid `{payLeadValue}` *($1,200)*.

> Notes:

### Step `pay-scale`
*Graphic:* every assembly as a $ sign on a pay scale, with a "?" pile and your guess as a dashed line.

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

## 5 The calendar: what does it ask of people?

### Step `cal-open`
*Graphic:* month calendars covering the months the assembly met, with each official session date filled in its stamp colour. Dates come from [data/sessions.json](data/sessions.json) (final reports and official announcements). Where only some dates were found, the days between the first and last known meeting are shaded. Key: "meeting day" or "confirmed meeting day; `{n}` more meeting days fall in this span; dates not found", then "Dates from `{source}`".

**Kicker:** 5 The calendar: what does it ask of people?

`{calLeadName}` *(Connecticut ’26)* met on `{calLeadDays}` *(8)* days, `{calLeadHours}` *(42 hours in all)*.

> Notes:

### Step `cal-all`
*Graphic:* a row of icons per assembly, longest first (isotype): a calendar page per meeting day or week, a clock per hour. Striped = hybrid, pale = online; "?" pile. On small screens one clock can stand for 2, 5 or 10 hours; the key says which.

From `{daysMin}` *(1)* to `{daysMax}` *(15)* meeting days, and `{hoursMin}` *(6)* to `{hoursMax}` *(90)* hours.

`[Days]` `[Hours]` `[Weeks start to end]`

> Notes:

### Step `cal-format`
*Graphic:* assemblies sorted into piles by meeting format, as isotype: a person for in person, a person on a screen for online, and one icon split down the middle for hybrid: the left half a person, the right half a computer. Not recorded stays a "?" pile.

`{fmtIn}` *(18)* met in person, `{fmtHybrid}` *(5)* hybrid and `{fmtOnline}` *(2)* online.

> Notes:

---

## 6 The table: how do people decide?

### Step `dec-threshold`
*Graphic:* every assembly on a scale of support needed (50%–100%), with a "?" pile.

**Kicker:** 6 The table: how do people decide?

To pass, a recommendation needed between `{thrMin}` *(66%)* and `{thrMax}` *(90%)* support. Only `{thrN}` *(12)* assemblies record a threshold.

> Notes:

---

## 7 The report: what did the citizens come up with?

### Step `rep-sprawl`
*Graphic:* report booklets scattered on the table (tap to open); two "?" piles: no report yet, no report found.

**Kicker:** 7 The report: what did the citizens come up with?

`{repN}` *(30)* assemblies have a final report on file. Tap one to read it.

*Small note:* Covers show each report's first page; plain covers are placeholders where we don't have the file yet.

> Notes:

### Step `rep-recs`
*Graphic:* one row per assembly, one rolled paper bill standing upright per recommendation (isotype; on small screens one bill can stand for 5); "?" pile. Key: One bill = one recommendation.

Reports range from `{recMin}` *(3)* to `{recMax}` *(42)* recommendations, where the count is recorded (`{recN}` *(12)* assemblies).

> Notes:

### Step `rep-minority`
*Graphic:* booklets sorted into three small piles across the top (minority report / none / not recorded). Below, a framed excerpt of the minority report page from each assembly that has one, captioned `{name}`, final report p. `{page}`, with a one-line note; each links to the report page. Cambridge shows a placeholder: its report is not published yet. Excerpts are listed in [data/minority.json](data/minority.json).

`{minorityYes}` *(5)* assemblies record a minority report; `{votesN}` *(5)* publish final vote results.

> Notes:

---

## 8 In the news

### Step `media`
*Graphic:* a collage of press clippings. Screenshots from [data/media.json](data/media.json) are large tiles, each captioned "`{outlet}`, `{name}`, `{date}`" and linked where a URL is known. Every screenshot links to its article.

**Kicker:** 8 In the news

What is the media saying about specific assemblies?

> Notes:

---

### Step `newsstand`
*Graphic:* none. The card fills the screen (on phones the graphic behind it fades out). All values come from [data/research.json](data/research.json), a local snapshot exported from the research tracker. It is not live.

**Kicker:** The newsstand

## Every story found, from `{nsOutlets}` *(54)* outlets

`{nsItems}` *(79)* news stories, columns and official posts about `{nsAsm}` *(25)* of the `{nsTracked}` *(46)* assemblies in the research tracker. More coverage does not mean more success.

Filters: **Search** (headline, outlet or summary), **Assembly** (every tracker assembly, with its count or "none found"), **Year** (including "Undated"), **Topic**, **Source type**.
`[Gallery]` `[By date]` `[Clear filters]`

*(Live count line, e.g. "Showing 12 of 79.")* `[Show more (N left)]`

Each card shows the screenshot, outlet, date and headline. When a paywall, bot check, pop-up or redirect blocked the page, a text card stands in: outlet, headline, "No screenshot: paywall" (or "bot check", "pop-up blocked the page", "page redirected").

**When a filter finds nothing for an assembly:** "No coverage found in the reviewed sources for `{assembly}`." Then the assembly's coverage note, the searches that were run, "No coverage found does not mean no impact." and `[Why this assessment?]`.

**Card dialog** (opens on click or Enter): source type, headline, byline, Published / Event date / Assembly, the screenshot with full alt text, and the caption "Screenshot of the page taken `{date}` in a 1440 × 1000 browser window." Then the summary, "Summary written for this essay, not a quote. Source `{SRC id}`.", `[Read the original ↗]` and `[What happened next?]`. That button jumps to the case file if there is one, otherwise to "Why this assessment?" for that assembly.

> Notes:

---

### Step `cases`
*Graphic:* none (full-width card).

**Kicker:** What happened next?

## What are the impacts of assemblies?

The results for this section are preliminary. WIP!

Case buttons, each showing the assembly's short name (as used elsewhere in the story), a status chip and a label. In order: Lexington *Adopted by voters*; Hughes, Fort Collins *Supported, with changes*; Akron *Accepted, partly under way*; Culver City *Formal reply, mostly “support”*; Deschutes *Acknowledged, no new money*; Connecticut *Promised a hearing*; Los Angeles *Not sent to the ballot*; Hunter College *No reply found*. The labels and summaries are in `cases` in [data/research.json](data/research.json).

Each case shows:
- the assembly name and a status chip
- a one-paragraph summary
- "Latest dated evidence: `{date}`. Sources checked `{date}`."
- **The headline said** (a quoted headline, outlet and date) next to **The evidence shows**
- a dated timeline. Each event is labelled The assembly / Response / Action / Context / Scheduled / Still unknown, and has an `Evidence (N sources)` drop-down listing its sources, "What this does not show:" and, where known, "Counts:"
- "Unresolved:" with the open discrepancy, if any
- `[Why this assessment?]`

> Notes:

---

## 9 The reply: what comes back? (placeholder)

### Step `impact`
*Graphic:* return letters sorted into five piles (see the pile names below).

**Kicker:** 9 The reply: what comes back?

`{replyOnRecord}` *(4)* assemblies have a documented government response. The other piles show why a reply is missing.

*(Calculated list. Today: Culver City ’26: 30 accepted of 42, Akron ’26: 9 accepted of 9.)*

`[Why this assessment?]` *(expands)*, with an **Assembly** menu listing every tracker assembly:
- "Pile: `{pile}`. This assembly is in that pile because `{reason}`."
- A table titled "What the dataset records at each stage". Rows are Participation, Deliberation, Recommendations, Response and Action, each with the rule underneath. Columns are Promised and Documented, filled with Yes or No.
- For tracker assemblies that are not in the dataset: "Not in this essay’s dataset. The research tracker lists this assembly, but the dataset behind the piles above does not, so there is no pile to explain."
- **What the research found**: each outcome claim with a status chip, "Limits:" and "Sources:". If there are none: "No outcome claims recorded." plus the coverage note.
- **What remains uncertain**: where the research pile differs from the dataset pile, open discrepancies, sources that were blocked, "No coverage found does not mean no impact." (when there are no claims) and the next lead.
- "There is no score. Each stage is shown separately. Checked `{date}`."

**Placeholder:** Impact barometer (coming soon)

> Notes:

---

## 10 Back to the table

### Step `end`
*Graphic:* every envelope flies to a spot near its state on the US honeycomb and turns into a hexagon there. The rest of the honeycomb then grows outward from those letter-hexagons until the full map of the USA is made of hexes. No scatter this time. (With reduced motion, the finished honeycomb simply appears.)

**Kicker:** Back to the table

This is what we know about Citizens' Assemblies in the U.S.

> Notes:

---

## 11 Credits

**Heading:** Credits

Created by Tina Zeng, with the help of Claude Code and ChatGPT.

Dataset: US Citizens' Assemblies tracker *(links to the Google Sheet)*.

"How it works" is quoted from Citizens' Assembly, Democracy Institute, The Ohio State University *(linked)*.

**Explore the rest of the site:** `[Map of assemblies]` `[About the directory]` `[Resources]` *(buttons linking to index.html, about.html, resources.html)*

**Page footer:** Last updated December 2026, then links to About, Resources and Contact (as on the other pages).

> Notes:

---

## Labels inside the graphics

Shorter text drawn on the pictures. Edit any of it here too.

**When a reader's picks lack a number** (appears under a card):
None of your picks records this, so here is `{name}`.

**Assembly names in labels:** place plus year, e.g. "Connecticut ’26", "Culver City ’26".

**Map key (opening):** Assemblies per state, None tracked, 1, 2, 3–5, 6+, the national hexagon is labelled "US-wide".

**Envelopes** (design from the Oakland mockup, `media/envelope/`): `{city, state abbreviation}` (e.g. Manchester, NH; long names get smaller text), `{year}` postmark in the bottom right corner (red when the official invitation letter can be viewed), stamp (the assembly's logo, laid directly on the envelope with no shadow, from [data/stamps.json](data/stamps.json); otherwise a hexagon with ★ ★ ★ `{PLACE}` `{year}`), `{short question}`, a short rule, then `{full assembly name}`, if the question is missing: Question not recorded

**Envelope pop-up:** grows out of the clicked envelope: the flap opens and the details slide up. Closing folds it back into the envelope. Assemblies with an official letter get two tabs: `[Directory info]` `[The official invitation]`; the second shows the letter from assets/letters/ in an envelope frame, with its source line underneath.
- Status chip (e.g. Completed), if missing: Status not recorded
- Mandate, if missing: No mandate recorded in the tracker.
- Convened by, Government sponsor, Dates, Authority, if missing: Not recorded
- `[Website ↗]` `[Final report ↗]`
- If the report link is broken: The tracker's report link is incomplete, so it is not linked here.
- If an official letter exists: red postmark on the envelope, tabs `[Directory info]` `[The official invitation]`, under the letter: `{source}` Tap the letter to open the full file., if the image is missing: Letter image not found

**"?" piles:** each pile is labelled "? `{count}` …" plus:
- Mailbox: missing letters or seats, not recorded, missing letters or replies
- Seat: final count not recorded, pay not recorded, method not recorded
- Calendar: not recorded, format not recorded
- Decision: threshold not recorded
- Report: no report yet, no report found, count not recorded, not recorded

**Axis titles:**
- Letters mailed per seat filled (log scale)
- Invitations mailed (log scale)
- Share of letters that got a yes
- Residents seated
- Total paid per participant
- Support needed to adopt a recommendation

**Legends and stage labels:**
- One mark = `{n}` letters. Filled: `{actual}` actual, Outlined: `{guess}` your guess
- Mailed:, Said yes:, Seated: (with "(at least)" when the tracker says "200+")
- One mark = 100 people or letters
- Said yes: `{n}`, Seats: `{n}`, One dot = `{n}` people
- Your guess: `{value}`, Actual: `{value}`, One bill = $100
- Month names, S M T W T F S, first and last meeting
- One page = one meeting day, One clock = one hour of meetings (or `{n}` hours), One page = one calendar week, first meeting to last
- One bill = one recommendation (or `{n}` recommendations)
- `{count}` of `{total}` (on gap-matrix rows)

**Group names:**
- Selection method: shown as typed in the tracker (Civic lottery, Stratified random selection, Random selection), plus "method not recorded"
- Support rows: Travel reimbursement, Childcare, Accessibility accommodations, Languages supported
- Format: in person, hybrid, online, format not recorded
- Process rows: Approval threshold, Experts heard, How experts were chosen, Facilitators, Briefing materials public, Digital tools, Public input, Participant survey, Final vote results
- Minority report: record a minority report, record none, not recorded
- Reply piles: reply on record, not yet due, paused, not found in reviewed sources, not researched
- Trail stages: Participation, Deliberation, Recommendations, Response, Documented action

**Press clippings:** `{outlet}`, `{name}`, `{date}` (screenshots)

> Notes on labels:
