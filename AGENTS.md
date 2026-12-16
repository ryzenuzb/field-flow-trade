Use the shared Help page for public FAQ, support, terms, and privacy routes so footer destinations remain consistent without duplicating page layouts.
- Keep the premium AgriTech palette in semantic HSL tokens in src/index.css; shared primitives use those tokens to maintain light/dark consistency.
- AgriculturalScene renders decorative Uzbek labels over an optimized generated WebP farm illustration, never live-data claims; avoid heavy 3D runtimes to preserve load performance.
- ScrollReveal uses one one-time observer with reduced-motion support; content must remain visible without animation setup.
- Redesign changes are presentation-only: preserve domain handlers, API payloads, existing routes and role restrictions.
- Privileged notification and metrics handlers verify caller identity and stored roles before service access; metrics also accepts managed schedule authentication to preserve daily jobs.
- Verification files live in the private verification-documents bucket; store object paths and issue short-lived signed links for owners/reviewers, never public URLs.
- Farmer role assignment requires an administrator and an approved verification; signup never assigns seller privileges.
- Shared require-role.ts validates identity and stored roles for privileged handlers; run Deno authorization tests with --no-config --no-lock --node-modules-dir=none to avoid frontend dependency resolution.
- Signup feedback must distinguish empty-identity duplicate responses from new accounts and active sessions; never claim an email was sent for an existing confirmed account.
