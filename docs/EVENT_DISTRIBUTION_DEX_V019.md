# Poké Track v0.19.0 — historical event distribution catalog

## Catalog snapshot

The 2,610 archive-derived checklist entries are from the Released folders of
[Project Pokémon Events Gallery](https://github.com/projectpokemon/EventsGallery/tree/f1f3095183ee54dca63216164adb1f278714ec55/Released)
(commit dated 2026-11-13). No Wonder Card binaries, save data, or archived artwork
are copied into Poké Track. Existing 15 independently sourced event/Worlds records
retain their original keys, for 2,625 total entries across the two lists
(2,608 Event Dex and 17 Worlds).

Archive-derived entries use the event filename, recipient generation/game, species ID,
card ID (where available), explicit year if identifiable in the title/campaign,
explicit language labels, archive file count, and a pinned source link. Exact
distribution dates, original trainer, trainer ID, level, ball, region, and moves
are intentionally not inferred from absent data. Archive-recreated HOME gifts
are labeled reconstructed. The displayed artwork represents the species, not
proof of an exact distribution form. The catalogue is not a legality checker or
a promise that any event can still be redeemed. Locale/card variants remain
separate where the archive naming or card ID differs.

## Processing rules

- Start with 8,795 candidate files across nine generations.
- Exclude item/clothing rewards, repeatable Dream World encounters (keep explicit
  promotions/PGL), duplicated Pal Park/hex-converted records, non-distribution
  rewards, and non-HOME simulated records except applicable named gift records.
- Merge duplicate specimen checksums, variable PCNY serials, repeated MYSTRY
  specimens, language-only differences when the remaining label and card match,
  and archive revision suffixes. Preserve distinct event labels, cards and forms.
- Skip archive counterparts of existing official records (47 source files),
  including multiple randomized Mew Tera types and Spewpa patterns, rather than
  making users re-collect one gift.
- Two unclassified candidate filenames (an item bundle and an event distortion)
  were left out rather than guessing their species.
- The source archive is not complete, and automated normalization cannot prove
  every historical event identity. Some regional translations or card variants
  may describe the same underlying event. Older missing distributions, exact
  card attributes, and later events need further cross-checking. Pokémon GO
  costumes, raid encounters and outbreak events are not direct distributed
  gifts in this catalog. HOME Rewards remains its own independent collection.

## Browse and ownership

Collections → Event Dex or Worlds Distributions. Filter by generation, game,
year (including unknown), event type, Have/Need, and search text. Expand an
individual event for its documented fields, exact source link and species
navigation. The page remains paginated; event details are collapsed by default.
Collection IDs and all pre-existing progress keys remain unchanged; each newly
imported event uses its own stable archive ID. No National, shiny or variant
ownership is automatically set. Backup/sync storage formats remain unchanged.

## Reproduce the pinned catalog

Clone the Project Pokémon Events Gallery repository to a separate local
directory. From the Poké Track checkout:
```
python scripts/build-event-archive.py --archive-root /path/to/EventsGallery
node scripts/verify-event-archive.mjs
```
The importer only reads the archive file paths at the pinned commit. It does not
access user saves, modify the archive, or distribute gift files.
