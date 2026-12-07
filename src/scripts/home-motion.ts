import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Hero: pins for 1500px. The greeting fades up, the orb swells and softens,
 * and five masked lines rise one after another, each leaving before the next arrives.
 * The start offset is set here, not in CSS, so GSAP never stacks two offsets.
 */
export function initHero(): void {
  const inners = gsap.utils.toArray<HTMLElement>(".line > span");
  gsap.set(inners, { yPercent: 130 });
  gsap.set(".lines", { visibility: "visible" });

  const tl = gsap.timeline({
    scrollTrigger: { trigger: "#stage", start: "top top", end: "+=1500", scrub: 0.8, pin: true },
  });
  tl.to("#hint", { opacity: 0, duration: 0.3 })
    .to("#greet", { opacity: 0, y: -60, duration: 1 }, 0)
    .to("#orb", { scale: 3.2, opacity: 0.35, filter: "blur(18px)", duration: 2 }, 0);
  inners.forEach((el, i) => {
    tl.fromTo(el, { yPercent: 130 }, { yPercent: 0, duration: 1, ease: "power3.out" }, ">");
    if (i < inners.length - 1) tl.to(el, { yPercent: -130, duration: 0.8, ease: "power3.in" }, "+=0.15");
  });
  tl.to({}, { duration: 0.15 });
}

/** Section headings: each slides up from behind its own edge, once each way. */
export function initMasks(): void {
  gsap.utils.toArray<HTMLElement>(".mask > span").forEach((el) => {
    gsap.fromTo(
      el,
      { yPercent: 110 },
      {
        yPercent: 0,
        duration: 1.1,
        ease: "power4.out",
        scrollTrigger: { trigger: el.parentElement, start: "top 85%", toggleActions: "play none none reverse" },
      },
    );
  });
}

/**
 * The same orb turns into the page: at Work it grows 14x and its feathered light
 * fills the screen; at Contact it shrinks back to 0.8 and the light fades away.
 * Only #orbGrow and #orbLight are touched here (the hero owns #orb).
 */
export function initOrbTransitions(workSelector = "#work", contactSelector = "#contact"): void {
  gsap
    .timeline({ scrollTrigger: { trigger: workSelector, start: "top 95%", end: "top 30%", scrub: true } })
    .to("#orbGrow", { scale: 14, ease: "power2.in", duration: 1 }, 0)
    .to("#orbLight", { opacity: 1, ease: "none", duration: 0.7 }, 0.2);

  gsap
    .timeline({ scrollTrigger: { trigger: contactSelector, start: "top 75%", end: "top 5%", scrub: true } })
    .fromTo("#orbGrow", { scale: 14 }, { scale: 0.8, ease: "power2.out", duration: 1, immediateRender: false }, 0)
    .fromTo("#orbLight", { opacity: 1 }, { opacity: 0, ease: "none", duration: 0.6, immediateRender: false }, 0.1);

  // While the light fully covers the screen the page simply is light: hide the giant scaled orb
  // so the browser stops compositing it (it is invisible behind the light anyway).
  ScrollTrigger.create({
    trigger: workSelector, start: "top 30%", endTrigger: contactSelector, end: "top 75%",
    toggleClass: { targets: document.body, className: "orb-rest" },
    // starts above the gallery pin but ends below it: measure it after the pins so its end includes their spacing
    refreshPriority: -1,
  });
}

/** Work heading turns dark as the light arrives (same scroll range as the orb turn). */
export function initWorkHeading(): void {
  const turn = { trigger: "#work", start: "top 95%", end: "top 30%", scrub: true };
  gsap.to("#work", { color: "#111", ease: "none", scrollTrigger: turn });
  gsap.to(".work .sub", { color: "#5f5f5f", ease: "none", scrollTrigger: turn });
}

/**
 * Gallery (above 820px): the section pins and vertical scroll moves the row sideways.
 * Each card swings in from a slight 3D angle, is full size at the centre, then swings away;
 * its cover drifts against the motion and its glass caption rises in as it arrives.
 */
