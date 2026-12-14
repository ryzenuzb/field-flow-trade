Use the shared Help page for public FAQ, support, terms, and privacy routes so footer destinations remain consistent without duplicating page layouts.
- Keep the premium AgriTech palette in semantic HSL tokens in src/index.css; shared primitives use those tokens to maintain light/dark consistency.
- AgriculturalScene renders decorative Uzbek labels over an optimized generated WebP farm illustration, never live-data claims; avoid heavy 3D runtimes to preserve load performance.
- ScrollReveal uses one one-time observer with reduced-motion support; content must remain visible without animation setup.
- Redesign changes are presentation-only: preserve domain handlers, API payloads, existing routes and role restrictions.
