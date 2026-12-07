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

These clippings (from the media screenshots document) are shown in chapter 8 through `data/media.json` but are not in the tracker's Media Coverage Links column, and their URLs are not recorded yet:

- Los Angeles City Charter Assembly: CityWatch, "Voice Deferred: What Happened to LA's Civic Assembly Recommendations" (Nov 16, 2026)
- Lexington Civic Assembly: LEX18, "Lexington voters approve three charter amendments reshaping council pay, accountability and review" (Nov 4, 2026)
- Deschutes Civic Assembly on Youth Homelessness: KTVZ, "Deschutes County commissioners support recommendations by Civic Assembly on Youth Homelessness" (Apr 8, 2025)
- Oakland Civic Assembly: "Oakland Mayor Lee Says She Will Try to Fund Civic Assembly's Vacant-Lot Ideas" (Sep 13, 2026); the outlet is not named in the screenshot

The Nevada Forum's Media Coverage Links entry is a Google Sheets link, not a news story.
