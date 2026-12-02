# ICT4D · ICT for Data-Driven Decisions on Disasters

A static website (no build step, no framework) for the WVSU College of ICT extension project with the
Local Government of Zarraga, Iloilo.

| Page | File | What it has |
| --- | --- | --- |
| Home | `index.html` | Hero, project summary, photo/video gallery reel, timeline teaser, partners |
| Timeline | `timeline.html` | Horizontal scroll-driven timeline (pinned section), **Past → Present / Present → Past** switch |
| Gallery | `gallery.html` | Albums per activity, year filter, lightbox, videos |
| About | `about.html` | Project background, team, colour palette, sources |

Light and dark mode: the toggle in the header (remembers the choice, defaults to the visitor's OS setting).
Colours come from the two seals: CICT orange `#F28029` + charcoal `#4A4A4A`, WVSU blue `#0058A8` + gold `#FFCC00` + green `#1F9D55`.

## Run it

Open `index.html` in a browser, or serve the folder: `python3 -m http.server` then visit http://localhost:8000.

## Adding the photos and videos

The source document only links to Facebook photo pages, which require a Facebook login, so the photos are not
bundled. Until they are added, each activity shows a branded placeholder with a link to its original post.

1. Save the photos for an activity into `assets/photos/<activity-id>/` (any `.jpg/.png/.webp`; files are shown in
   filename order, so name them `01.jpg`, `02.jpg`, ...). Activity ids:

   | id | activity |
   | --- | --- |
   | `project-launch` | 2021-11-29 launch and MOA signing |
   | `ocular-inspection-gap-analysis` | 2022-09-16 ocular inspection and gap analysis |
   | `mainstreaming-online-drr` | 2022-09-23 seminar-workshop |
   | `mobile-digital-literacy` | 2023-09-07 |
   | `preparation-meeting` | 2024-10-11 |
   | `three-day-extension-launch` | 2024-10-23 (day 1) |
   | `day-two-extension-activity` | 2024-10-24 (day 2) |
   | `scenario-planning-pledge` | 2024-10-25 (day 3) |
   | `data-informed-drr-workshop` | 2025-09-24 to 26 |
   | `preparatory-meeting-ocular-2026` | 2026-09-09 |
   | `data-driven-training-2026` | 2026-09-25 |
   | `courtesy-visit-mayor-elect` | undated |

2. Optional videos: put `.mp4`/`.webm` files in `assets/video/` (and a same-named `.jpg` as poster).
3. Run `python3 tools/build_data.py`. It rescans the folders and regenerates `assets/js/data.js`.

## Editing the content

`tools/source_timeline.md` is the input file. `tools/build_data.py` parses it and merges posts that describe the
same activity (the `ENTRIES` list holds the short titles, summaries, chips and highlights shown on the cards).
Edit either, re-run the script, and the site updates. `assets/js/data.js` is generated: do not edit it by hand.

## Merged posts

17 source posts became 12 timeline stops, one per activity:

- Nov 29, 2021: the short and long launch posts.
- Sep 16, 2022: the ICON Publication post plus the undated CICT "Mainstreaming Community-based Approach to DRR" post
  (same ocular inspection in Balud Lilo-an and gap analysis at Jalaud Sur). The date comes from the ICON post.
- Sep 23, 2022: the CICT post and the ICON news update.
- Oct 25, 2024: both posts about the closing day.
- Sep 24–26, 2025: the CICT post plus the Mayor's Hiligaynon "Kahapon" post (same workshop title).
- The Mayor-Elect courtesy visit stays undated and sits in an "Undated" group at the end.

Each merge is noted in the entry dialog, and the original post links are kept.

## SDG mapping

Each activity's Sustainable Development Goals and the reasoning are in the `SDGS` table in `tools/build_data.py`.
Goals appear as coloured number tiles on timeline cards, with the reasoning in each activity's dialog and a summary on the About page.
The tiles use the official SDG colours but not the UN pictograms. To use the official icons, download them from the UN SDG site and swap them in `sdgTile()` in `assets/js/main.js`.
