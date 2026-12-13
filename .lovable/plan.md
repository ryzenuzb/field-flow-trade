# Farm Trade premium AgriTech redesign

## Goal and boundaries

Redesign the existing application in place into a premium, futuristic, nature-inspired platform. Keep the UI in Uzbek and make it approachable for non-technical farmers.

This is presentation work, not a rebuild. Preserve all existing routes, authentication and recovery flows, role restrictions, data queries, business calculations, API payloads, Lovable Cloud configuration, database, storage, notifications, payments and integrations. No migrations, new services, replacement AI models, or new business features are included. The previously discussed chat security change is outside this redesign.

Only this plan and project memory have been changed during planning. Implementation begins after approval.

## Existing structure inspected

- React 18, TypeScript, Vite 5, Tailwind CSS 3, shadcn/Radix UI and Lucide icons. Recharts, Leaflet, image compression utilities and TanStack Query are already available.
- `src/App.tsx` owns the BrowserRouter and providers for theme, queries and notifications. It contains the homepage, marketplace, authentication/recovery, farmer application/dashboard, admin, profile, orders, chat, Soil Check and leaderboard routes.
- FAQ, support, terms and privacy already reuse `src/pages/Help.tsx`; preserve that shared page.
- `src/index.css` and `tailwind.config.ts` define semantic colors, typography, shadows and animations. Current styling mixes those tokens with direct color utilities. The font import appears after Tailwind directives; correct its placement as part of the typography work.
- `Index.tsx` combines navigation, a full-background farm photograph, static promotional statistics, weather, feature cards, how-it-works, pricing, AI assistant, CTA and footer. It also includes a role-controlled sub-admin panel.
- `Marketplace.tsx` uses the shared `ProductCard`, search, category/location/price filters, sorting, 12-item pagination and an order dialog. Its favorite handler currently only logs an action; do not turn it into a new saved-favorites feature or imply persistence.
- `AIAssistant.tsx` includes conversation messages, image selection/preview, a 5 MB limit and the existing `ai-farm-assistant` call. Its current container has a fixed 850 px height.
- `FarmerDashboard.tsx` already composes `FarmerStats`, `FarmerProductsTable`, `FarmerOrdersTable`, `ProductFormDialog`, weather and crop calendar. Preserve their handlers and calculations.
- Existing pricing uses the Fermer checkout and Klaster inquiry dialogs. Checkout contains Click, Payme and Uzum links; preserve the current transfer/receipt flow rather than suggesting a new automatic payment integration.
- ThemeProvider and ThemeToggle already support light, dark and system preferences. Preserve that capability while designing light-first.

These observations come from source inspection, not a signed-in runtime audit. Before implementation, capture the rendered baseline and check the accessible user flows with appropriate accounts.

## Visual direction

**Concept: a precision-grown agricultural workspace.** Apple-inspired restraint through generous whitespace, clear typography, precise alignment and quiet surfaces—not imitation branding.

Proposed palette, to be implemented as semantic HSL tokens:

| Role | Proposed color | Usage |
| --- | --- | --- |
| Forest | `#123D2B` | Primary actions, headings and navigation emphasis |
| Emerald | `#16865D` | Supporting accents and active states |
| Lime | `#D8EE9A` | Small highlights and decorative details, with dark text |
| Off-white | `#F7F9F3` | Page background |
| Surface | `#FFFFFF` | Cards and dialogs |
| Ink | `#182A22` | Body text |

Retain distinct payment-provider and error/status colors; do not recolor them all green. Give dark mode corresponding tokens so shared changes do not break it. Use lime sparingly, not for small low-contrast text.

Keep the existing Inter/Poppins font families, with restrained weights and consistent type scales. Use 16 px or larger body text where practical, 44 px minimum touch targets, 16–24 px card corners, fine borders and soft shadows. Reserve glass effects for the navigation and a few hero annotations; working tables and forms remain opaque and readable.

## Step-by-step implementation

### 1. Record the baseline and lock behavioral contracts

- Capture desktop and mobile appearances, existing navigation destinations, dialog states, loading/empty/error states and role-specific screens.
- List the handlers, inputs, component props and service calls that must stay identical before editing each screen.
- Use read-only inspection during baseline capture; do not create real orders, payments or user changes just to test appearance.
- Identify any existing runtime errors separately; do not silently fold unrelated fixes into this redesign.

### 2. Upgrade the shared design foundation

- Refine semantic tokens in `src/index.css` and Tailwind configuration: palette, spacing, radius, shadows, typography and motion.
- Update existing button, card, badge, field, dialog, sheet, table, skeleton and empty-state styles rather than creating a second UI library.
- Replace direct color classes in redesigned areas with semantic variants. Keep status meanings and provider branding intact.
- Add reduced-motion support, clear focus rings and consistent disabled states before adding effects.

### 3. Refine navigation and shared page framing

- Restyle the existing navigation with a restrained translucent surface, clearer active links and compact desktop spacing.
- Preserve role-driven visibility, sign-in/out actions, notifications, theme toggle and mobile sheet behavior.
- Harmonize breadcrumbs and page headers without introducing a second router or duplicating navigation controls.
- Restyle the homepage footer while preserving confirmed contact links and Help destinations.

### 4. Transform the homepage and agricultural hero

