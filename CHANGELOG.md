# Changelog

All notable changes to **GEO Ride** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.10] (2026-12-14)

### Added & Improved

- **Google AdSense & Legal Readiness**: Added `public/ads.txt` (`pub-4443858795236033`), pre-authorized Google AdSense domains in `netlify.toml` CSP with dedicated `/ads.txt` caching headers, updated `privacy.html` with Google AdSense / Consent Mode v2 cookie disclosures and opt-out links, synced legal dates across `privacy.html`, `terms.html`, and `refund.html`, and refreshed `public/sitemap.xml` timestamps.
- **Expanded AI Search Referral Tracking**: Added `doubao.com`, `deepseek.com`, and `grok.com` to `AI_REFERRAL_DOMAINS` in `js/analytics.js`, backed by new unit tests in `tests/analytics.test.js`.

### Fixed

- **Global Error Telemetry & Service Worker Hardening**: Fixed `app.js` global error reporting so `app_error` includes `event.message` and properly filters third-party `Script error.` / browser extension noise; upgraded `public/sw.js` (`georide-v10`) to bypass crawler metadata files (`/ads.txt`, `/robots.txt`, `/sitemap.xml`, `/llms*.txt`) and return `Response.error()` on offline asset misses instead of `undefined`.
- **Database Plan Feature Alignment**: Cleaned stale draft feature descriptions in Supabase `public.georide_plans` (`pro_monthly`, `pro_yearly`, `pro_lifetime`) to accurately reflect live GEO Ride Pro privileges.

## [1.2.9] (2026-12-13)

### Fixed & Hardened

- **Startup Resilience (WebGL & Mapbox Fallback)**: Added a clean fallback overlay with a one-click `RETRY` action when WebGL cannot initialize or the Mapbox CDN is blocked, preventing frozen loading screens and uncaught `mapboxgl` / WebGL errors (`app.js`).
- **Keyboard, Worker, Three.js & MQTT Stability**: Guarded keyboard listeners against autofill/mobile events with undefined `e.key` (`js/controls.js`), switched `physics.worker.js` to a classic worker with an error boundary (`js/physics.js`), protected `THREE.WebGLRenderer` against lost/null WebGL contexts on iOS Safari (`js/three-manager.js`), guarded MQTT reconnects against already-connected state (`js/multiplayer.js`), and silenced duplicate Service Worker cache write rejections (`public/sw.js`, `georide-v9`).
- **Pro Activation Anti-Spam & URL Guard**: Added a client-side rate limit (4s cooldown, max 5 failed attempts per 10 minutes) on Pro email activation (`js/ui.js`), blocked unauthorized `?vehicle=god` URL spawning for free users (`app.js`), and filtered third-party browser extension/proxy noise from error telemetry (`js/analytics.js`).

## [1.2.8] (2026-12-02)

### Added

- **One-Time In-Game God Mode Trial Nudge**: Warmed-up free players who have not used their 60-second God Mode trial now receive a single, non-blocking floating `TRY 60s FREE` offer after reaching 1 minute of driving or beating a personal speed record (after 20s in session). It auto-hides after 16 seconds (pausing if focused), never steals driving focus, never overlaps modals or the Ko-fi support popup, and logs `god_trial_nudge_shown`, `god_trial_nudge_click`, and `god_trial_nudge_dismiss` in GA4.

### Changed & Fixed

- **One-Shot Ko-fi Checkout Return Prompt**: Fixed a UX bug where returning to the browser tab after clicking a Ko-fi checkout link without purchasing could reopen the Pro modal repeatedly for up to 6 hours. Pending checkout state is now consumed once on return (`consumePendingCheckout`) with a 45-minute window.
- **Pro Email Activation Polish & Instant Trial Exit**: Prevented duplicate activation submissions while checking or holding `Enter`, stopped logging empty/invalid submissions as `pro_activation_attempt`, improved Ko-fi retry guidance, and ensured toggling God Mode off in Settings immediately ends an active trial while restoring saved map/3D preferences.

## [1.2.7] (2026-11-28)

### Added

