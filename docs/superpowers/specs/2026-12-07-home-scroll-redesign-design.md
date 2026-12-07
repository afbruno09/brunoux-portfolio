# Home page redesign: Apple-style scroll and motion

Date: 2026-12-07 · Status: draft, awaiting approval
Approved prototype: `.superpowers/brainstorm/456-1796657303/content/home-full-prototype-v19.html` (throwaway, the visual and motion reference)

## Intent

Bruno wants the portfolio to feel **more premium**. The inspiration is the way apple.com/macbook-neo uses animation and scroll effects. This round covers **only the home page** (`/`). Later, there may be a separate page about Bruno and another about his work.

The home is built around Bruno himself as the "product" (direction B), not around a project showcase. A single glowing orb carries the whole page: it opens the hero, grows into the light background for the work, and shrinks back for the closing call to action.

## Goals

- First impression: a dark, cinematic hero that reads as premium within seconds.
- Motion that follows the scroll and feels deliberate: pinned text, masked reveals, stacking cards.
- The work stays on screen through the dark-to-light change, so the page is never blank.
- Same content as today, from the same data files.

## Non-goals

- No change to case pages, About, Resume, Contact, `/chat`, or their styles.
- No new copy or facts beyond the three added headings listed below. No invented metrics.
- No smooth-scroll library and no hijacking of native scrolling.

## Anti-goals (a failure even if it works)

- Text overlapping, or the page going blank during transitions (both happened in prototypes and were fixed).
- Cards going black or dimming before the next card actually covers them.
- A second orb anywhere. There is exactly one.
- Janky or heavy scrolling on a mid-range laptop or a phone.

## Constraints

- Astro 5, deployed on Vercel. Content comes from `src/data/projects.ts` and `src/data/timeline.ts`. Nav links come from `src/data/navigation.ts`.
- `src/styles/global.css` is shared by every page. All new home styles must be scoped to the home page so other pages don't change.
- The existing Resume and Contact modals, the mobile menu, and the "View all projects" and "See more" toggles keep working.
- With reduced motion turned on, visitors get the same content with no pinning, scrubbing or cursor effects.
- Touch devices get no cursor effects, and the stacking cards become a normal list below 820px wide.

## Approaches considered

1. **GSAP + ScrollTrigger (picked).** Handles pinning, scrubbing and coordinated timelines in every browser. Free. About 50 KB, loaded on the home page only.
2. **Native CSS scroll-driven animations.** No download, but pinning and coordinating many elements is impractical, and browser support is uneven. Rejected.
3. **GSAP + a smooth-scroll library.** Smoother on some trackpads, but it takes over native scrolling and causes accessibility problems. Rejected.

Bruno handed over the technical choice. Approach 1 is Claude's call, stated in the conversation without objection.

## The page, top to bottom (as approved in the prototype)

**The orb (one element, fixed behind the page)**
- Layers: an outer layer that leans toward the cursor (up to about 40px, plus a brightness boost when hovering buttons), a scale layer driven by scroll, and the orb itself with a slow breathing loop. A light layer inside the orb fades it to off-white (`#f7f7f2`).
- Hero: grows to about 3.2× and blurs behind the lines.
- Dark to light: as the work section rises, the same orb grows to about 16×, sharpens and turns off-white. It becomes the page background.
- Contact: as the closing section arrives, it shrinks back to about 2.6×, blurs, regains its colours, and the page returns to dark.

**1. Hero (pinned for about 1,500px of scrolling)**
- Black stage. "Hello, I'm **Bruno.**" (gradient on the name) and "UX and Product Designer".
- On scroll, the greeting fades up. The current hero sentence plays one line at a time with a masked reveal: each line slides up from behind its edge and leaves through the top. The lines are "I design UX strategies," / "interface systems" / "and digital products" / "that turn complex workflows" / "*into clear, useful experiences.*" (the last line in the gradient).
- Starting offsets for the masks are set in JavaScript, not CSS. Setting them in CSS caused the overlap bug.

