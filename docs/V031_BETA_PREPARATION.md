# v0.31.0-dev — Beta quality review

Working name: Poké Track. Existing features, Android application ID, signing identity, storage keys, backup format and cloud project remain unchanged.

## Bundled snapshot audit

The release audit uses the actual app-bundled reference data and collection definitions: 1,025 National Dex species with base dimensions, stats, type and ability references; 1,351 reference forms, 938 moves, 2,223 items, 41 encounter-data versions, 13 HOME origin/registration Dex definitions, 41 main-game and 45 spin-off completion trackers, 69 game candidate pools, 2,608 historical event checklist entries and 42 collection views including the National and HOME Dexes. No duplicate game IDs, unknown species associations, duplicate checklist identities within a catalog, or mismatched HOME required denominators were found in this structural audit. Existing event metadata entries retain source references. These numbers describe the pinned bundled snapshot, not independent confirmation of every source, event, legal transfer, game roster or form. The audit reports 248 exact-art mapping review flags; 244 are Shiny Forms and 4 are shared-art variants. They remain open rather than guessing or replacing exact form artwork. No protected or external assets were added. Network-dependent art loading remains a device-test item.

## Safety and polish

The About page exposes local reference coverage, catalog review notes, clear unofficial fan-project and HOME-disconnection wording, and existing source links. Backup text distinguishes progress records from appearance and sign-in settings. Zero-species loading no longer displays NaN percent. Backup and cloud entries validate reserved property keys and timestamps; an invalid merge is rejected atomically. Stored sessions are validated against the local account owner; mismatches cannot start sync. Private Supabase service-role / secret keys are blocked. Sign-out clears the local session before remote logout and prevents subsequent sync writes from a still-running request. Cloud tests run with synthetic data; live account sync and physical-device appearance/restore testing remain to be verified. No live account data is accessed by the audit.

## Device test before stable release

Back up progress, install over v0.30.0 (do not uninstall), verify name/appearance and about coverage, offline startup and collection edits, same-account sync after reconnect, saved achievements/hunts/boxes, and backup export and preview. Do not restore over real progress solely for testing; use a separate test backup/device. Confirm artwork reports for forms that fail to show. Permanent branding is deferred to the next milestone.
