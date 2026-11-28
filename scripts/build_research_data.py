"""Build src/data/research.json from the archived verification run (research/results-2026-11-13).

Everything in the output is copied or summed from the archived files; nothing is estimated.
Run from the repository root: python3 scripts/build_research_data.py
"""
import csv
import json
import statistics
from collections import defaultdict
from pathlib import Path

RUN = Path("research/results-2026-11-13")
OUT = Path("src/data/research.json")
TEXT = {"sign", "status", "rule", "outcome", "start", "end", "obs", "trust", "category", "branch", "config", "variant", "set", "error"}


def rows(name):
    with open(RUN / name, newline="") as f:
        return list(csv.DictReader(f))


def num(v):
    if v in ("", None):
        return None
    try:
        x = float(v)
    except ValueError:
        return v
    return int(x) if "." not in v and "e" not in v.lower() else x


def clean(r):
    return {k: (v or None) if k in TEXT else num(v) for k, v in r.items()}


def daily(name):
    with open(RUN / "data" / f"{name}.csv", newline="") as f:
        return {r["date"]: float(r["mm"]) for r in csv.DictReader(f)}


def rainfall(name):
    d = daily(name)
    year, days, month = defaultdict(float), defaultdict(int), defaultdict(float)
    season, sdays = defaultdict(float), defaultdict(int)
    for iso, mm in d.items():
        y, m = int(iso[:4]), int(iso[5:7])
        year[y] += mm
        days[y] += 1
        month[(y, m)] += mm
        s = "belg" if 3 <= m <= 5 else "kiremt" if 6 <= m <= 9 else None
        if s:
            season[(y, s)] += mm
            sdays[(y, s)] += 1
    full = {"belg": 92, "kiremt": 122}  # complete seasons only
    annual = [{"year": y, "mm": round(year[y], 1)} for y in sorted(year) if days[y] >= 365]
    years = sorted({k[0] for k in season})
    seasons = {s: [{"year": y, "mm": round(season[(y, s)], 1)} for y in years if sdays[(y, s)] == full[s]] for s in full}
    return {
        "annual": annual,
        "seasons": seasons,
        "normal_1991_2020": round(statistics.mean(a["mm"] for a in annual if 1991 <= a["year"] <= 2020), 1),
        "monthly_normal_1991_2020": [round(statistics.mean(month[(y, m)] for y in range(1991, 2021)), 1) for m in range(1, 13)],
        "season_normal_1991_2020": {s: round(statistics.mean(x["mm"] for x in seasons[s] if 1991 <= x["year"] <= 2020), 1) for s in full},
    }


manifest = json.load(open(RUN / "data" / "manifest.json"))
generated = (RUN / "summary.md").read_text().split("Generated ")[1].split(" from")[0]

null = defaultdict(list)
for r in rows("null.csv"):
    null[f'{r["sign_id"]}-{r["test"]}'].append([int(r["year"]), int(r["happened"]), float(r["score"])])

score_range, era5 = defaultdict(list), {}
for r in rows("sensitivity.csv"):
    if r["variant"] != "pre-registered test" or r["error"]:
        continue
    score_range[r["sign_id"]].append(float(r["score"]))
    if r["config"] == "era5_land/offa_point/N30":
        era5[f'{r["sign_id"]}-{r["test"]}'] = {"happened": int(r["happened"]), "score": float(r["score"]), "total_mm": float(r["total_mm"])}

out = {
    "run": {
        "generated": generated,
        "specs_fixed": "2026-11-06",
        "primary": "CHIRPS v2.0, Offa point (6.75° N, 37.50° E), 30 reference years, SNS-Score v1.1",
        "configurations": 24,
        "source": str(RUN),
    },
    "standard": [clean(r) for r in rows("standard.csv")],
    "tests": [clean(r) for r in rows("primary.csv")],
    "signs": [clean(r) for r in rows("signs.csv")],
    "branches": [clean(r) for r in rows("branches.csv")],
    "era5land": era5,
    "score_range": {k: [min(v), max(v)] for k, v in score_range.items()},
    "null": null,
    "datasets": {
        k: {kk: v[kk] for kk in ("rows", "missing", "first", "last", "downloaded_utc")} | {"api": v["request"]["api"], "collection": v["request"].get("collection")}
        for k, v in manifest.items()
    },
    "rainfall": {"chirps": rainfall("chirps__offa_point"), "era5_land": rainfall("era5_land__offa_point")},
}
OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n")
print(OUT, OUT.stat().st_size, "bytes")
print("normals", out["rainfall"]["chirps"]["normal_1991_2020"], out["rainfall"]["era5_land"]["normal_1991_2020"])
print("annual", out["rainfall"]["chirps"]["annual"][0], out["rainfall"]["chirps"]["annual"][-1])
print("seasons last", out["rainfall"]["chirps"]["seasons"]["belg"][-1], out["rainfall"]["chirps"]["seasons"]["kiremt"][-1])