**2. Selected work**
- The heading has no background of its own. It rises out of the dark, and its text colour shifts to dark as the orb turns light.
- **Horizontal gallery** (v19; it replaces the stacking cards, which Bruno felt took too much vertical scroll). **Revised in the build (2026-12-07, Bruno): the gallery never holds the page.** Scrolling with the cursor away from the row scrolls the page as normal. With the cursor over the row, the wheel glides it sideways, and once the row reaches either end the wheel carries on scrolling the page. Trackpad sideways swipes are native.
- Above the row: a counter ("02 / 04"), a gradient progress line, and a "Scroll over the projects to browse →" hint.
- Cards are wide (min(64vw, 920px)) and use the cover as a full-bleed image, with a frosted-glass caption (number · category, title, summary, "View case ›").
- Motion, driven by the row's position: each card swings in from a slight 3D angle (rotateY -16°, scale 0.82, dimmed), is full size and full colour at the centre, then swings out the other way. Its cover drifts against the motion (parallax), and its caption rises in as it arrives. On hover the cover zooms to 1.04 and the "View case →" pill follows the cursor (fine pointer only).
- The last card, dark with an aurora, reads "+5 more projects", lists DUX · Pet Mimo · Blam · Gerador de Simulados · Simplify, and has a "View all projects →" button (which opens the existing expand panel or a listing).
- On phones it is a native swipeable row that snaps to each card. Keyboard focus brings a card into view.

**3. AI assistant banner**
- Moved from above the work to below it, linking to `/chat`; it grows slightly as it scrolls in.
- Enhanced (v18): a dark card with a 1.5px gradient border that slowly turns (8s), a soft drifting aurora inside, a pulsing "AI assistant" badge, the heading "Prefer to ask / instead of scroll?" and the line "Try the AI version of this portfolio and ask about my work."
- A chat-style prompt in the card types out the real suggested questions from `src/pages/chat.astro`, one after another, starting when the banner scrolls into view. Its resting text is the chat's own placeholder, "Ask about Bruno's work". It's decorative (aria-hidden): the whole card is the link. With reduced motion, the placeholder stays still. On hover, the glow deepens and the send arrow nudges forward.

