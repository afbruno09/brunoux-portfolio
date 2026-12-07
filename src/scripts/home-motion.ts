import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Entry point for every scroll and cursor effect on the home page. */
export function initHomeMotion(): void {
  gsap.registerPlugin(ScrollTrigger);
}
