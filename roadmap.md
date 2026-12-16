# Reference-based homepage design

- [x] Optimized floating-farm illustration, Uzbek glass labels and navigation styling.
- [x] Four quick links while preserving existing homepage features and access rules.
- [x] Desktop/mobile, dark-mode, reduced-motion, image loading and primary navigation checks.
- [ ] Signed-in role-specific visual checks (requires authorized buyer/farmer/admin accounts).

# Selected security fixes — 2026-12-16 batch
- [ ] Inspect and fix only the 30 selected findings; leave every unselected finding unchanged.
- [ ] Run targeted authorization, database and browser checks for the changed paths.
- [ ] Rescan and update the selected findings' statuses.

# Selected security fixes
- [x] Restrict farmer-role assignment; database regression checks passed.
- [x] Secure block emails and daily statistics; replace legacy daily schedule with managed authentication.
- [x] Private verification uploads and signed viewing; existing public document migrated and removed; admin browser check passed.
- [x] Restrict message reads to their authors; two-user database regression passed and signed-in browser check showed 8 own messages while hiding 6 others.
- [x] Six authorization tests, database guard checks and live rejection checks passed; selected fixed findings updated.
- [x] Reconfirm farmer-role and daily-statistics authorization; no unselected findings changed.
