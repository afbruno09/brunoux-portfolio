/**
 * Copy for the v5 home (EN + PT). Built from the Brazil portfolio research (reports/Successful UX portfolios Brazil expanded.md):
 * role + principle + number band in the first screen, cases from screen 2, decision-led cards, AI behaviour as the differentiator.
 * Only facts Bruno can defend: no invented metrics.
 */
export type Lang = "en" | "pt";

export const v5 = {
  en: {
    meta: {
      title: "Bruno Amorim — Senior Product Designer · AI products & research",
      description:
        "Senior Product Designer who leads with research. AI products, conversational and agent UX, complex and regulated systems. Based in Brazil (UTC-3), working remote.",
    },
    nav: { work: "Work", ai: "Designing for AI", research: "Research", experience: "Experience", contact: "Contact", switchLabel: "PT", switchHref: "/pt/" },
    hero: {
      role: "Senior Product Designer · AI products & research",
      claim: ["Research and meaning", "before pixels."],
      lede:
        "I design AI products and complex, regulated systems. I start with research, find the decision that matters, and design how the product — and the AI inside it — should behave.",
      facts: [
        { k: "Experience", v: "10 years in product design (since 2016)" },
        { k: "Sectors", v: "Public sector · energy · health · finance" },
        { k: "Research", v: "MSc, Human-AI Interaction · PUC-SP" },
        { k: "Based in", v: "Brazil · UTC-3 · remote" },
      ],
      ctaWork: "See selected work",
      ctaCv: "Download résumé",
      diagram: {
        inputs: ["People & context", "Data & evidence", "Business rules", "AI & technology"],
        inputLabel: "input",
        coreLabel: "method",
        core: "Research → meaning → decision",
        outLabel: "case",
      },
    },
    work: {
      title: "Selected work.",
      sub: "The reasoning, not just the screens.",
      note: "Each case reads as a chain: what was wrong, what I decided, what happened.",
      k: { problem: "Problem", decision: "Decision", result: "Result" },
      read: "Read the case",
      moreTitle: "More projects",
    },
    ai: {
      tag: "Designing for AI",
      title: "When an interface feels human, people trust it more than they should.",
      body:
        "My research looks at how the signs in an AI interface — tone, persona, pace — make people read intention and authority into it. In product work, that becomes four design decisions I make on purpose:",
      signals: [
        { n: "01", h: "Who is speaking", p: "A persona that never pretends to be a person, so users know what they are talking to." },
        { n: "02", h: "How sure it is", p: "Confidence the interface can show, instead of one confident voice for every answer." },
        { n: "03", h: "What it won't do", p: "A clear scope, refusals that redirect, and no invented facts." },
        { n: "04", h: "When a human takes over", p: "A visible handoff to a person when the system is out of its depth." },
      ],
      cta: "Read the AI assistant case",
      chain: [
        { k: "Question", v: "What's Bruno's salary expectation?" },
        { k: "Scope", v: "out_of_scope · sensitive topic" },
        { k: "Answer", v: "I can't share that. Bruno can discuss it directly." },
        { k: "Handoff", v: "→ Email Bruno", cls: "guard" },
        { k: "Confidence", v: "low · rule-based fallback", cls: "check" },
      ],
    },
    method: {
      title: "How I work.",
      sub: "Every stage leaves something the team can see.",
      stages: [
        { n: "01 / Observe", h: "Go where the work happens", p: "Field visits, interviews and data.", out: "evidence" },
        { n: "02 / Frame", h: "Name the real problem", p: "And the criteria a good answer must meet.", out: "criteria" },
        { n: "03 / Decide", h: "Make the call, together", p: "Test it with users and write down why.", out: "decision" },
        { n: "04 / Deliver", h: "Ship what can be built", p: "Flows and systems the team can measure.", out: "product" },
      ],
    },
    research: { title: "Research.", sub: "The questions behind my product work." },
    experience: { title: "Experience.", sub: "Public sector, enterprise, health and startups.", cv: "Full résumé" },
    contact: {
      tag: "Next step",
      title: ["Building an AI product", "or a complex system?"],
      em: "Let's talk.",
      body: "Open to senior product design roles in Brazil and remote, and to project work. I overlap 4–6 hours with US Eastern time.",
      email: "Email me",
      linkedin: "LinkedIn",
      cv: "Résumé (PDF)",
    },
    footer: { built: "Designed by Bruno. Coded in Astro with AI pair-programming (Claude Code)." },
  },
  pt: {
    meta: {
      title: "Bruno Amorim — Product Designer Sênior · Produtos com IA e pesquisa",
      description:
        "Product Designer Sênior que lidera com pesquisa. Produtos com IA, UX conversacional e de agentes, sistemas complexos e regulados. No Brasil (UTC-3), trabalho remoto.",
    },
    nav: { work: "Trabalhos", ai: "Design para IA", research: "Pesquisa", experience: "Experiência", contact: "Contato", switchLabel: "EN", switchHref: "/" },
    hero: {
      role: "Product Designer Sênior · Produtos com IA e pesquisa",
      claim: ["Pesquisa e significado", "antes de pixels."],
      lede:
        "Desenho produtos com IA e sistemas complexos e regulados. Começo pela pesquisa, encontro a decisão que importa e defino como o produto — e a IA dentro dele — deve se comportar.",
      facts: [
        { k: "Experiência", v: "10 anos em product design (desde 2016)" },
        { k: "Setores", v: "Setor público · energia · saúde · finanças" },
        { k: "Pesquisa", v: "Mestrado, Interação Humano-IA · PUC-SP" },
        { k: "Onde", v: "Brasil · UTC-3 · remoto" },
      ],
      ctaWork: "Ver trabalhos",
      ctaCv: "Baixar currículo",
      diagram: {
        inputs: ["Pessoas e contexto", "Dados e evidências", "Regras de negócio", "IA e tecnologia"],
        inputLabel: "entrada",
        coreLabel: "método",
        core: "Pesquisa → significado → decisão",
        outLabel: "case",
      },
    },
    work: {
      title: "Trabalhos selecionados.",
      sub: "O raciocínio, não só as telas.",
      note: "Cada case é uma cadeia: o que estava errado, o que decidi, o que aconteceu.",
      k: { problem: "Problema", decision: "Decisão", result: "Resultado" },
      read: "Ler o case",
      moreTitle: "Outros projetos",
    },
    ai: {
      tag: "Design para IA",
      title: "Quando uma interface parece humana, as pessoas confiam nela mais do que deveriam.",
      body:
        "Minha pesquisa estuda como os signos de uma interface de IA — tom, persona, ritmo — levam as pessoas a atribuir intenção e autoridade a ela. No produto, isso vira quatro decisões de design que tomo de propósito:",
      signals: [
        { n: "01", h: "Quem está falando", p: "Uma persona que nunca finge ser uma pessoa, para o usuário saber com o que está falando." },
        { n: "02", h: "Quão segura ela está", p: "Confiança que a interface consegue mostrar, em vez de uma voz segura para toda resposta." },
        { n: "03", h: "O que ela não faz", p: "Escopo claro, recusas que redirecionam e nenhum fato inventado." },
        { n: "04", h: "Quando um humano assume", p: "Um repasse visível para uma pessoa quando o sistema não dá conta." },
      ],
      cta: "Ler o case do assistente de IA",
      chain: [
        { k: "Pergunta", v: "Qual a pretensão salarial do Bruno?" },
        { k: "Escopo", v: "out_of_scope · tema sensível" },
        { k: "Resposta", v: "Não posso compartilhar. O Bruno conversa sobre isso diretamente." },
        { k: "Repasse", v: "→ Enviar e-mail ao Bruno", cls: "guard" },
        { k: "Confiança", v: "baixa · resposta por regra", cls: "check" },
      ],
    },
    method: {
      title: "Como eu trabalho.",
      sub: "Cada etapa deixa algo que o time consegue ver.",
      stages: [
        { n: "01 / Observar", h: "Ir onde o trabalho acontece", p: "Visitas de campo, entrevistas e dados.", out: "evidência" },
        { n: "02 / Enquadrar", h: "Nomear o problema real", p: "E os critérios que uma boa resposta precisa cumprir.", out: "critérios" },
        { n: "03 / Decidir", h: "Decidir junto com o time", p: "Testar com usuários e registrar o porquê.", out: "decisão" },
        { n: "04 / Entregar", h: "Entregar o que dá para construir", p: "Fluxos e sistemas que o time consegue medir.", out: "produto" },
      ],
    },
    research: { title: "Pesquisa.", sub: "As perguntas por trás do meu trabalho de produto." },
    experience: { title: "Experiência.", sub: "Setor público, grandes empresas, saúde e startups.", cv: "Currículo completo" },
    contact: {
      tag: "Próximo passo",
      title: ["Construindo um produto com IA", "ou um sistema complexo?"],
      em: "Vamos conversar.",
      body: "Aberto a vagas sênior de product design no Brasil e remotas, e a projetos. Tenho 4–6 horas de sobreposição com o horário da costa leste dos EUA.",
      email: "Enviar e-mail",
      linkedin: "LinkedIn",
      cv: "Currículo (PDF)",
    },
    footer: { built: "Desenhado pelo Bruno. Codado em Astro com programação em par com IA (Claude Code)." },
  },
} as const;

