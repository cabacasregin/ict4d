#!/usr/bin/env python3
"""Build assets/js/data.js from tools/source_timeline.md.

Usage:  python3 tools/build_data.py

* Parses every post in the source markdown (YAML-ish block, summary, full text).
* Merges posts that document the SAME activity into one timeline entry (see MERGES).
* Scans assets/photos/<entry-id>/ for image files and assets/video/ for videos,
  so dropping photos into those folders and re-running this script is all that
  is needed to show them on the site.
"""
import json, re, os, sys, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "tools", "source_timeline.md")
OUT = os.path.join(ROOT, "assets", "js", "data.js")
PHOTO_DIR = os.path.join(ROOT, "assets", "photos")
VIDEO_DIR = os.path.join(ROOT, "assets", "video")
IMG_EXT = (".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif")
VID_EXT = (".mp4", ".webm", ".mov")

# ---------------------------------------------------------------- parse source
text = open(SRC, encoding="utf-8").read()
body = text.split("# Timeline", 1)[1]
chunks = re.split(r"\n## ", "\n" + body)[1:]
posts = {}
for ch in chunks:
    m = re.search(r"```yaml\n(.*?)\n```", ch, re.S)
    if not m:
        continue
    y = m.group(1)
    g = lambda k: (re.search(rf"^{k}:\s*\"?(.*?)\"?\s*$", y, re.M) or [None, None])[1]
    pid = g("id")
    photos = re.findall(r"^\s+- (https://www\.facebook\.com/photo/\S+)", y, re.M)
    page = re.search(r"^\s+page:\s*\"(.*?)\"", y, re.M).group(1)
    post_url = re.search(r"^\s+post_url:\s*(\S+)", y, re.M).group(1)
    summ = re.search(r"\*\*Summary\*\*\s+(.*?)\s+\*\*Full text\*\*", ch, re.S).group(1).strip()
    full = ch.split("**Full text**", 1)[1].strip()
    full = re.sub(r"\n# Undated.*", "", full, flags=re.S).strip()
    full = full.replace("\\#", "#").replace("\\[", "[").replace("\\]", "]")
    paras = [p.strip() for p in re.split(r"\n\s*\n", full) if p.strip()]
    norm = lambda t: re.sub(r"\W+", " ", t).strip().lower()
    if paras and norm(paras[0]) == norm(g("title")):
        paras = paras[1:]  # the post's own headline repeats the title
    posts[pid] = dict(
        id=pid, date=g("date") if g("date") != "null" else None,
        date_end=g("date_end"), title=g("title"), page=page, post_url=post_url,
        photos=photos, summary=summ, paragraphs=paras,
    )

def short_page(p):
    if "ICON" in p: return "ICON Publication"
    if "personal profile" in p: return "Jofel Marañon-Soldevilla (personal profile)"
    return "WVSU – College of ICT"

