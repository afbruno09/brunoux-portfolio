# Home Scroll Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `src/pages/index.astro` as the approved Apple-style scroll home: one living orb, a pinned hero, a horizontal work gallery, an AI banner, Research, About, Timeline and a dark closing section.

**Architecture:** The home is split into section components under `src/home/`, with home-only styles in `src/home/home.css` (every selector is scoped under `body.home`) and all motion in one module, `src/scripts/home-motion.ts`, built on GSAP + ScrollTrigger. Content comes from the existing `src/data/*.ts` files plus a new `src/data/research.ts`. The approved prototype is the visual and motion source of truth: port its CSS and timings rather than reinventing them.

**Tech Stack:** Astro 5 (server output, Vercel adapter), TypeScript, GSAP 3.13 (`gsap`, `gsap/ScrollTrigger`), Playwright (`@playwright/test`) for checks in a real browser.

**Spec:** `docs/superpowers/specs/2026-12-07-home-scroll-redesign-design.md`
**Prototype (source of truth for CSS, markup and timings):** `docs/superpowers/specs/2026-12-07-home-prototype-v19.html`. Line ranges are cited per task as `proto:L1-L2`.

## Global Constraints

- Only the home page changes. `/about`, `/work/*`, `/chat`, `/resume`, `/contact` and `src/styles/global.css` must not change visually. Home CSS is imported only by `index.astro`, and every rule is prefixed `body.home`.
- Exactly one orb element (`.orb`) exists on the page. No second orb anywhere.
- No smooth-scroll library and no scroll hijacking. Scrolling stays native.
- Content is unchanged from the data files except the copy the spec adds: hero subtitle "Product Designer & Researcher"; headings "Selected work.", "Design, studied.", "Where I've been.", "Let's work together."; the Research intro "Alongside product work, I research the semiotics of interface design at PUC-SP, from a Peircean perspective."; the AI banner text "Prefer to ask / instead of scroll?" and "Try the AI version of this portfolio and ask about my work.". No invented metrics.
- `prefers-reduced-motion: reduce` → no pins, no scrubbing, no cursor effects, no typing loop, all content visible statically.
- Touch or coarse pointer → no cursor pill and no orb cursor lean. Below 820px → the gallery is a native swipe row with scroll-snap and no pin.
- Each animation owns its own orb layer: the hero animates only `#orb` (scale 3.2, opacity .35, blur 18px); the transition and ending animate only `#orbGrow` (to 14, then from 14 to 0.8) and `#orbLight`. Never let two timelines tween the same property on the same element.
- GSAP `filter` tweens always use an explicit start (`fromTo` with `brightness(1)`). Mask start offsets are set in JS (`gsap.set(..., {yPercent:130})`), never in CSS transforms.
- Gradient text (`.grad`) has `padding-bottom:.18em`; `.mask > .grad` has `margin-bottom:-.18em`; `.mask` has `padding:.06em 0 .28em; margin-bottom:-.22em`.
- Off-white page colour `#f7f7f2`. Orb and gradient palette: `#7c6cff #2f5bff #7dd3fc #c4b5fd #f9a8d4`.

## Review Focus

1. **Fast scroll or a jump** (anchor link, scrollbar drag, End key) to any section: no overlapping hero lines, the page is fully light at Work, and the orb is back at Contact. Pinned by `fast-jump keeps states consistent` (Task 2) and `gallery state after jump` (Task 3).
2. **Window resize or rotation mid-page:** pin lengths and the gallery distance recalculate (`invalidateOnRefresh`) and nothing is left half-pinned. Pinned by `resize recalculates gallery` (Task 3).
3. **Late-loading cover images and the expand toggles** ("+5 more", "See more") change the page height, so `ScrollTrigger.refresh()` must run after `load` and after each toggle. Pinned by `toggles refresh triggers` (Task 6).
4. **Reduced motion and phones:** everything is reachable and readable with no pins. Pinned by `reduced motion shows everything statically` and `mobile gallery swipes` (Task 7).
5. **Header buttons and modals** (Resume, Contact, mobile menu, Escape to close) keep working over the new nav and the fixed orb layer (pointer-events). Pinned by `modals open and close` (Task 7).

