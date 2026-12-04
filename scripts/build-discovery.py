"""Build a compact offline Discovery index from the same pinned PokeAPI revision."""
import csv, io, json, urllib.request
from pathlib import Path
from collections import defaultdict
REV="de6760be38b60a3024f1d9054330ff265f0dc619"
BASE=f"https://raw.githubusercontent.com/PokeAPI/pokeapi/{REV}/data/v2/csv/"
def rows(name):
    with urllib.request.urlopen(BASE+name+".csv", timeout=120) as r:
        return list(csv.DictReader(io.StringIO(r.read().decode("utf-8-sig"),newline="")))
def names(name): return {int(r["id"]):r["identifier"] for r in rows(name)}
def n(v): return int(v) if v else None
def clean(v): return " ".join(v.split())
types=names("types")
abilities=names("abilities")
groups=names("version_groups")
methods=names("pokemon_move_methods")
categories=names("move_damage_classes")
species={int(r["id"]):r for r in rows("pokemon_species") if 1<=int(r["id"])<=1025}
forms={}
for r in rows("pokemon"):
    sid=int(r["species_id"])
    if sid in species:
        forms[int(r["id"])]={"species":sid,"name":r["identifier"],"default":r["is_default"]=="1","types":[],"abilities":[]}
for r in rows("pokemon_types"):
    f=forms.get(int(r["pokemon_id"]))
    if f is not None: f["types"].append((int(r["slot"]),types[int(r["type_id"])]))
for r in rows("pokemon_abilities"):
    f=forms.get(int(r["pokemon_id"]))
    if f is not None: f["abilities"].append([abilities[int(r["ability_id"])],r["is_hidden"]=="1"])
for f in forms.values(): f["types"]=[t for _,t in sorted(f["types"])]
moves={}
for r in rows("moves"):
    mid=int(r["id"])
    moves[mid]={"name":r["identifier"],"type":types[int(r["type_id"])],"category":categories[int(r["damage_class_id"])],"power":n(r["power"]),"accuracy":n(r["accuracy"]),"pp":n(r["pp"]),"priority":int(r["priority"]),"gen":int(r["generation_id"]),"texts":{}}
for r in rows("move_flavor_text"):
    if r["language_id"]=="9" and int(r["move_id"]) in moves:
        moves[int(r["move_id"])]["texts"][r["version_group_id"]]=clean(r["flavor_text"])
# Actual form + version group + method + level. Never synthesize missing learnsets.
learn=defaultdict(lambda:defaultdict(set))
for r in rows("pokemon_moves"):
    pid=int(r["pokemon_id"]); mid=int(r["move_id"])
    if pid in forms and mid in moves:
        learn[pid][int(r["version_group_id"])].add((mid,int(r["pokemon_move_method_id"]),int(r["level"])))
learn={pid:{vg:sorted(entries) for vg,entries in v.items()} for pid,v in learn.items()}
# Current-generation reference stats remain in encyclopedia.json; history is explicitly scoped to learnsets.
items=names("items")
out={"items":items,"source":REV,"forms":forms,"moves":moves,"groups":groups,"methods":methods,"learn":learn,"species":{sid:{"legendary":r["is_legendary"]=="1","mythical":r["is_mythical"]=="1","parent":n(r["evolves_from_species_id"]),"chain":n(r["evolution_chain_id"])} for sid,r in species.items()}}
assert len(forms)>=1300 and len(moves)>=900 and 1 in learn
assert any(row[0]==89 for g in learn[6].values() for row in g)
target=Path("app/src/main/assets/www/assets/discovery.json")
target.write_text(json.dumps(out,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
print(f"Discovery: {len(forms)} forms, {len(moves)} moves, {sum(len(rows) for groups in learn.values() for rows in groups.values())} learnset records, {len(groups)} version groups.")