# ------------------------------------------------- curated merged timeline items
# Each item = one real-world activity. `posts` lists the source post ids merged
# into it (first one is the primary). `kicker`, `chips`, `highlights` are short
# editorial helpers written from the posts' own content.
ENTRIES = [
    dict(id="project-launch", posts=["2021-11-29-project-launch-moa-signing", "2021-11-29-project-launch-short-post"],
         date="2021-11-29", label="Nov 29, 2021", place="Virtual · WVSU-CICT & Zarraga LGU", kicker="Launch",
         title="ICT4D Extension Project Launched with the Local Government of Zarraga",
         summary="Formal launch through a virtual project launching and MOA signing with the Local Government of Zarraga, plus an online executive webinar on ICT for Disaster Risk Management.",
         chips=["MOA signing", "Executive webinar", "24 barangays"],
         highlights=["Aligned with the NDRRM Plan, the NEDA VI Development Plan and the SDGs",
                     "Webinar: ICT for Disaster Risk Management and Cross-Sector Collaboration for DRM",
                     "Key LGU focal persons: Arch. Alberto Gimay (MDRRMO) and Ma'am Jeannie Concepcion (MDPC)"]),
    dict(id="ocular-inspection-gap-analysis",
         posts=["2022-09-16-icon-publication-coverage", "undated-mainstreaming-community-based-drr"],
         date="2022-09-16", label="Sep 16, 2022", place="Brgy. Balud Lilo-an & Jalaud Sur, Zarraga", kicker="Community assessment",
         date_note="The CICT post of this activity does not state a date. It is placed here because the ICON Publication post (Sep 16, 2022) covers the same ocular inspection and Jalaud Sur gap analysis.",
         title="Ocular Inspection and Gap Analysis in Zarraga",
         summary="Ocular inspection at flood-prone Brgy. Balud Lilo-an and a gap analysis with representatives of six pilot barangays at the Jalaud Sur gymnasium, co-facilitated by ICON Publication and Link.Exe.",
         chips=["6 pilot barangays", "Gap analysis", "Ocular inspection"],
         highlights=["Balud I, Balud II, Balud Lilo-an, Jalaud Norte, Jalaud Sur and Sigangao took part",
                     "Identified current state, gaps and the desired future condition of the communities",
                     "Participants committed to the next activity on web and social media presence"]),
    dict(id="mainstreaming-online-drr",
         posts=["2022-09-23-mainstreaming-online-community-based-drr", "2022-09-23-face-to-face-seminar-workshop-news"],
         date="2022-09-23", label="Sep 23, 2022", place="CICT 206 Computer Laboratory, WVSU", kicker="Seminar-workshop",
         title="Mainstreaming Online Community-based Approach to DRR",
         summary="The college's first in-person training since the pandemic: 41 participants from 6 barangays and the MDRRMO built web and social media presence with Google Sites and Facebook Pages.",
         chips=["41 participants", "6 barangays", "Google Sites + Facebook Pages"],
         highlights=["Leveraging ICT Tools for Web and Social Media Presence of Community-based DRR",
                     "Goal: a Google Site and a Facebook Page for each barangay",
                     "Facilitated by Shem Durst Elijah B. Sandig with CICT faculty"]),
    dict(id="mobile-digital-literacy", posts=["2023-09-07-mobile-digital-literacy-training"],
         date="2023-09-07", label="Sep 7, 2023", place="Zarraga, Iloilo", kicker="Training-workshop",
         title="Mobile Digital Literacy Training and Tablet Donation",
         summary="50 participants from the 24 barangays learned to set up Android devices, manage Gmail and use Facebook. Mobile tablets donated by the College of ICT were received by the Mayor for household baseline data collection.",
         chips=["50 participants", "24 barangays", "Tablets donated"],
         highlights=["Barangay Secretaries, Service Point Officers and Health Workers trained",
                     "Tablets earmarked for Household Baseline Data and vulnerable-population identification",
                     "Hands-on: Android setup, Gmail accounts, Facebook"]),
    dict(id="preparation-meeting", posts=["2024-10-11-preparation-meeting"],
         date="2024-10-11", label="Oct 11, 2024", place="Zarraga, Iloilo", kicker="Planning",
         title="CICT Prepares for the 3-Day ICT4D Extension Activity",
         summary="The CICT Information Systems team meets MDRRMO and planning officers to finalize participants, venue and logistics, and visits the new MDRRM Office and Evacuation Center.",
         chips=["Planning meeting", "MDRRM Office visit"],
         highlights=["Target participants, venue and logistics finalized",
                     "Tour of the new MDRRM Office and Evacuation Center",
                     "CICT research outputs proposed for piloting in Zarraga"]),
    dict(id="three-day-extension-launch", posts=["2024-10-23-three-day-extension-launch"],
         date="2024-10-23", label="Oct 23, 2024", place="Zarraga Municipal Gymnasium", kicker="Day 1",
         title="Day 1: Data-Informed DRR Extension Activity Begins",
         summary="Launch of the three-day activity with mobile data collection training and the distribution of mobile devices to each of the 24 barangays.",
         chips=["24 barangays", "Mobile data collection", "Devices distributed"],
         highlights=["ICT4D Data Management Framework introduced by Dr. Concepcion",
                     "Master list of households digitized through a mobile data collection form",
                     "Mobile devices handed to each of the 24 barangays"]),
    dict(id="day-two-extension-activity", posts=["2024-10-24-day-two-extension-activity"],
         date="2024-10-24", label="Oct 24, 2024", place="Zarraga, Iloilo", kicker="Day 2",
         title="Day 2: Community Mapping and Damage Assessment, Despite Typhoon Kristine",
         summary="Activities pushed on under Signal No. 1: household master-list data collection, “Lo-Fi” community mapping, and field-testing a Damage Assessment Form with MDRRMO officers and volunteers.",
         chips=["Typhoon Kristine", "Community mapping", "Damage assessment form"],
         highlights=["Lo-Fi mapping of community assets, then digitized with mapping tools",
                     "Field observations validated the incident-reporting form (RDANA)",
                     "Supported by BSIS 4th Year students and the AxIS Organization"]),
    dict(id="scenario-planning-pledge",
         posts=["2024-10-25-scenario-planning-commitment", "2024-10-25-typhoon-kristine-partnership"],
         date="2024-10-25", label="Oct 25, 2024", place="Zarraga, Iloilo", kicker="Day 3",
         title="Day 3: Scenario Planning and a Pledge of Commitment",
         summary="The three-day workshop closed with scenario planning, hazard maps, a flood-preparedness IEC and a dashboard, and a ceremonial pledge of commitment signed by Zarraga stakeholders.",
         chips=["Flood Susceptibility Map", "Dashboard", "Pledge signed"],
         highlights=["Flood Susceptibility Map overlaid with barangay boundaries",
                     "Flood Preparedness IEC reviewed for its Hiligaynon translation",
                     "Digital Map of Evacuation Sites from the community mapping"]),
    dict(id="data-informed-drr-workshop",
         posts=["2025-09-24-three-day-data-informed-drr-workshop", "undated-yesterdays-event-post"],
         date="2025-09-24", date_end="2025-09-26", label="Sep 24–26, 2025", place="Zarraga, Iloilo", kicker="3-day workshop",
         date_note="The Hiligaynon post by the Mayor's personal profile says only “Kahapon” (yesterday). It is grouped here because it names the same workshop title: “Data-Informed DRR: Data Analysis for Population Exposure and Disaster Preparedness”.",
         title="3-Day Workshop on Data-Informed DRR: Population Exposure and Preparedness",
         summary="Barangay groups analysed vulnerability and population-at-risk data, built consolidated data boards and drafted Local Emergency Response Plans, while CICT students showcased SOS communication and flood-simulation research.",
         chips=["Lo-fi data analysis", "Dashboards", "Local Emergency Response Plans"],
         highlights=["Mobile data collection with Barangay Service Point Officers",
                     "Student research: SOS communication, digital flood simulation, hazard + population web system",
                     "Barangays presented draft Local Emergency Response Plans"]),
    dict(id="preparatory-meeting-ocular-2026", posts=["2026-09-09-preparatory-meeting-ocular-inspection"],
         date="2026-09-09", label="Sep 9, 2026", place="Zarraga, Iloilo", kicker="Planning",
         title="Preparatory Meeting and Ocular Inspection with the Zarraga LGU",
         summary="WVSU-CICT, the Mayor and the MDRRMO align the project's technical direction with local priorities, then inspect sites where digital data collection, automated reporting and visualization may be deployed.",
         chips=["Mayor + MDRRMO", "Ocular inspection", "Data workflow"],
         highlights=["Focus: information management needs and barangay-to-MDRRMO information flow",
                     "Solutions designed around actual local workflows",
                     "Site assessment for digital tools, automated reporting and visualization"]),
    dict(id="data-driven-training-2026", posts=["2026-09-25-data-driven-training-workshop"],
         date="2026-09-25", label="Sep 25, 2026", place="CICT Computer Laboratory, WVSU", kicker="Training-workshop",
         title="Strengthening Zarraga's Capacity for Data-Driven Disaster Response",
         summary="MDRRMO and barangay personnel learned a data collection workflow, Facebook Messenger reporting, chatbot automation and Google Sheets dashboards. A CICT-developed disaster technology was previewed for upcoming deployment.",
         chips=["Messenger reporting", "Chatbot automation", "Google Sheets dashboards"],
         highlights=["Disaster-related data collection workflow",
                     "Messenger → Google Sheets consolidation and dashboarding",
                     "ICT-based disaster technology being prepared for deployment in Zarraga"]),
    dict(id="courtesy-visit-mayor-elect", posts=["undated-courtesy-visit-mayor-elect"],
         date=None, label="Date not stated", place="Zarraga, Iloilo", kicker="Partnership",
         title="Courtesy Visit to Zarraga's Mayor-Elect",
         summary="The Information Systems Department briefs Mayor-Elect Ma. Jofel Marañon Soldevilla on the project's plans and activities and aligns objectives with the MDRRMO.",
         chips=["Courtesy visit", "Alignment with MDRRMO"],
         highlights=["Led by Dean Concepcion with Dr. Cabacas and Mr. Sandig",
                     "Project plans and activities presented",
                     "College and LGU reaffirmed continued collaboration"]),
]