export function initGallery(): void {
  const track = document.querySelector<HTMLElement>("#htrack");
  const now = document.querySelector<HTMLElement>("#hNow");
  if (!track || !now || !matchMedia("(min-width: 821px)").matches) return;
  const cards = gsap.utils.toArray<HTMLElement>(".hcard");
  const counted = cards.length - 1; // the last card is "+N more", not a project
  document.querySelector("#hpin")!.classList.add("is-pinned");

  const travel = () => track.scrollWidth - innerWidth;
  const slide = gsap.to(track, {
    x: () => -travel(),
    ease: "none",
    scrollTrigger: {
      trigger: "#hpin", pin: true, start: "top top", end: () => "+=" + travel(), scrub: 0.7, invalidateOnRefresh: true,
      onUpdate: (self) => {
        gsap.set("#hFill", { scaleX: self.progress });
        now.textContent = String(Math.min(counted, Math.round(self.progress * (cards.length - 1)) + 1)).padStart(2, "0");
      },
    },
  });

  // Keyboard: focusing a card makes the browser scroll the clipped row sideways, which would
  // leave the gallery shifted. Undo that and scroll the page to where the pin centres the card.
  const pin = document.querySelector<HTMLElement>("#hpin")!;
  cards.forEach((card) => {
    card.addEventListener("focus", () => {
      if (!card.matches(":focus-visible")) return; // mouse and touch focus: the card is already where the pointer is
      const settle = () => {
        pin.scrollLeft = 0;
        track.scrollLeft = 0;
        const st = slide.scrollTrigger!;
        // progress at which the track's x puts this card's centre at the viewport's centre
        const p = gsap.utils.clamp(0, 1, (card.offsetLeft + card.offsetWidth / 2 - innerWidth / 2) / travel());
        scrollTo({ top: st.start + (st.end - st.start) * p, behavior: "instant" });
      };
      settle();
      requestAnimationFrame(settle); // the browser's own focus scroll can land after this handler
    });
  });

  const dim = { scale: 0.82, filter: "brightness(.72) saturate(.8)" };
  cards.forEach((card) => {
    const along = { trigger: card, containerAnimation: slide, start: "left right", end: "right left", scrub: true };
    gsap.timeline({ scrollTrigger: along })
      .fromTo(card, { ...dim, rotateY: -16 }, { scale: 1, rotateY: 0, filter: "brightness(1) saturate(1)", ease: "power2.out", duration: 1 })
      .to(card, { ...dim, rotateY: 16, ease: "power2.in", duration: 1 });
    const img = card.querySelector(".himg img");
    if (img) gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: "none", scrollTrigger: { ...along } });
    const cap = card.querySelector(".hcap");
    if (cap) gsap.fromTo(cap, { y: 40, opacity: 0 }, { y: 0, opacity: 1, ease: "power3.out",
      scrollTrigger: { trigger: card, containerAnimation: slide, start: "left 75%", end: "center 55%", scrub: true } });
  });
}

/** Fine pointer only: a "View case" pill follows the cursor over project cards. */
export function initCursor(): void {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.body.classList.add("has-pill");
  gsap.set("#pill", { xPercent: -50, yPercent: -50, scale: 0 });
  const px = gsap.quickTo("#pill", "x", { duration: 0.35, ease: "power3" });
  const py = gsap.quickTo("#pill", "y", { duration: 0.35, ease: "power3" });
  addEventListener("pointermove", (e) => { px(e.clientX); py(e.clientY); });
  document.querySelectorAll(".hcard:not(.hmore)").forEach((c) => {
    c.addEventListener("pointerenter", () => gsap.to("#pill", { scale: 1, duration: 0.35, ease: "back.out(2)" }));
    c.addEventListener("pointerleave", () => gsap.to("#pill", { scale: 0, duration: 0.25 }));
  });
}

/** The "+N more projects" card opens the rest of the work below the gallery. */
export function initProjectsToggle(): void {
  const button = document.querySelector<HTMLElement>("#projects-toggle");
  const panel = document.querySelector<HTMLElement>("#more-projects");
  if (!button || !panel) return;
  refreshOnToggle(button);
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-expanded") === "true") {
      setTimeout(() => panel.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    }
  });
}

/**
 * AI banner: grows slightly as it scrolls in; once in view, the real /chat suggestions
 * type themselves into the prompt, one after another. Text goes in via textContent only.
 */
export function initAsk(questions: string[]): void {
  gsap.from(".ask-card", { scale: 0.92, ease: "none", scrollTrigger: { trigger: ".ask", start: "top bottom", end: "top 50%", scrub: true } });
  const el = document.querySelector<HTMLElement>("#askQ");
  if (!el || questions.length === 0) return;
  const text = document.createTextNode("");
  const caret = document.createElement("span");
  caret.className = "caret";
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const loop = async () => {
    el.classList.remove("is-placeholder");
    el.replaceChildren(text, caret);
    for (let i = 0; ; i = (i + 1) % questions.length) {
      const q = questions[i];
      for (let c = 1; c <= q.length; c++) { text.data = q.slice(0, c); await wait(38 + Math.random() * 40); }
      await wait(1800);
      for (let c = q.length; c >= 0; c--) { text.data = q.slice(0, c); await wait(16); }
      await wait(350);
    }
  };
  ScrollTrigger.create({ trigger: ".ask", start: "top 75%", once: true, onEnter: () => void loop() });
}

/** Research: the dissertation panel rises in; each row's hairline draws across, then its text follows. */
export function initResearch(): void {
  gsap.from(".r-feature", { y: 60, opacity: 0, scale: 0.97, duration: 1.1, ease: "power3.out",
    scrollTrigger: { trigger: ".r-feature", start: "top 85%", toggleActions: "play none none reverse" } });
  gsap.utils.toArray<HTMLElement>(".r-row").forEach((row) => {
    gsap.timeline({ scrollTrigger: { trigger: row, start: "top 85%", toggleActions: "play none none reverse" } })
      .from(row.querySelector(".r-line"), { scaleX: 0, duration: 0.9, ease: "power3.inOut" })
      .from(row.querySelectorAll(".r-label, .r-title, .r-meta, .r-cta"), { y: 24, opacity: 0, stagger: 0.08, duration: 0.7, ease: "power3.out" }, "-=.45");
  });
}