**3b. Research (added 2026-12-07; Bruno wants to present himself as Designer and Researcher, modelled on luciasantaellaoficial.com.br)**
- Sits after the AI banner, before About. Nav gains "Research". The hero subtitle becomes "Product Designer & Researcher".
- Eyebrow "Research", masked heading "Design, studied.", intro: "Alongside product work, I research the semiotics of interface design at PUC-SP, from a Peircean perspective." (Claude's wording, from the Lattes facts; Bruno approved it, along with the hero subtitle.)
- Lead panel (soft glass): MASTER'S RESEARCH · IN PROGRESS, *A semiótica do design de interfaces persuasivas: uma perspectiva peirceana*, PUC-SP · Tecnologias da Inteligência e Design Digital · Advisor: Winfried Nöth · CNPq master's scholarship (Bruno confirmed the funder is CNPq).
- Archive-style rows with a caps TYPE · YEAR label, title, meta and link:
  - ARTICLE · 2026: *Who Measures Distance Education? A Comparative Analysis of International Educational Data Platforms*. Mattar, J.; Fernandes, B. A.; et al. Revista OWL, v. 4, n. 7, pp. 1–32. Link: https://doi.org/10.5281/zenodo.21114139
  - CONFERENCE TALK · 2026: *Human-likeness e antropomorfização em interfaces de inteligência artificial: uma perspectiva semiótica peirceana*. 7º Congresso de Inteligência Artificial da PUC-SP. Selected for a live presentation, online. Link: "Watch the talk ↗" to the recording at the start of the talk, https://www.youtube.com/live/mTJJ1JZS2wg?t=22111 (the share-tracking parameter is removed).
- Motion: the panel rises in; on each row a hairline draws across, then the label, title, meta and link follow.
- Sources: the OWL article page, Bruno's certificates page on eventos.pucsp.br (submission and participation), and the Lattes CV (updated 04/09/2026). Bruno confirmed the year (2026), the live presentation, the scholarship mention and showing the dissertation title.

**4. About**
- The current About sentence, large. Its words fill from faint to solid as you scroll. "Read more" links to `/about`.

**5. Timeline**
- New heading: "Where I've been." The rows come from `timeline.ts`: the `visibleOnHome` ones, with "See more" for the rest.
- A line draws itself down the side as you scroll, and each row lights up when the line reaches it.

**6. Contact**
- No background of its own: it sits on the orb as it shrinks back. "Let's work *together.*" uses masked reveals, followed by the existing line, then Contact me (opens the contact modal) and Download resume (opens the resume modal).

**Navigation**
- Over the dark hero, the nav is transparent with light text. From the work section until the contact section it becomes a frosted-glass bar with dark text, and a thin gradient progress line shows how far down the page you are.

**Additions to current content:** the "Where I've been." heading, moving the AI banner below the work, and the dark closing section. Bruno saw all three in the prototype and didn't object.

## Decided by Bruno

- Direction B (Bruno is the product), dark and cinematic.
- Work visible during the dark-to-light change, never a blank screen.
- The existing orb expands into the light. No new circle.
- The same orb returns at the end.
- A shorter dark intro (about 1,500px).
- Ideas 1, 2, 4, 5, 7 and 9 (masked reveal, cursor orb, stacking cards, cursor pill, drawing timeline line, glass nav).
- The card fade starts when the next card starts overlapping.
- Prototypes to be approved before building.

## Left to the builder

- Splitting the page into components (`src/home/` already exists for home sections).
- How GSAP is loaded (an npm dependency, imported in a home-only script).
- Exact easing and durations. Match the prototype.
- Image sizes and formats for the 4 covers, which must stay sharp in the larger cards.
- Making sure the scroll positions are recalculated after images load and when the "View all" and "See more" sections expand.

## The orb's material (decided by Bruno)

- **Drawn in code, "as polished as you can"** (prototype v13), not the Lottie file. It stays sharp at the 16× scale and is cheap to render. `home-animation.lottie` stays in the project, unused by the home.
- **A body of light, not a glossy ball** (v15; Bruno found the v13 glass sphere "too plastic"). There is no hard edge and no specular highlight: the body fades out through a radial mask (solid to 30%, gone by 71%) into a two-layer aura that pulses at 5s and 8s. Inside, two blurred colour wheels turn against each other (11s and 15s), three currents of light drift on their own paths (7s, 9s, 12s), and a white-hot core pulses every 4s. A faint grain prevents banding. The off-white light layer sits outside the mask, so it covers the screen as a full disc.
- **Each animation owns its own orb layer**, so a fast scroll can never leave the page dark: the hero animates only the inner scale layer (to 3.2×, plus fade and blur); the dark-to-light change and the ending animate only an outer grow layer (to 14×, then back to 0.8×) and the light disc (3.2× the orb's size, outside the hero layer). Sharing one layer caused a bug where the hero's delayed scrub overwrote the transition.
- **The light has no visible edge** (v16; Bruno found a crisp disc "too geometric"). It is a radial gradient that is solid to 35% of its radius and fades out by 100%, like light spreading through fog. The grow layer goes to 14×, so the solid part covers the corners of a 2880×1800 screen.
- Only transform and opacity are animated. Blur filters are static. All the loops stop when reduced motion is on.
- Masked headings need extra bottom room (about 0.28em) so letters that hang below the line, like g, aren't cut off. Gradient text only paints inside its own box, so `.grad` gets padding-bottom 0.18em (given back with a negative margin when it's a block), and the line under "together." needs at least 36px of top margin.
