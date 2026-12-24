# Poké Track v0.25.0 — Trainer Arcade

Development branch based on v0.24.1 cloud-pagination, retaining existing ownership, Android application ID and signing configuration.

- Trainer Resources → Trainer Arcade, no new bottom navigation item.
- 11 modes: silhouette, trivia, type matchups, evolution, National Dex numbers, fact-based Pokédex clues, base stats, debut regions, Gym Leader locations, memory matching, daily mixed quiz.
- Generation selection for applicable modes; easy/normal/hard changes answer count where available or number of memory pairs. Daily is a fixed mixed challenge based on the device's local calendar date. Artwork comes from the existing app artwork references, and may require connectivity.
- Arcade scores are separate `arcade:` records and use the existing backup/sync storage. No ownership records are changed. Daily challenges can be replayed; no rewards are awarded to the actual collection or Badge Case.
- Local tests cover unique answer options, daily determinism, scoring, duplicate-answer protection, memory completion, and key isolation.

## Approved future milestones
0.26 Expanded Adventures & Game Completion Integration (spin-off playthroughs, per-game Dex completion, manual historical completion, linked playthrough/Badge Case/Passport); 0.27 Shiny Hunting; 0.28 Box Planner; 0.29 Ribbon & Mark Dex; 0.30 Route Completion; 0.31 Battle Facilities; 0.32 Mystery Gift Calendar; 0.33 Trainer Journal & Goals; 0.34 Database, artwork, guide expansion; 0.35 Cloud Sync, Reliability & Credits; 0.36 Final Beta; 1.0 release. The active pagination fix is inherited, but real-device synchronization remains to be verified.