/** About: the statement's words fill in as you read down. */
export function initAbout(): void {
  gsap.to(".about .w", { opacity: 1, stagger: 0.1, ease: "none",
    scrollTrigger: { trigger: "#statement", start: "top 80%", end: "bottom 45%", scrub: true } });
}

/** Timeline: the line draws itself and each row lights up as the line reaches it. */
export function initTimeline(): void {
  gsap.to("#tlFill", { scaleY: 1, ease: "none", scrollTrigger: { trigger: "#tl", start: "top 60%", end: "bottom 60%", scrub: true } });
  gsap.utils.toArray<HTMLElement>("#tl .row").forEach((row) => {
    ScrollTrigger.create({ trigger: row, start: "center 60%",
      onEnter: () => row.classList.add("on"), onLeaveBack: () => row.classList.remove("on") });
  });
}

/**
 * A button that opens or closes the panel named by its aria-controls. Opening changes the page
 * height, so every trigger below is re-measured right after (otherwise the orb's return and the
 * nav would fire at the old positions).
 */
export function refreshOnToggle(button: HTMLElement, labels?: { open: string; closed: string }): void {
  const panel = document.getElementById(button.getAttribute("aria-controls") ?? "");
  if (!panel) return;
  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(open));
    panel.setAttribute("aria-hidden", String(!open));
    if (labels) button.textContent = open ? labels.open : labels.closed;
    requestAnimationFrame(() => ScrollTrigger.refresh());
  });
}

/** Questions for the banner, rendered by Ask.astro from src/data/chatSuggestions.ts. */
function askQuestions(): string[] {
  try { return JSON.parse(document.querySelector<HTMLElement>(".ask-input")?.dataset.questions ?? "[]"); }
  catch { return []; }
}

/** Glass nav on the light page (Work to Contact) and a progress line for the whole page. */
export function initNav(): void {
  ScrollTrigger.create({
    trigger: "#work", start: "top 15%", endTrigger: "#contact", end: "top 40%",
    toggleClass: { targets: ".site-header", className: "glass" },
    refreshPriority: -1, // spans the gallery pin, like orb-rest
  });
  gsap.to("#progress", { scaleX: 1, ease: "none", scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.3 } });
}

/** Fine pointer only: the orb leans toward the cursor and brightens over buttons. */
export function initOrbCursor(): void {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const ox = gsap.quickTo("#orbFollow", "x", { duration: 1.2, ease: "power3" });
  const oy = gsap.quickTo("#orbFollow", "y", { duration: 1.2, ease: "power3" });
  addEventListener("pointermove", (e) => { ox((e.clientX / innerWidth - 0.5) * 80); oy((e.clientY / innerHeight - 0.5) * 80); });
  document.querySelectorAll(".btn, .ask-card").forEach((b) => {
    b.addEventListener("pointerenter", () => gsap.to("#orbFollow", { filter: "brightness(1.35) saturate(1.2)", duration: 0.4 }));
    b.addEventListener("pointerleave", () => gsap.to("#orbFollow", { filter: "brightness(1) saturate(1)", duration: 0.6 }));
  });
}

/** Entry point for every scroll and cursor effect on the home page. */
export function initHomeMotion(): void {
  gsap.registerPlugin(ScrollTrigger);
  // exposed for the browser tests (tests/e2e/home.spec.ts) and for debugging in devtools
  (window as unknown as { ScrollTrigger: typeof ScrollTrigger }).ScrollTrigger = ScrollTrigger;

  // panels open with or without motion
  initProjectsToggle();
  const tlToggle = document.querySelector<HTMLElement>("#timeline-toggle");
  if (tlToggle) refreshOnToggle(tlToggle, { open: "See less", closed: "See more" });

  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    initHero();
    initMasks();
    initOrbTransitions();
    initWorkHeading();
    initGallery();
    initCursor();
    initAsk(askQuestions());
    initResearch();
    initAbout();
    initTimeline();
    initNav();
    initOrbCursor();
    // triggers were created by section, not in page order: re-measure top to bottom so later ones include earlier pins
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  });
  // reduced motion: no pins, scrubbing, cursor effects or typing; every section simply sits in place
  mm.add("(prefers-reduced-motion: reduce)", () => {
    document.body.classList.add("static");
    const orb = document.querySelector(".orb-wrap");
    const home = orb?.parentElement;
    if (orb) document.querySelector("#stage")?.prepend(orb);
    document.querySelectorAll("#tl .row").forEach((r) => r.classList.add("on"));
    return () => {
      document.body.classList.remove("static");
      if (orb && home) home.prepend(orb);
    };
  });

  // late images and fonts change the page height after load
  addEventListener("load", () => ScrollTrigger.refresh());
}
