# Reference-based homepage design

- [x] Optimized floating-farm illustration, Uzbek glass labels and navigation styling.
- [x] Four quick links while preserving existing homepage features and access rules.
- [x] Desktop/mobile, dark-mode, reduced-motion, image loading and primary navigation checks.
- [ ] Signed-in role-specific visual checks (requires authorized buyer/farmer/admin accounts).

# Selected security fixes
- [x] Restrict farmer-role assignment; database regression checks passed.
- [x] Secure block emails and daily statistics; replace legacy daily schedule with managed authentication.
- [x] Private verification uploads and signed viewing; existing public document migrated and removed; admin browser check passed.
- [ ] General-chat access change awaits owner's choice: author-only or preserve shared chat.
- [x] Six authorization tests, database guard checks and live rejection checks passed; selected fixed findings updated.

# Selected security recheck
- [x] Confirm live farmer-role assignment requires a stored administrator role and approved verification; all three selected duplicate findings are resolved.
- [x] Confirm daily statistics verifies callers before private reads; six authorization tests passed and anonymous/invalid-token requests returned 401.
- [ ] Shared-chat read policy requires the owner's decision before restricting who can see messages; no unselected findings changed.
