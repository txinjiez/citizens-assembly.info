# Data issues

Found in `data/us_citizens_assemblies.csv` (Dec 2026 export). None of these are corrected in the
sheet or silently patched in the story. The loader (`story/js/load.js`) only normalises formats;
where it has to interpret something, that is noted below.

## Status and dates that disagree
- **2026 Community Solutions Assembly on AI**: Status is `Ongoing`, but the end date is 2026-12-06.
- **Nevada Forum Civic Assembly**: Final Report Publication Date is `2028-09-09`, two years after the assembly.
- **Eau Claire County Homelessness Assembly**: `Completed`, but no end date.
- **Millcreek Citizen Assembly**: Status is `Unknown`, and almost every field is Unknown.
- **Cambridge Civic Assembly**: `Completed` with a report date of 2026-12-15 (in the future). This may be fine as "report not yet due".
- **Cambridge Civic Assembly**: Minority Report is `Yes`, but the Final Report URL is `TBD`.

## Partial or non-standard dates (shown as typed, not used for timelines)
- Connecticut: report date `2026-10-`
- U.S. Public Assembly on High Risk AI: start and end `2023-10-`
- Akron second assembly and Culver City second assembly: start `Spring 2027`. Marathon County: start `Early 2027`.

## Missing or malformed identifiers
- **Row 28 (Richmond, Virginia, 2026)**: no Assembly Name and no Status. Main Topic is `Participatory Budgeting?`.
  The story shows it as "Unnamed assembly (Richmond, Virginia, 2026)".
- **Snohomish Civic Assembly on AI**: State is spelled `Washingston`. The loader maps it to WA for the map.
- **CUNY Climate Assembly Project**: Final Report URL has no `https://` (`dropbox.com/...`). The story doesn't link it.
- Trailing spaces: `Fort Collins ` (Hughes city), `United States Citizens' Jury on Antimicrobial Resistance ` (name).
- Trailing commas: Raleigh and Petaluma Convening Organization (`Civic Genius, `, `Healthy Democracy, `), Dayton Funding Source.

## Dead or unusual links (found while screenshotting websites)
- **Boulder Valley Community Assembly**: the Website (an ArcGIS hub page, with or without `?preview=true`) shows "Can't access this page / may require you to sign in".
- **Miami Valley Citizens Climate Assembly Initiative**: the Website is a PDF (the regional climate action plan), not a web page.
- **U.S. Public Assembly on High Risk AI**: the Final Report URL on cndp.us returns 404; the report was retrieved from the Internet Archive.

## Numbers in mixed formats
- Compensation without `$`: Oakland `1350`, U.S. Public Assembly on High Risk AI `1200`.
- Hourly compensation: Deschutes `$15/hr` (hours: 30, so a total can be computed), Petaluma `$20/hr` (hours: 90).
- Culver City budget assembly: Invite Responded is `200+` (read as at least 200, flagged as approximate).

## Fields that contain other content
- **Dayton**: the Description contains a pasted news quote and a URL.
- **Oregon Citizen Assembly Pilot on COVID-19 Recovery**: Evaluation / Research Partner holds a publication URL, not an organisation.
- **Recurring or One-time** also uses `Pilot` (8 rows), which describes something else.

## Tallies that don't add up
- **Culver City budget assembly**: 42 recommendations, but Accepted (30) plus Outside of Purview (3) = 33.
  Partially accepted and rejected are blank. Is the rest still under review?

## Possible scope mismatches (please confirm)
- **Hughes Civic Assembly** is scoped `County` but convened by Fort Collins City Council.
- **Manchester Citizens Assembly** is scoped `Municipal`, but its sources describe a statewide New Hampshire Together pilot.

## Media coverage not in the tracker

These clippings (from the media screenshots document) are shown in chapter 8 through `data/media.json` but are not in the dataset's Media Coverage Links column. Their URLs are now recorded in the research tracker (CityWatch SRC-0145, LEX18 SRC-0136, KTVZ SRC-0165, KQED SRC-0108):

- Los Angeles City Charter Assembly: CityWatch, "Voice Deferred: What Happened to LA's Civic Assembly Recommendations" (Nov 16, 2026)
- Lexington Civic Assembly: LEX18, "Lexington voters approve three charter amendments reshaping council pay, accountability and review" (Nov 4, 2026)
- Deschutes Civic Assembly on Youth Homelessness: KTVZ, "Deschutes County commissioners support recommendations by Civic Assembly on Youth Homelessness" (Apr 8, 2025)
- Oakland Civic Assembly: "Oakland Mayor Lee Says She Will Try to Fund Civic Assembly's Vacant-Lot Ideas" (Sep 13, 2026); the outlet is KQED