# ---------------------------------------------------------------- SDG analysis
# Goals each activity contributes to, with the reasoning drawn from the post content.
SDGS = {
 "project-launch": [
  (17, "A MOA with the Local Government of Zarraga and a cross-sector collaboration webinar bring academe, LGU, business and civil society together (partnerships for the goals)."),
  (11, "Builds capacity for disaster risk management in communities, aligned with the NDRRM Plan and the Local Action Plan on hazards, vulnerabilities and capacities."),
  (13, "Disaster risk assessment and ICT applications for DRM strengthen resilience and adaptive capacity to climate-related hazards such as flooding.")],
 "ocular-inspection-gap-analysis": [
  (11, "Inspects flood-prone Brgy. Balud Lilo-an beside the Jalaur River and identifies where households are most at risk."),
  (13, "Gap analysis of the skills needed to collect, report and analyse disaster data, and the desired future condition of the communities.")],
 "mainstreaming-online-drr": [
  (4, "Hands-on training for 41 barangay officials and volunteers in building websites and managing social media pages."),
  (9, "Extends ICT access and tools (Google Sites, Facebook Pages) to barangay level for disaster and emergency communications."),
  (11, "Strengthens community-level disaster and emergency communication and the integration of technology in Local Action Plans.")],
 "mobile-digital-literacy": [
  (4, "50 participants from 24 barangays gain ICT skills: Android setup, Gmail accounts and Facebook."),
  (9, "Tablets donated by the College of ICT widen access to devices and ICT at the grassroots."),
  (10, "Bridges digital skills gaps for community members and prepares identification of the most vulnerable households.")],
 "preparation-meeting": [
  (17, "College, MDRRMO and municipal planning office jointly plan participants, venue and logistics, and agree to pilot CICT research outputs in Zarraga."),
  (11, "Visit to the new MDRRM Office and Evacuation Center informs preparedness planning for the municipality.")],
 "three-day-extension-launch": [
  (9, "Mobile devices distributed to all 24 barangays and a mobile data collection form for the household master list."),
  (11, "Introduces the Data Management Framework so communities can support disaster preparedness and response with data."),
  (17, "Builds a shared data ecosystem across barangays and the LGU, improving the availability of timely, reliable data.")],
 "day-two-extension-activity": [
  (11, "Lo-Fi community mapping of assets and a damage assessment form field-tested during Typhoon Kristine support rapid needs analysis."),
  (13, "Real-time data collection during an actual weather event strengthens preparedness and response to climate-related hazards.")],
 "scenario-planning-pledge": [
  (13, "Flood susceptibility maps and scenario planning translate hazard data into response strategies."),
  (11, "Evacuation-site map, Hiligaynon flood-preparedness IEC and dashboard support safer, better prepared communities."),
  (17, "Stakeholders across municipal offices sign a pledge of commitment to use the project's data and tools.")],
 "data-informed-drr-workshop": [
  (13, "Barangays analyse vulnerability and population-at-risk data and draft Local Emergency Response Plans."),
  (11, "Consolidated data boards and dashboards help local governments plan for exposed populations."),
  (9, "Student research on SOS communication, digital flood simulation and a hazard-and-population web system shows innovation in service of communities.")],
 "preparatory-meeting-ocular-2026": [
  (17, "Mayor, MDRRMO and the college align the project's technical direction with Zarraga's disaster management priorities."),
  (9, "Site assessment for deploying digital data collection, automated reporting and visualization tools."),
  (11, "Focus on improving information flow between barangay responders and the MDRRMO.")],
 "data-driven-training-2026": [
  (4, "Training for MDRRMO and barangay personnel on data workflows, Messenger reporting, chatbots and Google Sheets dashboards."),
  (9, "Chatbot automation and Messenger-to-Sheets integration bring accessible ICT into reporting, and a CICT-developed technology is readied for deployment."),
  (11, "Connects data collection, reporting, consolidation and visualization to support timely disaster response.")],
 "courtesy-visit-mayor-elect": [
  (17, "The college briefs the incoming mayor and aligns project objectives with the MDRRMO, sustaining the partnership across administrations."),
  (16, "Supports effective local institutions by aligning the project with the LGU's disaster risk reduction directives.")],
}