---

### Task 1: Tooling, page shell and scoped styles

**Files:**
- Modify: `package.json` (add `gsap@^3.13.0` to dependencies; add `@playwright/test` to devDependencies; add the script `"test:e2e": "playwright test"`)
- Create: `playwright.config.ts`
- Create: `tests/e2e/home.spec.ts`
- Modify: `src/layouts/BaseLayout.astro` (add an optional `bodyClass?: string` prop that is put on `<body class={bodyClass}>`)
- Create: `src/home/home.css` (scaffold that sets `body.home{background:#000;color:#f5f5f7}`)
- Create: `src/scripts/home-motion.ts` (exports `initHomeMotion(): void`, which only registers ScrollTrigger at this stage)
- Modify: `src/pages/index.astro` (pass `bodyClass="home"`, import `../home/home.css`, and call `initHomeMotion()` in a `<script>`)

**Interfaces:**
- Produces: `BaseLayout` prop `bodyClass`; `initHomeMotion()`, which later tasks extend by calling their own `init*()` functions from it; and the Playwright `baseURL` `http://localhost:4321`.

- [ ] **Step 1:** `npm i gsap@^3.13.0 && npm i -D @playwright/test && npx playwright install chromium`
- [ ] **Step 2:** Write `playwright.config.ts`: `webServer: { command: "npm run dev", url: "http://localhost:4321", reuseExistingServer: true }`. Three projects: `desktop` (viewport 1440×900), `mobile` (devices["iPhone 13"]), and `reduced` (1440×900, `reducedMotion: "reduce"`).
- [ ] **Step 3: Write the failing tests** in `tests/e2e/home.spec.ts`:
  - `home has the home body class`: `await expect(page.locator("body")).toHaveClass(/home/)`
  - `other pages are untouched`: on `/about`, `body` does not have the class `home`, and `page.locator(".orb")` has count 0.
- [ ] **Step 4:** `npm run test:e2e -- -g "body class|untouched" --project=desktop`. Expected: the first test FAILS.
- [ ] **Step 5:** Implement the files listed above.
- [ ] **Step 6:** Run the same command. Expected: PASS. Also run `npm run build`. Expected: it exits 0.
- [ ] **Step 7:** Commit with `chore(home): add gsap, playwright and scoped home shell`.

### Task 2: Orb, hero and the light transitions

**Files:**
- Create: `src/home/Orb.astro`. Markup is `proto:247` (`.orb-wrap > #orbFollow > #orbGrow > #orb.orb-scale > .orb > .orb-body > .swirl.s1, .swirl.s2, .blob.b1-3, .core, .grain` plus `#orbLight`). CSS is `proto:32-87`.
- Modify: `src/home/HeroSection.astro`. Markup is `proto:252-265`, with the subtitle "Product Designer & Researcher". CSS is `proto:88-100` and `proto:10-16`.
- Modify: `src/scripts/home-motion.ts`. Add `initHero(): void` (`proto:406-417`) and `initOrbTransitions(): void` (`proto:418-431` for the turn and `proto:504-508` for the return).
- Modify: `src/pages/index.astro`. Render `<Orb/>` once, directly inside `<body>` before `<main>`, then `<HeroSection/>`.
- Test: `tests/e2e/home.spec.ts`

**Interfaces:**
- Produces: element ids `#orb`, `#orbGrow`, `#orbLight`, `#orbFollow`, `#stage`; the `.line > span` and `.mask > span` conventions; and `initHero()` and `initOrbTransitions(workSelector = "#work", contactSelector = "#contact")`. The transitions read the Work and Contact sections by id, which Tasks 3 and 7 create.

- [ ] **Step 1: Write the failing tests:**
  - `exactly one orb`: `expect(await page.locator(".orb").count()).toBe(1)`
  - `hero lines never overlap`: for each scrollY in `[300, 600, 900, 1200, 1500]` (desktop), wait 1200 ms, then count the `.line` elements whose inner span intersects its mask's box by more than 5px. Expected count is ≤ 1.
  - `page is light at work`: scroll to `#work.offsetTop - 0.1*innerHeight`, wait 1500 ms. `#orbLight` opacity is `"1"`, and the solid part of its radial gradient (35% of its rendered radius) reaches all four viewport corners.
  - `fast-jump keeps states consistent`: `scrollTo(0, contact.offsetTop)` in a single jump, wait 1500 ms → `#orbLight` opacity is `"0"` and `#orbGrow` scale is about 0.8. Then `scrollTo(0, 0)` → `#orbGrow` scale is 1 and `#orb` scale is 1.