The Nevada Forum's Media Coverage Links entry is a Google Sheets link, not a news story.

## Session dates that differ from the tracker

Official meeting dates are in `data/sessions.json`, with sources. Where they disagree with the tracker:

- Hughes Civic Assembly: met April 12 to 13 and May 3 to 4, 2025 (city press release and final report). The tracker's end date is 2025-06-01.
- Deschutes Civic Assembly on Youth Homelessness: met September 14 to 15 and October 4 to 6, 2024 (five dates, described as four and a half days). The tracker records 4 meeting days.
- Culver City Assembly on Public Budget Participation: the council summary gives May 14 to 16, 2026 (three days). The tracker records 6 days ending June 18; the report mentions a second cohort in July.
- Connecticut: the report lists six sessions ending September 26 plus a final vote on October 10; one online session date is not published.
- Not found online: the individual session dates for Akron, Los Angeles, Lexington (partly), Red Wing, Petaluma and Eugene.

## Minority reports

- Lexington records a minority report, but the final report only says one is being written and will be added.
- Cambridge records a minority report, but its final report is not published yet (the tracker lists December 15, 2026).

## Research tracker vs this dataset

The newsstand, the case files and the "Why this assessment?" panel read `data/research.json`. That file is a local snapshot exported from the research tracker on 2026-12-07. It is not live.

- Four tracker assemblies are not in `us_citizens_assemblies.csv`, so they appear in the newsstand but not in the earlier chapters:
  - ASM-027 Seattle Indigenous Community Assembly (Rising Tides)
  - ASM-028 Weld Community Deliberative Forum on Flavored Tobacco Policy
  - ASM-029 Seattle Youth Climate Assembly
  - ASM-032 Washington 2024 Community Assemblies
- The unnamed Richmond, Virginia row (row 28) is not in the tracker.
- **Culver City second assembly** (ASM-002, start `Spring 2027`) may be the second session that Culver City held on July 16 to 18, 2026 (City news release). Check whether ASM-002 duplicates ASM-019 or is a separate 2027 assembly.
- **Possible missing assembly**: Maplewood, Minnesota held a community assembly on April 27 to 28, 2018 (Hmong Times; the 2018 Hamline press release). It is in neither the tracker nor the dataset.

## Sources that disagree with each other

These are recorded in the tracker. The story shows both readings and does not pick one.

- **Lexington**: 30 members (LEX18, New America) or 36 (WEKU, WUKY, Next City).
- **Akron**: the mayor accepted "all 9" recommendations (News 5 headline), or all except No. 8, repair loans, which is still being explored (Signal Akron, same day).
- **Snohomish County**: about 40 participants in the plan, but 29 in the coverage.
- **Hunter College**: 30 to 45 students (CUNY page), with no exact count.
- **Deschutes**: 22 or 23 recommendations (Bulletin editorial: 23).
- **Manchester / New Hampshire Together**: the tracker says Municipal (Manchester), but the sources describe a statewide assembly.
- **Eugene**: 29 panelists (Healthy Democracy) or 30 (City of Eugene).
- **Oregon COVID-19 pilot**: 36 voters (Healthy Democracy) or 40 (KTVZ launch story).
- **New America pages** all carry a site-wide date of 2026-12-11, which is in the future. They are recorded as Undated.
- **Raleigh**: the only source for the Council's response is a machine-written meeting summary (Citizen Portal). The official minutes are not yet read.

## Pages that could not be captured

These seven sources show a text card instead of a screenshot. See [data/screenshot-manifest.csv](data/screenshot-manifest.csv).

- **Paywall**: SRC-0095 (Boston.com), SRC-0097 (Boston Globe), SRC-0170 (Chronicle of Philanthropy).
- **CAPTCHA, not bypassed**: SRC-0052 (Citizen Portal).
- **Sign-up pop-up that stayed after a retake**: SRC-0113 (NBC Connecticut), SRC-0151 (New York Focus).
- **Redirect to the homepage**: SRC-0179 (KRCB).

Two more sources, SRC-0033 and SRC-0066, are PDFs and are cited as text.