- **60-Second Free God Mode Trial**: Every free player can now test-drive the 1,000+ km/h collision-free God Mode ghost vehicle for 60 seconds (once per device) directly from `Settings > Driving`, the Pro modal (`Try God Mode free for 60 seconds`), or the landing page fleet showcase (`/play?god_trial=1`).
- **Live Trial Countdown HUD**: Added a floating countdown bar with remaining time, a warning pulse during the final 10 seconds, and a `KEEP IT` shortcut that opens the Pro pass modal. When the 60-second trial ends, the simulator returns to the road vehicle and opens the Ko-fi Pro pass prompt.
- **Ko-fi Return Activation Prompt & Trial Analytics**: Automatically guides players back to the Pro email activation field when returning from Ko-fi checkout, and tracks `god_trial_start`, `god_trial_end`, `god_trial_cta_click`, `god_trial_unlock_click`, `god_trial_converted`, and `pro_checkout_return` in GA4.

### Changed & Fixed

- **Ko-fi Copy & Telemetry Consistency**: Synced dynamic annual pass labels (`for 1 Year`), updated donation telemetry provider to `kofi`, auto-dismissed the tutorial modal when launching via `/play?god_trial=1`, and updated `public/llms.txt` and `public/llms-full.txt` pricing metadata.

## [1.2.6] (2026-11-23)

### Added

- **Full Ko-fi Shop & Automated Webhook Pro Provisioning**: Migrated all GEO Ride Pro checkout flows (Monthly 30-Day Pass `$2.99`, Annual 1-Year Pass `$14.88`, and Lifetime Founder `$29.99`) to Ko-fi (`https://ko-fi.com/georide/shop`), backed by a dedicated Supabase Edge Function (`kofi-webhook`) with verification token validation, idempotency tracking (`kofi_events`), automatic pass extension on renewal, and dual-email extraction (checkout email + optional email in message).

### Changed

- **Unified Ko-fi Checkout & Legal Pages**: Updated all checkout links, Pro subscription management panels, FAQs, and legal documents (`index.html`, `play.html`, `js/landing.js`, `js/ui.js`, `privacy.html`, `refund.html`, `terms.html`, and `public.georide_plans`) to use Ko-fi PayPal & card checkout.

## [1.0.3](https://github.com/milan-petkovski/GEO-Ride/compare/v1.0.2...v1.0.3) (2026-11-04)

### Bug Fixes