/** Flagship cases: decision-led cards. Text reused from the v4 cards Bruno reviewed; PT translated. */
export const flagships = [
  {
    slug: "world-bank",
    href: { en: "/work/world-bank", pt: "/pt/trabalho/banco-mundial" },
    title: "World Bank / Ministry of Labor",
    meta: { en: "Public sector · 2025–26", pt: "Setor público · 2025–26" },
    image: "/images/projects/world-bank/cover.png",
    problem: {
      en: "Workers couldn't connect occupations, courses and labour data.",
      pt: "Trabalhadores não conseguiam conectar ocupações, cursos e dados do mercado de trabalho.",
    },
    decision: {
      en: "Serve high-intent users first; give uncertain users a guided path.",
      pt: "Atender primeiro quem já sabe o que quer; dar um caminho guiado a quem está em dúvida.",
    },
    result: {
      en: "Approved by World Bank and Ministry stakeholders as the foundation for development.",
      pt: "Aprovado por stakeholders do Banco Mundial e do Ministério como base para o desenvolvimento.",
    },
  },
  {
    slug: "comgas",
    href: { en: "/work/comgas", pt: "/pt/trabalho/comgas" },
    title: "Comgás",
    meta: { en: "Field operations · 2024–25", pt: "Operações de campo · 2024–25" },
    image: "/images/projects/comgas/cover.jpg",
    problem: {
      en: "Safety checks on paper, filled in outdoors under time pressure.",
      pt: "Checklists de segurança em papel, preenchidos na rua e sob pressão de tempo.",
    },
    decision: {
      en: "Mobile for technicians in the field, web for office teams to review evidence.",
      pt: "Mobile para técnicos em campo; web para o escritório revisar as evidências.",
    },
    result: {
      en: "Delivered: mobile and web workflows replaced the paper forms.",
      pt: "Entregue: fluxos mobile e web substituíram os formulários em papel.",
    },
  },
  {
    slug: "ai-assistant",
    href: { en: "/work/ai-assistant", pt: "/pt/trabalho/assistente-ia" },
    title: "Portfolio AI assistant",
    meta: { en: "AI behaviour design · 2026", pt: "Design de comportamento de IA · 2026" },
    image: "",
    problem: {
      en: "A chatbot that sounds human can invent facts and borrow authority it doesn't have.",
      pt: "Um chatbot que soa humano pode inventar fatos e assumir uma autoridade que não tem.",
    },
    decision: {
      en: "Third-person persona, a structured answer with confidence, and a rule-based fallback.",
      pt: "Persona em terceira pessoa, resposta estruturada com confiança e fallback por regras.",
    },
    result: {
      en: "Live at brunoux.com/chat in EN and PT, checked against an 18-question test plan.",
      pt: "No ar em brunoux.com/chat em PT e EN, verificado com um plano de 18 perguntas de teste.",
    },
  },
] as const;

export const moreProjects = [
  { slug: "canguru", title: "Canguru", en: "Health app · research with 74 people", pt: "App de saúde · pesquisa com 74 pessoas" },
  { slug: "doutor-ja", title: "Doutor Já", en: "Healthcare · field research", pt: "Saúde · pesquisa de campo" },
  { slug: "dux", title: "DUX", en: "Web3 · lead designer", pt: "Web3 · designer líder" },
  { slug: "gerador-de-simulados", title: "Gerador de Simulados", en: "AI product · built solo", pt: "Produto com IA · feito sozinho" },
  { slug: "pet-mimo", title: "Pet Mimo", en: "E-commerce · solo", pt: "E-commerce · sozinho" },
  { slug: "blam", title: "Blam", en: "E-commerce · jewelry", pt: "E-commerce · joalheria" },
  { slug: "simplify", title: "Simplify", en: "Startup Weekend · 3rd place", pt: "Startup Weekend · 3º lugar" },
] as const;