- [ ] **Step 2:** Run the tests. Expected: FAIL (no `.orb`).
- [ ] **Step 3:** Implement the files listed above. Until Tasks 3 and 7 add the real sections, put two placeholders after the hero so the triggers resolve: `<section id="work">` and `<section id="contact" style="min-height:100vh">`.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit with `feat(home): living orb, pinned hero and soft light transitions`.

### Task 3: Horizontal work gallery and the cursor pill

**Files:**
- Modify: `src/home/ProjectsSection.astro`. Markup is `proto:268-298`, built from `projects.filter(p => p.featured)` (4 cards, numbered `01`–`04`, using `p.image`, `p.category`, `p.title`, `p.summary`, and the link `/work/${p.slug}`). The final `.hmore` card shows `+{rest.length}` and the titles of the non-featured projects joined with " · ". It's followed by the existing `#more-projects` panel, rendered as a simple grid of the 5 other projects and hidden until toggled.
- Modify: `src/home/home.css`. Add the work CSS (`proto:101-153`).
- Modify: `src/scripts/home-motion.ts`. Add `initGallery(): void` (`proto:432-461`) and `initCursor(): void` (`proto:515-end`, the pill part).
- Test: `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: the `#work` id and the turn trigger from Task 2. The heading colour scrub targets `#work` and `.work .sub`.
- Produces: `#hpin`, `#htrack`, `.hcard`, `#hNow`, `#hFill`, `#pill`, `#more-projects`, `#projects-toggle` (on the `.hmore` card), and `initGallery()` and `initCursor()`.

- [ ] **Step 1: Write the failing tests** (desktop):
  - `gallery pins and counts`: get the `#hpin` pin trigger via `ScrollTrigger.getAll()`. Scroll to `start + 0.35*(end-start)`, wait 1500 ms. `#hNow` text is `"02"`, and the `.hcard` closest to the viewport centre has a computed scale between 0.97 and 1.
  - `gallery state after jump`: jump straight to `#research`, then back to the gallery start → `#hNow` is `"01"`.
  - `resize recalculates gallery`: resize to 1280×800 and wait. The pin trigger's `end - start` equals `htrack.scrollWidth - innerWidth` within ±2px.
  - `cards link to cases`: the first `.hcard` href ends with `/work/world-bank`.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement. Derive the counter's maximum from `cards.length - 1` (the `.hmore` card isn't counted), never a hard-coded 4. In the `.hcard` swing, use `fromTo(card, {scale:.82, rotateY:-16, filter:'brightness(.72) saturate(.8)'}, {scale:1, rotateY:0, filter:'brightness(1) saturate(1)'})`, then `.to(card, {scale:.82, rotateY:16, filter:'brightness(.72) saturate(.8)'})` with `containerAnimation`. Cover parallax: `xPercent` from -7 to 7. Clicking `.hmore` opens `#more-projects` (reuse the existing toggle logic from `index.astro`), scrolls it into view, then calls `ScrollTrigger.refresh()`.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit with `feat(home): pinned horizontal work gallery with 3D swing and cursor pill`.

### Task 4: AI assistant banner

**Files:**
- Create: `src/home/AskBanner.astro`. Markup is `proto:301-315`, with the link `href="/chat"`.
- Modify: `src/home/home.css`. Add `proto:154-187`.
- Modify: `src/scripts/home-motion.ts`. Add `initAsk(questions: string[]): void` (`proto:476-494`), plus the scale-in from `proto:462-463`. Write the typed text with `textContent` plus a separate caret element, never `innerHTML`.
- Create: `src/data/chatSuggestions.ts` (`export const chatSuggestions: { en: string; pt: string; label: string }[]`). Move the 4 suggestion strings out of `src/pages/chat.astro` (no visual change there) and read them from this file in both `chat.astro` and `AskBanner.astro`, so the two can't drift apart. The banner passes the `en` strings to `initAsk` through a `data-questions` JSON attribute.

