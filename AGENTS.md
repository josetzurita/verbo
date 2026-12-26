# AGENTS

Verbo, a branding-agency portfolio. One theme for the whole page: field `#39170d`, type `#faf5ee`, Figtree Light. Scaffolded from the CDS client-site starter. Keep the production shell constraints.

Read this file first. It is meant to replace a full codebase read. Open a file only when the task touches it.

## Rules

- TypeScript strict mode. `noUncheckedIndexedAccess` is on.
- Server Components by default. `ProjectProviders` is the only client root boundary.
- Animate only transform and opacity.
- Exactly one Lenis instance, created only when `motion.smoothScroll` is true.
- Route transitions are `none` or `overlay`. Overlay visuals live in `app/route-overlay.tsx`.
- Semantic tokens only. No Inter, no Lucide, no `#000000` / `#ffffff`.
- Body copy (running paragraphs) uses `text-copy`. How dim it is lives in `--copy-mix` in `app/tokens.css`; change it there, never per component. Headings, links and small labels stay at full foreground.
- Visible copy uses hyphens, not em dashes.
- Production identity comes from `project.config.ts`. Do not invent missing values.
- `/styleguide` is a development specimen. Keep it out of public navigation. It is noindexed. Production returns 404 unless `ENABLE_STYLEGUIDE=true`.
- Customize the styleguide by editing `app/tokens.css`, `project.config.ts`, and `app/styleguide/_data/styleguide-data.ts`. Do not duplicate color hex values in specimen files.

## Working style