- Add esbuild dependency and simplify build config ([0077eea](https://github.com/milan-petkovski/GEO-Ride/commit/0077eeadf46fe9d83730bf5593638ba1c16e28ad))
- Change manualChunks to function to resolve Netlify build error ([757b4f0](https://github.com/milan-petkovski/GEO-Ride/commit/757b4f000afddeca9026f255dfe33fcf769e0478))
- **ci:** update actions to v4 ([a2093b5](https://github.com/milan-petkovski/GEO-Ride/commit/a2093b5e4678de7b73fbf98fbf5dc60e11845010))
- Correct Vite environment variable usage and Netlify publish directory ([bd1d3f4](https://github.com/milan-petkovski/GEO-Ride/commit/bd1d3f409ec0ce737f9e60b28818560fb5b84fe0))
- Ignore R key when Ctrl or Meta is held to allow browser refresh ([3756b8d](https://github.com/milan-petkovski/GEO-Ride/commit/3756b8dbb32dae7f601a6ba399d6af56cca372b3))
- Map MAPBOX_TOKEN to VITE_MAPBOX_TOKEN at build time ([779edee](https://github.com/milan-petkovski/GEO-Ride/commit/779edee6b4223c4905bb17ae0928e99060117609))
- **security:** resolve js-yaml vulnerability ([7678ca2](https://github.com/milan-petkovski/GEO-Ride/commit/7678ca2016f6d434ba8a3b00c843f98588e282dd))
- Switch from terser to esbuild for minification ([8ed822c](https://github.com/milan-petkovski/GEO-Ride/commit/8ed822c8f90a4fe41eb71b10bd2b49e55953d858))
- Update esbuild to compatible version (^0.28.0) for Vite 8 ([f0025a5](https://github.com/milan-petkovski/GEO-Ride/commit/f0025a5b73b44103ec26086d5c9553d077363b45))

## [1.2.5] (2026-11-02)

### Added

- **Single Active Session Pro Protection (Instant Free Reversion)**: Added server-side single active session enforcement for GEO Ride Pro via atomic Supabase RPCs (`activate_georide_pro_session`, `verify_georide_pro_session`) and lightweight Realtime WebSocket synchronization. When a Pro account is activated on a new device, previous active devices are automatically and seamlessly transitioned to Free mode with an informative toast notice, keeping 60 FPS WebGL/Three.js rendering and vehicle physics completely uninterrupted with zero background interval polling.
- **Ko-fi Creator Support Integration**: Upgraded the simulator's community donation system to Ko-fi (`https://ko-fi.com/georide`), enabling players to easily support server costs and ongoing development with one-time or monthly tips via Apple Pay, Google Pay, credit cards, or PayPal.
- **Responsive Pricing Support Banner & Footer Links**: Integrated a responsive neon support bar on the landing page (`index.html`) below pricing tiers, offering players an alternative micro-donation route ($3 / $5) without subscription commitments, plus direct footer navigation links.
- **In-Game Vehicle Garage Support Prompts**: Added contextual community support prompts inside `Settings > Driving` beneath vehicle class selection, inviting enthusiasts to directly fund new high-poly 3D vehicle models and real-world engine audio.
- **GitHub Sponsors Configuration**: Added `.github/FUNDING.yml` to enable the native GitHub Sponsor button directly on the open-source repository.

### Changed & Fixed

- **WebGL & Promise Cleanup**: Resolved unhandled promise rejection warnings during fast map style switching and improved WebGL resource disposal on mobile devices.
- **Documentation & Links**: Replaced all legacy PayPal.me endpoints across the simulator, modals, and `README.md` with the official Ko-fi integration.

## [1.2.4] (2026-11-02)

### Added

- **Fungies Customer Self-Service Portal**: Direct integration with the Fungies customer portal at `pay.milanwebportal.com/portal`, enabling passwordless magic link sign-in, real-time subscription status, payment method updates, downloadable invoices, and one-click cancellation.
- **Automated Webhook Provisioning & Grace Periods**: Hardened Fungies webhook processing with HMAC SHA-256 signature verification, idempotency duplicate prevention, and automatic grace period calculation across all three membership tiers.

### Changed & Fixed

- **Real-Time Pro UI State Synchronization**: Header action button in Settings dynamically reflects Pro status with purple neon glow and "ACTIVE" indicator, automatically hides redundant upgrade tabs, displays verified badges in About, and offers a one-tap Log Out control on active devices.
- **Seamless 60 FPS Modal Scrolling**: Decoupled modal sticky header from the scrollable viewport container, eliminating scroll stutter and rendering artifacts for a butter-smooth 60 FPS experience across high-refresh-rate mobile and desktop displays.

## [1.2.3] (2026-11-01)

### Added

- **Cross-Device Cloud Account Sync (Email + PIN/Password)**: Added two-way cloud synchronization (`georide_cloud_auth` and `georide_cloud_sync`) linking a player's Pilot profile to their email and 4+ character PIN/password, automatically merging career XP, personal records, unlocked vehicles, achievements, daily/weekly challenge progress, streak counters, Pro status, and all 26 simulator settings across PC and mobile devices (`js/progress.js`, `js/profile-ui.js`, `js/leaderboard.js`).
- **Unique Pilot Callsigns (`Pilot-XXXX` & Database Enforcement)**: Every new player receives a unique deterministic `Pilot-XXXX` callsign upon initialization, backed by a case-insensitive unique database index (`idx_georide_players_unique_name_ci`) and atomic RPC validation (`georide_claim_username`) that prevents duplicate usernames and alerts the player when a callsign is already taken.
- **Founder Lifetime Pro Plan & Instant Fungies Webhook Activation**: Added the `$49.99` Founder Lifetime one-time Pro tier alongside Monthly (`$4.99/mo`) and Annual (`$2.99/mo` billed `$35.88/yr`) across `index.html`, `play.html`, and `public.georide_plans`, with automated Fungies webhook provisioning (`supabase-fungies-webhook`) and real-time database verification (`check_georide_pro_status`).
- **Pilot Hub Default Settings View & Inline Cloud Feedback**: Configured Settings to open directly into the Pilot Hub (`data-sx-tab="career"`), added live inline status messages (`#pf-cloud-msg`) inside the Cloud Sync card, and elevated `.toast-container` above all modal layers (`z-index: 65000`).

### Changed

- **Centralized Supabase Architecture & Security Hardening**: Consolidated the database into 5 RLS-protected tables (`georide_accounts`, `georide_subscriptions`, `georide_plans`, `georide_players`, `georide_scores`) with `SECURITY DEFINER` RPC functions, brute-force PIN lockout protection, server-side Pro status verification on startup and checkout redirects (`app.js`), and hardened `Content-Security-Policy` directives in `netlify.toml`.

## [1.2.2] (2026-11-01)

### Added

- **Pilot Hub in Settings (Profile & Stats, Challenges, Leaderboard, Achievements)**: Integrated the complete Pilot Hub progression center directly inside Settings with 4 dedicated sub-tabs (`Profile & Stats`, `Challenges`, `Leaderboard`, `Achievements`), persistent Pilot callsign and country selector, live XP bar, and PNG Pilot Card export (`js/profile-ui.js`, `js/progress.js`, `js/share-card.js`).
- **Level Progression Roadmap & Feature Unlocks**: Added a 6-milestone Pilot Roadmap (`Level 5: Web Radio Stations`, `Level 10: Live City Speed Radar`, `Level 25: 3D Satellite Terrain Elevation`, `Level 50: Grand Master`, `Level 75: Supreme Pilot`, `Level 100: GEO Immortal`) with scaled 500 XP-per-level progression and instant Level 1 unlock for all roadmap features with GEO Ride Pro.
- **Daily & Weekly Challenges + Streak Freeze**: Added deterministic daily and weekly driving challenges (drift banking, speed traps, distance cruising, clean runs, and multi-spot exploration) with daily streak multipliers and automatic Pro Streak Freeze protection.
- **Global & Weekly Supabase Leaderboards**: Added live ranked leaderboards across `Best Drift`, `Top Speed`, and `Distance` (Weekly & All-Time) with rival delta tracking, country filtering, and realistic Top Speed caps (`250 km/h` for standard road vehicles and `1,000 km/h` for Pro God Mode).
- **30+ Tiered Pilot Achievements**: Added multi-category achievements (`Driving`, `Drift`, `Speed`, `World`, `Social`, and `Pro VIP`) with instant toast notifications and claimable Pro reward banking.
- **Interactive Live Floating Tutorial Bubbles**: Replaced the static full-screen tutorial popup with 5 non-blocking floating HUD bubbles (`Welcome to GEO Ride`, `W` Throttle, `A & D` Steering, `SPACE` Handbrake Drift, and `C / R` Camera & Reset) that track real-time keyboard and touch inputs while driving live on the map.

### Changed

- **Unified Pro Visual Identity & Settings Sync**: Standardized all Pilot Hub Pro cards, badges, and CTAs to the signature neon purple theme without hover layout shifts, removed redundant telemetry cards from the About tab, and synchronized Web Radio and 3D Terrain settings toggles with Roadmap unlock levels.
- **Input-Safe Keyboard Shortcuts**: Prevented global simulator hotkeys (`L`, `R`, `C`, `P`, `M`, `Space`) from firing while typing inside the location search bar or any text input.

## [1.2.1] (2026-10-31)

### Added

- **Official Simulator Manual in Settings > About**: Added server-rendered `<h1 id="about-game-h1">`, technical and feature specifications table (`.sx-spec-table`), controls and Newtonian physics definitions (`<dl class="sx-defs-list">`), categorized 17 global destinations overview, 12 real search-intent FAQs, and version history directly inside `section[data-sx-pane="about"]`.
- **Smart Single-Toast Notification Engine**: Redesigned `#toast-container` and `.toast-msg` with variant-colored SVG icon badges (`pro`, `camera`, `radar`, `drift`, `check`, `alert`), in-place pulse updates for rapid camera/radar events, and optically centered `Outfit` typography.
- **Cinematic Loading & Discovery Overlays**: Upgraded `#loading-overlay` with a custom vector sports car illustration, animated wheel rims and headlights, glassmorphic telemetry progress card, and curated Pro Tips, plus proportional responsive scaling for `#location-discovery` and `#drift-hud`.
- **Refined Secondary Popups & HUD Triggers**: Redesigned `#pro-modal-backdrop` (Monthly/Annual plans and instant email activation), `#donation-popup` (milestone scheduling), `#cookie-consent-banner` (compact 2-line Privacy Preferences), `#portrait-orientation-hint` (dismissible mobile pill), `#hidden-ui-edge-trigger` (top edge hover/touch reveal), and Multiplayer Nametags / 2D Vehicle Markers.
- **2027 Technical SEO, AEO, GEO & AI Search Architecture**: Unified Schema.org JSON-LD `@graph` (`Organization`, `Person`, `WebSite`, `VideoGame` + `WebApplication`, `HowTo`, `FAQPage` synced 1:1 with About tab, `WebPage` + `SpeakableSpecification` + `BreadcrumbList`), `1200x630` Open Graph preview (`og.jpg`), `llms.txt` / `llms-full.txt`, `manifest.webmanifest`, IndexNow key & ping script (`npm run indexnow`), AI referral tracking (`ai_referral_visit`), and server-side AI bot visit logging.
- **Modernized Favicon Suite & Asset Synchronization**: Re-engineered multi-resolution `favicon.ico` (16, 24, 32, 48, 64px), crisp high-contrast PNG favicons, apple touch icons, and complete WebP landing page picture assets with backward-compatible fallbacks.

### Changed

- **Bundle Code-Splitting & Core Web Vitals**: Configured `manualChunks` in `vite.config.js` (`mp-engine` and `services-engine`), preloaded all 4 local WOFF2 fonts, deferred analytics initialization, and eliminated redundant dynamic imports, reducing the main `play.js` entry bundle to `23.93 kB` and cutting Desktop FCP from `3148 ms` to `288 ms`.
- **Clean Semantic DOM**: Removed legacy `1x1px` off-screen `<article>` and duplicate hidden `<h1>` tags in favor of visible, accessible DOM content inside `Settings > About` and an expanded `<noscript>` fallback.

## [1.2.0] (2026-10-15)

### Added

- **Deep Settings Center**: Multi-tab glassmorphic Settings modal (`General`, `Driving`, `Places`, `Controls`, `Map & 3D`, `Multiplayer`, `About`, `Changelog`) with instant keyword search across all options and background physics sleep for 60 FPS scrolling.
- **17 Curated Global Destinations**: Instant category filtering (`All`, `Circuits`, `Passes`, `Cities`) and one-click teleportation to Monaco, Nürburgring, Silverstone, Spa-Francorchamps, Laguna Seca, Stelvio Pass, Transfăgărășan, Tail of the Dragon, Mulholland Drive, Lombard Street, Tokyo, Paris, London, Dubai, Miami, Berlin, and Belgrade Waterfront.
- **3-Tier Graphics Quality Scaling**: Live GPU scaling profiles (`Ultra` 2K/4K native, `Balanced` 1080p, `Eco` battery saver) adjusting WebGL pixel ratio, tire smoke particle budgets, and 3D building opacity.
- **Segmented Camera Perspectives & Hidden UI Mode**: Instant switching between `Chase`, `Hood`, and `Wide` cameras plus full-screen `Hidden UI` mode.

## [1.0.2](https://github.com/milan-petkovski/GEO-Ride/compare/v1.0.1...v1.0.2) (2026-09-16)

### Bug Fixes

- **security:** resolve js-yaml vulnerability ([7678ca2](https://github.com/milan-petkovski/GEO-Ride/commit/7678ca2016f6d434ba8a3b00c843f98588e282dd))

## [1.0.1](https://github.com/milan-petkovski/GEO-Ride/compare/v1.0.0...v1.0.1) (2026-09-16)

### Bug Fixes

- **ci:** update actions to v4 ([a2093b5](https://github.com/milan-petkovski/GEO-Ride/commit/a2093b5e4678de7b73fbf98fbf5dc60e11845010))

## 1.0.0 (2026-09-05)

### Bug Fixes

- Add esbuild dependency and simplify build config ([0077eea](https://github.com/milan-petkovski/GEO-Ride/commit/0077eeadf46fe9d83730bf5593638ba1c16e28ad))
- Change manualChunks to function to resolve Netlify build error ([757b4f0](https://github.com/milan-petkovski/GEO-Ride/commit/757b4f000afddeca9026f255dfe33fcf769e0478))
- Correct Vite environment variable usage and Netlify publish directory ([bd1d3f4](https://github.com/milan-petkovski/GEO-Ride/commit/bd1d3f409ec0ce737f9e60b28818560fb5b84fe0))
- Ignore R key when Ctrl or Meta is held to allow browser refresh ([3756b8d](https://github.com/milan-petkovski/GEO-Ride/commit/3756b8dbb32dae7f601a6ba399d6af56cca372b3))
- Map MAPBOX_TOKEN to VITE_MAPBOX_TOKEN at build time ([779edee](https://github.com/milan-petkovski/GEO-Ride/commit/779edee6b4223c4905bb17ae0928e99060117609))
- Switch from terser to esbuild for minification ([8ed822c](https://github.com/milan-petkovski/GEO-Ride/commit/8ed822c8f90a4fe41eb71b10bd2b49e55953d858))
- Update esbuild to compatible version (^0.28.0) for Vite 8 ([f0025a5](https://github.com/milan-petkovski/GEO-Ride/commit/f0025a5b73b44103ec26086d5c9553d077363b45))

## [1.1.0] - 2026-09-03

### Added

- **GDPR & Google Consent Mode v2**: Default `analytics_storage: 'denied'` in `gtag-init.js`, coupled with a lightweight, non-intrusive glassmorphic cookie consent banner (`js/cookie-consent.js`) providing explicit Accept/Decline actions and dynamic consent propagation.
- **Subresource Integrity (SRI)**: SHA-384 cryptographic integrity hashes and `crossorigin="anonymous"` attributes for all external CDN dependencies (Mapbox GL JS, Mapbox CSS, Three.js, and Paho MQTT).
- **Google Image Sitemap**: Enhanced `public/sitemap.xml` with the `xmlns:image` schema extension, indexing all map styles and screenshot assets with descriptive titles and captions.
- **Complete PWA Icon Suite**: Generated high-resolution icons including `apple-touch-icon.png` (180x180), `favicon-192.png` (192x192), `favicon-512.png` (512x512), `favicon-32.png`, and a multi-resolution `favicon.ico`.
- **Orientation UX Notice**: Non-intrusive, dismissible portrait guidance banner on mobile in `play.html` with custom SVG iconography prompting landscape orientation without forced viewport locks.
- **Mapbox Token Security Guidance**: Detailed domain URL restriction instructions added to `.env.example` to protect public access tokens.

### Changed

- **Technical SEO Head Structure**: Placed `<meta charset="UTF-8" />` as the first tag in `<head>` (within the initial 1024 bytes) across all pages.
- **Search Metadata Optimization**: Calibrated title tag length (47 characters) and meta description lengths (138 characters) to strictly adhere to Google search snippet limits without truncation.
- **AEO & Schema.org Structured Data**: Unified duplicate JSON-LD blocks on `play.html` into a single authoritative `WebApplication` entity; aligned FAQPage schema text 1:1 verbatim with visible DOM accordion text; updated testimonial dates to 2026.
- **Mobile Input Usability**: Enforced `font-size: 16px` on all mobile input elements (`#location-search`, `#mobile-location-search`, `#join-peer-id`, `#mobile-join-peer-id`, `#pro-key-input`) to eliminate unwanted iOS Safari auto-zooming.
- **PWA Manifest Orientation**: Updated `orientation` from hardlocked `"landscape"` to `"any"` in `public/manifest.json`.
- **Cache-Control Headers**: Configured optimal long-term immutable caching (`public, max-age=31536000, immutable`) for images, fonts, and assets in `netlify.toml`, with `must-revalidate` on HTML and service worker.
- **Showcase Image Optimization**: Resized map preview images (`2d-streets`, `3d-buildings`, `hybrid`, `satellite`) from 1919x1079 down to high-DPI 800x450 in both optimized JPEG and WebP formats, reducing image payload by over 80%.

### Removed

- **Legacy Keywords Meta Tag**: Removed deprecated `<meta name="keywords">` from `index.html` and `play.html`.
- **Conflicting Geographic Coordinates**: Removed local Belgrade GPS coordinates (`geo.position`, `ICBM`) and improper `"Global"` region tags from global driving simulator metadata.
- **Unverified AggregateRating Schema**: Removed unearned `aggregateRating` (4.9 / 1250 reviews) and hidden `FAQPage` schema from `play.html` to eliminate risk of Google search manual actions.
- **Unsafe CSP Directive**: Removed `'unsafe-eval'` from the Content-Security-Policy `script-src` directive in `netlify.toml`.
- **Dead Asset Files**: Cleaned up unreferenced legacy images `2D Building.jpg` and `3D Building.jpg` from `public/images/`.
- **Unused Variables**: Cleaned up unused `heroSection` reference in `js/landing.js`, achieving 0 ESLint warnings.

---

## [1.0.0] - 2026-08-06

### Added

- Complete JSDoc annotations and file header documentation across all JS modules.
- Explicit EventTarget state subscription pattern in `state.js`.
- Expanded unit test coverage for `state.js`, `utils.js`, `discovery.js`, `config.js`, and `multiplayer.js`.
- E2E automation test suite powered by Playwright (`tests/e2e/driving.spec.js`).
- Client-side message rate limiter & throttling mechanism for multiplayer MQTT synchronization.
- Resource disposal pipeline in `three-manager.js` for Three.js geometry, material, and texture garbage collection.
- Web Worker dedicated physics offloading module (`js/physics.worker.js`).
- Structured JSON-LD metadata, Open Graph tags, Twitter Cards, and WCAG AA accessibility improvements in `index.html`.
- Prettier formatting configuration, strict ESLint rules, and pre-commit hook integration.
- Automated release workflow and bundle size check in GitHub Actions CI.