def list_files(d, exts):
    if not os.path.isdir(d):
        return []
    return sorted(f for f in os.listdir(d) if f.lower().endswith(exts) and not f.startswith("."))

entries = []
for e in ENTRIES:
    srcs = [posts[p] for p in e["posts"]]
    photos = []
    for s in srcs:
        photos += s["photos"]
    imgs = [f"assets/photos/{e['id']}/{f}" for f in list_files(os.path.join(PHOTO_DIR, e["id"]), IMG_EXT)]
    sources = [dict(page=short_page(s["page"]), url=s["post_url"], title=s["title"], photo_count=len(s["photos"])) for s in srcs]
    # full text: keep each source post as its own section
    sections = [dict(source=short_page(s["page"]), heading=s["title"], paragraphs=s["paragraphs"], url=s["post_url"]) for s in srcs]
    # drop a section whose whole text is already contained in another (e.g. a short teaser post)
    flat = lambda sec: " ".join(sec["paragraphs"])
    sections = [a for a in sections if not any(a is not b and flat(a) in flat(b) for b in sections)]
    out = {k: v for k, v in e.items() if k != "posts"}
    out.update(sdgs=[dict(n=n, why=w) for n, w in SDGS[e["id"]]], sources=sources, sections=sections, facebook_photo_count=len(photos),
               facebook_photos=photos, images=imgs, post_url=srcs[0]["post_url"])
    entries.append(out)

videos = [f"assets/video/{f}" for f in list_files(VIDEO_DIR, VID_EXT)]
posters = {os.path.splitext(f)[0]: f for f in list_files(VIDEO_DIR, IMG_EXT)}
video_items = []
for v in videos:
    stem = os.path.splitext(os.path.basename(v))[0]
    video_items.append(dict(src=v, poster=("assets/video/" + posters[stem]) if stem in posters else None,
                            title=stem.replace("-", " ").replace("_", " ").title()))

data = dict(
    project=dict(
        name="ICT4D",
        full="ICT for Data-Driven Decisions on Disasters",
        unit="WVSU College of Information and Communications Technology · Information Systems Department",
        partner="Local Government of Zarraga, Iloilo (MDRRMO and 24 barangays)",
    ),
    entries=entries, videos=video_items,
)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", encoding="utf-8") as f:
    f.write("/* GENERATED by tools/build_data.py - do not edit by hand. */\n")
    f.write("window.ICT4D = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
n_img = sum(len(e["images"]) for e in entries)
print(f"{len(posts)} source posts -> {len(entries)} timeline entries; {n_img} local photos; {len(video_items)} videos -> {os.path.relpath(OUT, ROOT)}")
