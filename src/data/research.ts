/** Bruno's academic work, shown in the home's Research section. Facts confirmed by Bruno on 2026-12-07. */
export type ResearchItem = {
  kind: "masters" | "article" | "talk";
  label: string;
  title: string;
  meta: string;
  href?: string;
  cta?: string;
};

export const research: ResearchItem[] = [
  {
    kind: "masters",
    label: "Master's research · In progress",
    title: "A semiótica do design de interfaces persuasivas: uma perspectiva peirceana",
    meta: "PUC-SP · Tecnologias da Inteligência e Design Digital · Advisor: Winfried Nöth · CNPq master's scholarship",
  },
  {
    kind: "article",
    label: "Article · 2026",
    title: "Who Measures Distance Education? A Comparative Analysis of International Educational Data Platforms",
    meta: "Mattar, J.; Fernandes, B. A.; et al. · Revista OWL, v. 4, n. 7, pp. 1–32",
    href: "https://doi.org/10.5281/zenodo.21114139",
    cta: "Read article ↗",
  },
  {
    kind: "talk",
    label: "Conference talk · 2026",
    title: "Human-likeness e antropomorfização em interfaces de inteligência artificial: uma perspectiva semiótica peirceana",
    meta: "7º Congresso de Inteligência Artificial da PUC-SP · Selected for live presentation, online",
    href: "https://www.youtube.com/live/mTJJ1JZS2wg?t=22111",
    cta: "Watch the talk ↗",
  },
];
