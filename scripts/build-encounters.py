"""Build offline, form-specific encounter index from pinned PokeAPI CSVs."""
import csv,io,json,urllib.request
from collections import defaultdict
from pathlib import Path
REV="de6760be38b60a3024f1d9054330ff265f0dc619"
BASE=f"https://raw.githubusercontent.com/PokeAPI/pokeapi/{REV}/data/v2/csv/"
def rows(name):
    with urllib.request.urlopen(BASE+name+".csv",timeout=120) as r:
        return list(csv.DictReader(io.StringIO(r.read().decode("utf-8-sig"),newline="")))
def names(name): return {r["id"]:r["identifier"] for r in rows(name)}
def english(name,key): return {r[key]:r["name"] for r in rows(name) if r["local_language_id"]=="9" and r["name"]}
def pretty(s): return s.replace("-"," ").title()
versions=names("versions")
methods=names("encounter_methods")
method_names=english("encounter_method_prose","encounter_method_id")
condition_names=names("encounter_condition_values")
condition_text=english("encounter_condition_value_prose","encounter_condition_value_id")
location_names=english("location_names","location_id")
area_text=english("location_area_prose","location_area_id")
areas={r["id"]:area_text.get(r["id"]) or " · ".join(filter(None,[location_names.get(r["location_id"]),pretty(r["identifier"])])) or "Area "+r["id"] for r in rows("location_areas")}
slots={r["id"]:r for r in rows("encounter_slots")}
conditions=defaultdict(set)
for row in rows("encounter_condition_value_map"):
    i=row["encounter_condition_value_id"]
    conditions[row["encounter_id"]].add(condition_text.get(i,pretty(condition_names[i])))
forms={r["id"] for r in rows("pokemon") if 1<=int(r["species_id"])<=1025}
# Combine slots only when version, exact form, area, method, condition and levels agree.
groups=defaultdict(dict)
for r in rows("encounters"):
    if r["pokemon_id"] not in forms: continue
    slot=slots[r["encounter_slot_id"]]
    k=(r["pokemon_id"],versions[r["version_id"]],r["location_area_id"],slot["encounter_method_id"],tuple(sorted(conditions[r["id"]])),int(r["min_level"]),int(r["max_level"]))
    groups[k][r["encounter_slot_id"]]=int(slot["rarity"]) if slot["rarity"] else None
out=defaultdict(lambda:defaultdict(list))
counts=defaultdict(int)
for (pid,game,area,method,cond,lo,hi),rates in sorted(groups.items()):
    rate=sum(rates.values()) if all(v is not None for v in rates.values()) else None
    if rate is not None and not 0<rate<=100: rate=None
    if methods[method] in {"gift","gift-egg","npc-trade","static","snag","snag-rematch"}: rate=None
    out[pid][game].append([areas[area],method_names.get(method,pretty(methods[method])),lo,hi,rate,list(cond)])
    counts[game]+=1
assert len(out)>300 and counts["red"]>100 and counts["diamond"]>100
assert any("Viridian" in row[0] for row in out["25"]["red"])
target=Path("app/src/main/assets/www/assets/encounters.json")
target.write_text(json.dumps({"source":REV,"coverage":counts,"forms":out},ensure_ascii=False,separators=(",",":")),encoding="utf-8")
print(f"Encounters: {sum(counts.values())} grouped records, {len(out)} forms, {len(counts)} versions. Coverage: {dict(counts)}")
