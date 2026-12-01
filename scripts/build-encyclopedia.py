"""Generate offline English reference data at a pinned PokeAPI revision.
Build-time only; no network needed by the encyclopedia itself.
"""
import csv, io, json, urllib.request
from collections import defaultdict
from pathlib import Path

REV="de6760be38b60a3024f1d9054330ff265f0dc619"
BASE=f"https://raw.githubusercontent.com/PokeAPI/pokeapi/{REV}/data/v2/csv/"
def rows(name):
    with urllib.request.urlopen(BASE+name+".csv",timeout=90) as r:
        return list(csv.DictReader(io.StringIO(r.read().decode("utf-8-sig"),newline="")))
def names(name):
    return {r["id"]:r["identifier"] for r in rows(name)}
def clean(s):
    return " ".join(s.replace("\x0c"," ").split())
def number(s):
    return int(s) if s else None
species={r["id"]:r for r in rows("pokemon_species") if 1<=int(r["id"])<=1025}
versions=names("versions")
groups=names("version_groups")
eggs=names("egg_groups")
stats=defaultdict(dict)
for r in rows("pokemon_stats"):
    if r["stat_id"] in "1 2 3 4 5 6".split():
        stats[r["pokemon_id"]][int(r["stat_id"])]=int(r["base_stat"])
forms={}
for r in rows("pokemon"):
    if r["species_id"] not in species: continue
    s=stats[r["id"]]
    forms[r["id"]]={"species":int(r["species_id"]),"height":number(r["height"]),"weight":number(r["weight"]),"stats":[s.get(i) for i in range(1,7)] if len(s)==6 else None}
    if r["is_default"]=="1": species[r["species_id"]]["default"]=r["id"]
eggmap=defaultdict(list)
for r in rows("pokemon_egg_groups"):
    eggmap[r["species_id"]].append(eggs[r["egg_group_id"]])
genus={}
for r in rows("pokemon_species_names"):
    if r["local_language_id"]=="9": genus[r["pokemon_species_id"]]=r["genus"]
flavors=defaultdict(dict)
for r in rows("pokemon_species_flavor_text"):
    if r["language_id"]=="9" and r["species_id"] in species:
        flavors[r["species_id"]][r["version_id"]]=clean(r["flavor_text"])
abilities=names("abilities")
ability_text=defaultdict(dict)
for r in rows("ability_flavor_text"):
    if r["language_id"]=="9" and r["ability_id"] in abilities:
        ability_text[abilities[r["ability_id"]]][r["version_group_id"]]=clean(r["flavor_text"])
triggers=names("evolution_triggers")
items=names("items")
locations=names("locations")
moves=names("moves")
types=names("types")
regions=names("regions")
forms_names=names("pokemon_forms")
requirements=defaultdict(list)
for r in rows("pokemon_evolution"):
    if r["evolved_species_id"] not in species: continue
    conditions=[]
    for field,label,lookup in [
        ("trigger_item_id","Use item",items),("held_item_id","Hold item",items),
        ("location_id","Location",locations),("known_move_id","Know move",moves),
        ("known_move_type_id","Know move type",types),("party_species_id","Party species",{k:v["identifier"] for k,v in species.items()}),
        ("party_type_id","Party type",types),("trade_species_id","Trade for",{k:v["identifier"] for k,v in species.items()}),
        ("region_id","Region",regions),("required_pokemon_form_id","Required form",forms_names),
        ("evolved_pokemon_form_id","Resulting form",forms_names),("used_move_id","Use move",moves)]:
        v=r.get(field)
        if v: conditions.append(label+": "+lookup.get(v,"ID "+v).replace("-"," "))
    for field,label in [("minimum_level","Level"),("minimum_happiness","Friendship"),("minimum_beauty","Beauty"),("minimum_affection","Affection"),("minimum_move_count","Move uses"),("minimum_steps","Steps"),("minimum_damage_taken","Damage taken"),("percentage_chance","Chance (%)"),("time_of_day","Time of day"),("nature_bitmask","Nature condition (source bitmask)")]:
        if r.get(field): conditions.append(label+": "+r[field])
    for field,label in [("needs_overworld_rain","Overworld rain"),("turn_upside_down","Turn device upside down"),("needs_multiplayer","Multiplayer"),("near_special_rock","Near special rock")]:
        if r.get(field)=="1": conditions.append(label)
    if r.get("gender_id"): conditions.append("Gender: "+{"1":"female","2":"male","3":"genderless"}.get(r["gender_id"],r["gender_id"]))
    if r.get("relative_physical_stats") in ("-1","0","1"): conditions.append("Attack "+{"-1":"<","0":"=","1":">"}[r["relative_physical_stats"]]+" Defense")
    if r.get("condition_expression"): conditions.append("Additional source condition: "+r["condition_expression"])
    entry={"method":triggers.get(r["evolution_trigger_id"],"unknown"),"game":groups.get(r.get("version_group_id"),""),"conditions":conditions}
    if entry not in requirements[r["evolved_species_id"]]: requirements[r["evolved_species_id"]].append(entry)
out={}
for k,r in species.items():
    out[k]={"genus":genus.get(k,""),"parent":number(r["evolves_from_species_id"]),"chain":number(r["evolution_chain_id"]),"gender":number(r["gender_rate"]),"catch":number(r["capture_rate"]),"eggs":eggmap[k],"default":int(r["default"]),"flavor":flavors[k],"evolution":requirements[k]}
assert len(out)==1025 and all(str(s["default"]) in forms for s in out.values())
assert out["1"]["flavor"] and forms["1"]["stats"]==[45,49,49,65,65,45]
assert forms["10034"]["stats"] and out["2"]["parent"]==1
data={"source":REV,"species":out,"forms":forms,"versions":versions,"versionGroups":groups,"abilities":ability_text}
target=Path("app/src/main/assets/www/assets/encyclopedia.json")
target.parent.mkdir(parents=True,exist_ok=True)
target.write_text(json.dumps(data,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
print(f"Encyclopedia: {len(out)} species, {len(forms)} forms, {sum(len(x['flavor']) for x in out.values())} English entries, {len(ability_text)} ability descriptions.")