**Interfaces:**
- Produces: `chatSuggestions`, `#askQ`, `.ask-card`, and `initAsk(questions)`.

- [ ] **Step 1: Write the failing tests:**
  - `ask banner links to chat`: `.ask-card` has `href="/chat"`.
  - `ask banner types real suggestions`: scroll it into view, wait 3000 ms. The `#askQ` text is a non-empty prefix of one of the `chatSuggestions` `en` strings.
  - `chat page suggestions unchanged`: on `/chat`, the 4 `[data-chat-suggestion-en]` values equal `"Which project best shows UX strategy?"`, `"Does Bruno have experience with complex products?"`, `"Why hire Bruno?"` and `"Show me a case with impact"`.
- [ ] **Step 2:** Run the tests. Expected: the first two FAIL.
- [ ] **Step 3:** Implement the files listed above.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit with `feat(home): living AI banner with real chat suggestions`.

### Task 5: Research section

**Files:**
- Create: `src/data/research.ts`, exporting `ResearchItem = { kind: "masters" | "article" | "talk"; label: string; title: string; meta: string; href?: string; cta?: string }` and `research: ResearchItem[]`. Values are exactly as in the spec, §3b:
  - masters: label `"Master's research · In progress"`, title `"A semiótica do design de interfaces persuasivas: uma perspectiva peirceana"`, meta `"PUC-SP · Tecnologias da Inteligência e Design Digital · Advisor: Winfried Nöth · CNPq master's scholarship"`
  - article: label `"Article · 2026"`, title `"Who Measures Distance Education? A Comparative Analysis of International Educational Data Platforms"`, meta `"Mattar, J.; Fernandes, B. A.; et al. · Revista OWL, v. 4, n. 7, pp. 1–32"`, href `"https://doi.org/10.5281/zenodo.21114139"`, cta `"Read article ↗"`
  - talk: label `"Conference talk · 2026"`, title `"Human-likeness e antropomorfização em interfaces de inteligência artificial: uma perspectiva semiótica peirceana"`, meta `"7º Congresso de Inteligência Artificial da PUC-SP · Selected for live presentation, online"`, href `"https://www.youtube.com/live/mTJJ1JZS2wg?t=22111"`, cta `"Watch the talk ↗"`
- Create: `src/home/ResearchSection.astro`. Markup is `proto:318-347`, with `id="research"`. The `masters` item renders as `.r-feature`; the others render as `a.r-row` with `target="_blank" rel="noreferrer"`.
- Modify: `src/home/home.css`. Add `proto:210-227`.
- Modify: `src/data/navigation.ts`. Add `{ label: "Research", href: "/#research" }` between Work and About. This also adds Research to the nav on other pages, which is the intended behaviour: it links back to the home.
- Modify: `src/scripts/home-motion.ts`. Add `initResearch(): void` (`proto:495-503`).

**Interfaces:**
- Produces: the `research` data, the `#research` id, and `initResearch()`.

- [ ] **Step 1: Write the failing tests:**
  - `research links`: in `#research`, the `a.r-row` hrefs are `["https://doi.org/10.5281/zenodo.21114139", "https://www.youtube.com/live/mTJJ1JZS2wg?t=22111"]`.
  - `research shows the dissertation`: `.r-feature` contains the text "Winfried Nöth" and "CNPq".
  - `nav has research`: the nav link texts include "Research" between "Work" and "About".
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement the files listed above.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit with `feat(home): research section with article, talk and master's research`.

### Task 6: About and Timeline

