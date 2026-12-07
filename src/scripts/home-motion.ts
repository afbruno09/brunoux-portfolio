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
  });
}

/** Entry point for every scroll and cursor effect on the home page. */
export function initHomeMotion(): void {
  gsap.registerPlugin(ScrollTrigger);
  // exposed for the browser tests (tests/e2e/home.spec.ts) and for debugging in devtools
  (window as unknown as { ScrollTrigger: typeof ScrollTrigger }).ScrollTrigger = ScrollTrigger;
  initHero();
  initMasks();
  initOrbTransitions();
}