- Replace the dark full-photo treatment with an off-white split composition: concise Uzbek headline and existing CTAs on one side, a sculptural agricultural scene on the other.
- Build an isometric crop/field scene with lightweight CSS perspective and transforms, layered SVG shapes and subtle lighting. Add a compact optimized static asset only if needed for visual quality.
- Use slow decorative motion and a static fallback. On mobile, stack copy before the scene and simplify decorative layers; reduced-motion users receive a still scene.
- Decorative labels must not pretend to be live readings, actual balances or AI results.
- Retain weather, feature destinations, how-it-works, both pricing cards, checkout/inquiry dialogs, AI anchor, CTA and role-controlled sub-admin tools.
- Give pricing and how-it-works a consistent premium rhythm. Preserve the displayed Fermer price and existing commercial terms.
- Keep existing promotional copy during the visual pass. Flag the hard-coded statistics for owner verification; do not add new numerical claims or invent data-backed counters.

### 5. Upgrade the marketplace in place

- Redesign `ProductCard` with a stable image ratio, clearer product name/price hierarchy, seller/location details, readable ratings and a strong purchase action.
- Preserve all props, stock behavior and order-dialog callbacks. Handle missing images without inserting fake product listings.
- Refine the existing filter panel and mobile controls, with readable active-filter chips and unchanged reset/sort/pagination behavior.
- Improve loading, empty and unavailable states. Do not introduce a cart system, saved favorites, new product-detail pages or new filtering rules.

### 6. Modernize the AI Agro Assistant

- Keep the existing assistant instance and API call. Restyle its header, empty state, message bubbles, composer, image preview and pending/error feedback.
- Replace the fixed-height presentation with a viewport-aware layout that remains usable with a mobile keyboard.
- Maintain message order, image limits, upload/removal behavior and send/loading restrictions.
- No invented chat history, simulated responses, new AI capabilities or model changes.

### 7. Clean up the farmer dashboard

- Establish a clearer header with the existing add-product action, followed by the existing metrics and management tools; arrange weather/calendar as supporting information.
- Restyle existing stats, product/order tables and product dialog with consistent spacing and status badges.
- On narrow screens, use compact row layouts or locally scrollable tables while keeping every action accessible.
- Preserve product creation/edit/delete, image compression/storage, order transitions, totals, regional choices and all role checks exactly.

### 8. Apply the same system to remaining screens

- Carry the visual language into auth/recovery, farmer application, profile/referrals, order history/rating, leaderboard, chat and Soil Check.
- Preserve maps and report/request controls; avoid transforms that interfere with map interaction.
- Restyle admin/sub-admin tables, charts, filters and dialogs without changing privileges, exports, payments, approvals or error monitoring.
- Continue reusing the shared Help page and existing routes. Add no duplicate pages or functional replacements.

### 9. Complete accessibility, responsive and performance validation

- Verify representative widths of 360, 390, 768, 1280 and 1440 px; check touch controls, readable text, dialogs, sticky headers and local table scrolling.
- Test keyboard navigation, focus return after dialogs, reduced motion, contrast and existing dark mode.
- Check guest, buyer, farmer and authorized admin views with appropriate accounts. If credentials are unavailable, explicitly list those flows as unverified rather than claiming success.
- Exercise navigation, filters, sorting, pagination, order-dialog states, assistant image controls, product forms, ratings, recovery screens and Help/contact links without unintended live transactions.
- Compare pre/post service calls and business-handler diffs to confirm visual changes have not altered logic.
- Inspect current build logs and run relevant existing checks; assess browser errors and before/after loading behavior.

## Technical approach and performance guardrails

- Keep React/Vite/Tailwind 3 and the current provider/router structure. Reuse shadcn/Radix, Lucide, Recharts and Leaflet.
- Do not add Three.js, React Three Fiber, GSAP or a large animation library. Prefer CSS transforms/opacity and a small shared IntersectionObserver for one-time reveal effects.
- Content remains visible if animation setup fails. Respect `prefers-reduced-motion`; stop offscreen decorative movement and avoid perpetual animation on product lists.
- Prefer 150–250 ms control transitions and restrained section reveals. Avoid scroll hijacking, heavy parallax, global `transition-all` and broad animated blur effects.
- Use image dimensions to prevent layout shift, responsive optimized assets and lazy loading below the fold. Prioritize the hero asset only when one is used.
- Keep backend files, generated integration files, schema, policies, credentials, auth configuration and API contracts untouched.
- Extract presentation-only helpers only where they reduce duplication; keep current page ownership and domain handlers in place.

## Acceptance criteria

1. The existing app looks coherent, premium and light-first on mobile and desktop.
2. The agricultural hero has convincing depth without a heavy 3D runtime.
3. All existing routes and role restrictions remain intact.
4. Marketplace, assistant, farmer tools, payments, notifications, recovery, maps and reports retain their existing behavior.
5. No duplicate pages, invented features, fabricated data or new integrations are introduced.
6. Reduced-motion, keyboard, contrast and dark-mode checks pass for changed UI.
7. No new runtime/build errors or material loading-speed regressions are introduced; any unverified signed-in flows are reported explicitly.

## Approval

Approve this plan to begin the in-place visual redesign, starting with the shared design foundation and homepage, then marketplace, AI assistant and farmer dashboard before the remaining screens. Until approval, no application code or service configuration will change.