**Files:**
- Modify: `src/home/AboutPreviewSection.astro`. Markup is `proto:350-356`. The statement is the current About sentence from `index.astro`, split into `.w` word spans at build time, and "Read more" links to `/about`.
- Modify: `src/home/TimelineSection.astro`. Markup is `proto:359-371`. Rows come from `timelineItems.filter(i => i.visibleOnHome)`, and the rest go into the existing `#timeline-extra` panel with the "See more" toggle.
- Modify: `src/home/home.css`. Add `proto:188-209`.
- Modify: `src/scripts/home-motion.ts`. Add `initAbout(): void` (`proto:464-466`) and `initTimeline(): void` (`proto:468-475`). Add a single `refreshOnToggle(button: HTMLElement): void` that runs `ScrollTrigger.refresh()` after the panel's transition ends. Use it for `#timeline-toggle` and `#projects-toggle`, and also call `ScrollTrigger.refresh()` on `window` `load`.

**Interfaces:**
- Consumes: `#projects-toggle` from Task 3.
- Produces: `refreshOnToggle()`, `initAbout()`, `initTimeline()`.

- [ ] **Step 1: Write the failing tests:**
  - `about words fill`: scroll `#statement` from below to `bottom 45%`, wait 1500 ms → every `.about .w` has opacity `"1"`.
  - `timeline rows light up`: scroll past the last row → every `.row` has the class `on`.
  - `toggles refresh triggers`: record the `start` of the `#contact` return trigger, click "See more", wait 1000 ms → the `start` has increased by about the panel's height (±4px).
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement the files listed above.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit with `feat(home): about word-fill and self-drawing timeline`.

### Task 7: Contact bookend, glass nav, header, modals, reduced motion and mobile

**Files:**
- Modify: `src/home/ContactCTASection.astro`. Markup is `proto:374-380`, with `id="contact"`. The buttons keep `data-open-contact` and `data-open-resume`. Replace Task 2's placeholder.
- Modify: `src/pages/index.astro`:
  - Keep the existing header (desktop and mobile menus), modals and footer, styled per `proto:23-31` (glass nav and `#progress`).
  - **Remove the header hide-on-scroll logic on the home only**, because the glass nav and its progress line must stay visible.
  - Remove the old hero, project grid and AI CTA markup now replaced by the components.
- Modify: `src/home/home.css`. Add `proto:228-240`, and the mobile block `proto:241-243`.
- Modify: `src/scripts/home-motion.ts`. Add `initNav(): void` (`proto:509-514`) and `initOrbCursor(): void` (the orb lean and the button brighten, `proto:515-end`). Wrap everything in `gsap.matchMedia()`: the `(prefers-reduced-motion: no-preference)` branch runs all the `init*` functions, while the reduce branch only sets the static end states (lines visible, words opacity 1, rows `on`, `#orbLight` hidden, body background `#f7f7f2`, the hero shown as a static statement).

**Interfaces:**
- Consumes: every `init*()` from Tasks 2–6.
- Produces: the final `initHomeMotion()`, which calls them all.

- [ ] **Step 1: Write the failing tests:**
  - `modals open and close` (desktop): clicking the "Contact me" button in `#contact` makes `#contact-modal` visible; pressing Escape hides it. Same for the Resume button in the header.
  - `glass nav`: at the Work section, `nav` has the class `glass`; at the top it doesn't.
  - `reduced motion shows everything statically` (reduced project): `.pin-spacer` count is 0; all 5 `.line` elements are visible; `.about .w` opacity is `"1"`.
  - `mobile gallery swipes` (mobile project): `#htrack` computed `overflow-x` is `"auto"`; `.pin-spacer` count is 0; `#pill` is not displayed.
  - `together descender`: `.contact .grad` has a computed `padding-bottom` greater than 0.
- [ ] **Step 2:** Run all the tests on all 3 projects. Expected: the new tests FAIL.
- [ ] **Step 3:** Implement the files listed above.
- [ ] **Step 4:** Run the full suite with `npm run test:e2e`, then `npm run build`. Expected: all tests PASS on desktop, mobile and reduced, and the build exits 0.
- [ ] **Step 5:** Run a manual visual pass at 1440×900 and 390×844 against `docs/superpowers/specs/2026-12-07-home-prototype-v19.html`, checking the hero, the transition, the gallery, the banner, Research and the ending. Then run a Lighthouse performance check on `/`: the score should be ≥ 80 and CLS < 0.1.
- [ ] **Step 6:** Commit with `feat(home): closing orb bookend, glass nav, reduced-motion and mobile states`.
