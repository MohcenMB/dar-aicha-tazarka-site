"""Lit le calendrier Airbnb (iCal) et produit data/disponibilites.json.
Seules les dates occupées sont conservées (aucune info voyageur)."""
import json, os, re, sys, urllib.request
from datetime import date, datetime, timedelta, timezone

url = os.environ.get("AIRBNB_ICAL_URL")
if not url:
    sys.exit("AIRBNB_ICAL_URL manquant")
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
raw = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
if "BEGIN:VCALENDAR" not in raw:
    sys.exit("Réponse Airbnb invalide")
raw = re.sub(r"\r?\n[ \t]", "", raw)

def d(v):
    v = v.strip()[:8]
    return date(int(v[:4]), int(v[4:6]), int(v[6:8]))

today = date.today()
periods = []
for ev in raw.split("BEGIN:VEVENT")[1:]:
    s = re.search(r"^DTSTART[^:\r\n]*:(\S+)", ev, re.M)
    e = re.search(r"^DTEND[^:\r\n]*:(\S+)", ev, re.M)
    if not s:
        continue
    start = d(s.group(1))
    end = d(e.group(1)) if e else start + timedelta(days=1)
    if end <= today - timedelta(days=31):
        continue
    periods.append([start.isoformat(), end.isoformat()])
periods.sort()

path = "data/disponibilites.json"
old = None
if os.path.exists(path):
    with open(path) as f:
        old = json.load(f).get("occupe")
if old == periods:
    print("Aucun changement")
    sys.exit(0)
with open(path, "w") as f:
    json.dump({"maj": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ"),
               "occupe": periods}, f, indent=1)
print(f"{len(periods)} périodes occupées")