- The design is set in Figma ([VERBO-WEBSITE](https://www.figma.com/design/5v0NhMTyNLxEgmaWn1Y3Em/VERBO-WEBSITE)). Adjust and fix. Do not redesign or restyle unless asked.
- The owner designs on a 32" screen. Every layout or motion change must also work on a MacBook 14" (1512x982). Check both.
- Prefer free scroll. No gesture locks, no forced scroll jumps, no long pins. Soft settles are fine if any input cancels them.
- Content in `lib/` is placeholder. A database replaces it later, so keep components reading from those exports, not from hardcoded copy.

## Commands

Use npm; `package-lock.json` is the lockfile.

```bash
npm run dev        # http://localhost:4317 (EADDRINUSE = a dev server is already running)
npm run typecheck
npm run lint
npm run build
```

## Map

Stack: Next.js 15 App Router, React 19, Tailwind v4, GSAP + ScrollTrigger (+ CustomEase), Lenis, Motion (reduced-motion hook only).

`app/layout.tsx` mounts `Providers` -> `SkipLink`, `CoordinateCursor`, `HomeNav`, `MainContent`.

### Home (`app/page.tsx`), top to bottom

| Section | Component | Motion |
| --- | --- | --- |
| `#top` hero | `components/hero-intro.tsx` | Load timeline: word masks, wordmark letters, slogan chars |
| `#belief` | `components/belief-section.tsx` | `sticky top-0`, one screen, then a `40dvh` spacer so Work covers it. The word fade scrubs `top 90%` -> `bottom 95%`. It only scrubs while the section moves, so do not end it later than where the section sticks. |
| `#work` projects + services | `components/work-stage.tsx`, `components/services-handoff.tsx` | One ScrollTrigger pins `.work-track`. Cards: `STEP` (0.6 viewport) per card, progress follows scroll through `gsap.quickTo`, and the scroll settles on the nearest card after 140ms of quiet. Then `HANDOFF_VIEWPORTS` (4) of "Our expertise": veil, title words, pan, and service cards that stack at progress `0.28 + i * gap`. Below 768px or with reduced motion, `.work-reading` and `.services-handoff-reading` render instead. |
| `#about` + `#team` | `components/about-section.tsx` | Lines are measured into rows, then rise once. Cards rise once. Portrait scales on hover. |
| `#close` footer | `components/close-section.tsx` | A fixed footer is revealed by a `100dvh` spacer. Floating plates loop, slow down on hover, and blur the others. |

### Case study (`/work/[slug]`)

- `app/work/[slug]/page.tsx` -> `components/case-study-view.tsx`, wrapped in `components/case-motion.tsx` (reveals, parallax, scrubbed rows).
- `components/case-more.tsx` is a pinned horizontal "More work" strip.
- Data comes from Sanity (`lib/projects.ts`). `lib/case-study.ts` is the fallback while the dataset is empty. The content rules are in `docs/case-study-template.md`.
- `/work` is a filterable index (`app/work/page.tsx` -> `components/work-index.tsx`). Service and deliverable chips filter client-side and mirror `?service=&deliverable=`.

### Service pages (`/es/<slug>/`, Spanish only)

- `/es/branding-estrategico/`, `/es/branding-colombia/`, `/es/branding-bogota/`, `/es/identidad-visual/`, `/es/naming/`, `/es/branding-inmobiliario/`. Each one targets a single search. Route `app/(es)/es/[slug]/page.tsx` -> `components/pages/service-page.tsx`. Copy: `lib/service-pages.ts`.
- They have no English version. The slugs live in `SPANISH_ONLY_SLUGS` (`lib/i18n.ts`), which drives the ENG switch (goes to `/`), the language gate, the sitemap and the footer row (`serviceLinks`). Add a page there and TypeScript asks for its copy and label.
- Colombia and Bogotá must not share paragraphs or questions (Google treats near-copies as doorway pages). Do not add prices, timelines or results the team has not confirmed.
- `components/case-card.tsx` is the project card on `/work`.
- Every page has its own layout, so they never read as one template. `components/pages/service-page.tsx` picks it; `components/service-parts.tsx` holds what they share (type styles, WhatsApp button, questions, related links). Photos are `PhotoRef`s (`"autip:hero"`) resolved from Sanity there.
  - Estratégico, `service-strategy-view.tsx`: three circles that fill as the text scrolls, before/after lines from `shift.pairs` in Sanity, Verbo's eye following the services.
  - Colombia, `service-colombia-view.tsx`: floating project photos, situations with a sliding photo, stacked color panels, rings.
  - Bogotá, `service-bogota-view.tsx`: the team portraits (`about.team`) on paper, large projects, an amber panel, a thread of steps.
  - Diseño de marca, `service-identity-view.tsx`: Lukatto assembles piece by piece on a sticky wall.
  - Naming, `service-naming-view.tsx`: each name full screen in its brand color, one hundred dots that become one name.
  - Inmobiliario, `service-real-estate-view.tsx`: project photos that open to full width, a building that rises with the steps.
- The hero button (`ServiceCta`) is an `UnderlineLink` with the cursor trail. Aim it (`trailX`, `trailY`) at the open side of the page.
- Client brand colors are the `--brand-*` tokens in `app/tokens.css`. Use them only to show that client's work.
- A section the header passes over sets `data-nav-surface="paper"` or `"dark"`; the last one under the header wins (`home-nav.tsx`).

### Every service (`/services/<slug>/` and `/es/services/<slug>/`)

- One page per service, opened from the "Our expertise" cards on the home. Slugs are the Sanity service slugs, listed in `SERVICE_DETAIL_SLUGS` (`lib/service-details.ts`), which also holds the page copy in both languages. Name, description and deliverables come from Sanity. A service missing from that list keeps its card, without a link.
- `components/pages/service-detail-page.tsx` -> `components/service-detail-view.tsx`, one template. What changes per service: the copy and the photos. The hero (`components/service-hero-title.tsx`) sets the name across the screen, and the 404's image trail (`components/image-trail.ts`, shared) follows the cursor over it.
- Galleries mix projects that are not tagged with the service, so their titles must not claim the project used it.
- The brand book page shows captures (`public/services/manual/`) of the public Altos de Guayacanes manual and links to it (`MANUAL_HREF`). That site refuses to load in a frame.

### Shared pieces

| Concern | File |
| --- | --- |
| Copy, cases, services, about, close (placeholders) | `lib/home-content.ts` |
| Projects and services from Sanity | `lib/projects.ts`, `lib/services.ts` (services double as filter categories) |
| Logo and mark paths | `lib/brand-paths.ts` |
| Nav, menu dialog, paper surface flip, hide on scroll | `components/home-nav.tsx`, `components/nav-mark.tsx`. Menu copy is `menu` in `lib/home-content.ts`. Its section links target `#belief`, `#work`, `#services` (a marker the Work stage places at the first service card), `#about` and `#contact` (a marker before the footer). Arriving on `/#section` overrides the saved home scroll. |
| Crosshair cursor and image trail | `components/coordinate-cursor.tsx`, `components/cursor-trail.ts`, `components/underline-link.tsx` |
| WhatsApp links (message names the page, clicks counted in GA4 as `whatsapp_click`) | `components/whatsapp.tsx`, `lib/whatsapp.ts`; copy in `ui.whatsapp`. Always use `useWhatsappHref()`, never a raw link. |
| Lenis setup and GSAP sync | `components/smooth-scroll-provider.tsx`, `smooth-scroll-options.ts` (`lerp 0.25`), `smooth-scroll-sync.ts` |
| Scroll API (`scrollTo`, `duration`, `immediate`) | `components/use-smooth-scroll.ts` |
| Home scroll restore and "back to hero" reset | `components/home-scroll.ts`, used inside `work-stage.tsx` |
| Route overlay | `components/route-transition-provider.tsx`, `app/route-overlay.tsx` |
| GSAP registration | `components/gsap.ts` (always call `registerGsap()`) |
| Tokens | `app/tokens.css` |
| Global and section CSS | `app/globals.css` |

### Languages (EN / ES)

- English lives at `/`, Spanish at `/es/…` (same slugs, except the Spanish-only service pages). Two root layouts, `app/(en)` and `app/(es)`, give each page its own `<html lang>`. Page bodies are shared in `components/pages/*` and take a `locale`; route files are thin. `app/global-not-found.tsx` is the English 404; the Spanish one is `app/(es)/es/404`, which `scripts/prune-export.mjs` moves to `out/es/404.html`.
- Copy: `lib/home-content.ts` (English) and `lib/home-content-es.ts` (Spanish, with the `ui` strings), read through `getContent(locale)` in `lib/content.ts`. Client components use `useContent()`, `useLocale()` and `useLocalePath()` from `components/locale-provider.tsx`. Never hardcode visible text or an internal href in a component.
- Legal text: `lib/legal-content.ts` and `lib/legal-content-es.ts`, via `lib/legal.ts`.
- Sanity: project, service and deliverable documents have an `es` object (text only, images are shared; lists such as cards, captions and places match by position). `lib/projects.ts` and `lib/services.ts` overlay `es` onto the English record and fall back to English per field. Import: `npx sanity exec scripts/import-es.ts --with-user-token` in the Studio (`-- --dry` first). Source JSON: Studio `scripts/content/es/*.json` and `lib/es/services.json`.
- Detection is client side (`components/locale-gate.ts`, inline in `<head>`; the site is static). A saved choice (`localStorage["verbo-lang"]`, set by the ENG/ESP switch) wins. Otherwise a Spanish browser on an English URL moves to `/es/`; a Spanish URL is never bounced to English without a saved choice. Crawlers are skipped.
- `lib/seo.ts` takes a `locale` for canonicals, `hreflang` alternates, Open Graph locale and JSON-LD; the sitemap lists both languages.

### Short-screen rule

`app/globals.css` has a `@media (min-width: 768px) and (max-height: 1100px)` block. It scales the 32" composition down for laptops. Put laptop fixes there, so tall screens are untouched. `work-stage.tsx` reads the same query (`shortDesktop`) for the service-card stop.

## Patterns

- Every motion block uses `gsap.matchMedia()` with a `(prefers-reduced-motion: no-preference)` branch, plus a reduce branch that sets the end state.
- Use `useGSAP` with `{ scope: rootRef }`, and return `mm.revert()`.
- Pointer-only effects are gated on `(pointer: fine) and (hover: hover)`.
- Index access needs `?? fallback` (because of `noUncheckedIndexedAccess`).

## Sanity

- Studio: `../studio-verbo-brands` (deployed to verbo-brands.sanity.studio). Types: `project`, `service`, `deliverable`, `caseImage`.
- Projects reference services and deliverables, and those references drive the `/work` filter. Services feed the "Our expertise" cards and the menu.
- Document ids use dashes (`project-albora`). A dotted id is a private path, and the public site cannot read it.
- Case pages load images through `components/case-photo.tsx` (four widths, quality 85, Sanity `lqip` blur placeholder). After publishing new images, run `node scripts/warm-case-images.mjs` so the first visitor gets cached transforms. The homepage keeps `ResponsiveImage`.
- Import from Drive: `node scripts/fetch-drive.mjs` (downloads and optimizes to `../verbo-drive/`), then `npx sanity exec scripts/import-drive.ts --with-user-token` (add `-- --dry` to validate). Content lives in `scripts/content/*.json`.
