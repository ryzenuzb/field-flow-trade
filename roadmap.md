# Reference-based homepage design

- [x] Optimized floating-farm illustration, Uzbek glass labels and navigation styling.
- [x] Four quick links while preserving existing homepage features and access rules.
- [x] Desktop/mobile, dark-mode, reduced-motion, image loading and primary navigation checks.
- [ ] Signed-in role-specific visual checks (requires authorized buyer/farmer/admin accounts).

# Selected security fixes — 2026-12-16 batch
- [x] Fixed only the 30 selected findings across exports, orders, payments, chats, roles, rate limits and search; unselected findings unchanged.
- [x] Passed 7 CSV tests and 6 authorization tests; verified farmer 403, blocked-order sign-out, chat/payment/profile denials, self-attributed logs and safe live search.
- [x] Rescanned and updated all selected finding statuses; one unselected informational storage finding remains untouched.

# Selected security fixes
- [x] Restrict farmer-role assignment; database regression checks passed.
- [x] Secure block emails and daily statistics; replace legacy daily schedule with managed authentication.
- [x] Private verification uploads and signed viewing; existing public document migrated and removed; admin browser check passed.
- [x] Restrict message reads to their authors; two-user database regression passed and signed-in browser check showed 8 own messages while hiding 6 others.
- [x] Six authorization tests, database guard checks and live rejection checks passed; selected fixed findings updated.
- [x] Reconfirm farmer-role and daily-statistics authorization; no unselected findings changed.
