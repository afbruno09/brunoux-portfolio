/**
 * Decision-led case studies (v5): World Bank / Ministry of Labor and Comgás, EN + PT.
 * Facts come only from what Bruno confirmed for the Contra cases (Projetos/Contra/02-comgas-design-system and
 * 03-emprega-brasil, 2026-12-01/02) and the earlier website cases. No metrics exist for either project, so none are claimed.
 * Images are the real Figma boards exported for Contra. The old mobile-opt / process-opt / dashboard images are NOT used:
 * Bruno judged them AI-generated (2026-12-02).
 */
export type CaseLang = "en" | "pt";

type Txt = { en: string; pt: string };
type Decision = { h: Txt; p: Txt; instead: Txt; img?: { src: string; alt: Txt } };

export type CaseStudy = {
  slug: string;
  href: Txt;
  next: { title: Txt; href: Txt };
  kicker: Txt;
  h1: Txt;
  lead: Txt;
  facts: [Txt, Txt][];
  cover: { src: string; alt: Txt };
  context: { h: Txt; p: Txt[] };
  role: { h: Txt; p: Txt[] };
  insight: { h: Txt; p: Txt };
  decisions: Decision[];
  gallery: { src: string; alt: Txt; cap: Txt }[];
  results: { h: Txt; items: Txt[] };
  open: { h: Txt; items: Txt[] };
  learn: { h: Txt; p: Txt };
  sources?: { label: string; url: string }[];
  /** file names that have a translated board at /images/cases/<slug>/pt/<same file name>; others fall back to EN */
  ptImages?: string[];
};

const t = (en: string, pt: string): Txt => ({ en, pt });

export const cases: Record<string, CaseStudy> = {
  "world-bank": {
    slug: "world-bank",
    ptImages: ["00-cover.webp", "01-home-decision-layer.webp", "02-four-audiences.webp", "03-source-flow.webp", "04-one-journey.webp", "05-four-portals.webp"],
    href: t("/work/world-bank", "/pt/trabalho/banco-mundial"),
    next: { title: t("Comgás: paper safety forms to a field app", "Comgás: do formulário de segurança em papel ao app de campo"), href: t("/work/comgas", "/pt/trabalho/comgas") },
    kicker: t("Case 01 · Public sector · Information architecture", "Case 01 · Setor público · Arquitetura de informação"),
    h1: t(
      "One front door for Brazil's public employment services",
      "Uma porta de entrada única para os serviços públicos de emprego do Brasil",
    ),
    lead: t(
      "A strategic prototype for Portal Emprega Brasil, designed with the World Bank for the Ministry of Labor. Jobs, training, career guidance and public support lived in separate systems; the prototype turns them into one journey without making people learn how the government is organised.",
      "Um protótipo estratégico do Portal Emprega Brasil, desenhado com o Banco Mundial para o Ministério do Trabalho. Vagas, qualificação, orientação de carreira e apoio público viviam em sistemas separados; o protótipo transforma tudo em uma jornada só, sem exigir que as pessoas entendam como o governo se organiza.",
    ),
    facts: [
      [t("Role", "Papel"), t("Product Designer (consultant), sole designer", "Product Designer (consultor), único designer")],
      [t("Team", "Time"), t("Me + 1 PM, with the World Bank team", "Eu + 1 PM, com o time do Banco Mundial")],
      [t("Time", "Duração"), t("4 months · 2025–26", "4 meses · 2025–26")],
      [t("Outcome", "Resultado"), t("Approved; handed to the Ministry and the build vendor", "Aprovado; entregue ao Ministério e à empresa que vai desenvolver")],
      [t("Scope", "Escopo"), t("64 hi-fi screens · 12 flows · 4 portals", "64 telas em alta · 12 fluxos · 4 portais")],
    ],
    cover: { src: "/images/cases/world-bank/00-cover.webp", alt: t("Portal Emprega Brasil prototype, home page", "Protótipo do Portal Emprega Brasil, página inicial") },
    context: {
      h: t("Context", "Contexto"),
      p: [
        t(
          "Employment services were spread across different government systems: job listings, course catalogues, labour-market data and in-person support at SINE offices. Workers couldn't tell where to start, and the institutions behind each service couldn't coordinate the full journey.",
          "Os serviços de emprego estavam espalhados em sistemas diferentes do governo: vagas, catálogos de cursos, dados do mercado de trabalho e atendimento presencial nos postos do SINE. O trabalhador não sabia por onde começar, e as instituições por trás de cada serviço não conseguiam coordenar a jornada completa.",
        ),
        t(
          "The platform had to serve four audiences (workers, employers, social workers and training institutions) without exposing any of them to the complexity of the ecosystem behind it.",
          "A plataforma precisava atender quatro públicos (trabalhadores, empregadores, agentes do SINE e instituições de ensino) sem expor nenhum deles à complexidade do ecossistema por trás.",
        ),
        t(
          "The scale behind it: the public employment network has about 1,400 SINE service points across Brazil, and 70 million workers had enabled the Carteira de Trabalho Digital by December 2023. Any friction in the front door is multiplied by that audience.",
          "A escala por trás: a rede pública de emprego tem cerca de 1.400 postos do SINE no Brasil, e 70 milhões de trabalhadores tinham habilitado a Carteira de Trabalho Digital até dezembro de 2023. Qualquer atrito na porta de entrada é multiplicado por esse público.",
        ),
      ],
    },
    role: {
      h: t("My role", "Meu papel"),
      p: [
        t(
          "A two-person team: a product manager and me, the only designer and the only technology profile. I led the information architecture, product strategy, the prototype and the handoff logic, and used the prototype to align decisions with World Bank and Ministry of Labor stakeholders. Tools: Figma and FigJam.",
          "Um time de duas pessoas: um product manager e eu, único designer e único perfil de tecnologia. Conduzi a arquitetura de informação, a estratégia de produto, o protótipo e a lógica de handoff, e usei o protótipo para alinhar decisões com os stakeholders do Banco Mundial e do Ministério do Trabalho. Ferramentas: Figma e FigJam.",
        ),
      ],
    },
    insight: {
      h: t("The insight that shaped it", "O insight que guiou o projeto"),
      p: t(
        "People arrive with very different levels of certainty. Some know exactly what they want (a job, a course); others don't yet know whether they need a job, training or support. A home page that explains the whole service ecosystem serves neither. So the home page became a decision layer: act, get guided, or explore.",
        "As pessoas chegam com níveis muito diferentes de certeza. Algumas sabem exatamente o que querem (uma vaga, um curso); outras ainda não sabem se precisam de emprego, qualificação ou apoio. Uma home que explica todo o ecossistema de serviços não atende nenhuma das duas. Por isso a home virou uma camada de decisão: agir, ser guiado ou explorar.",
      ),
    },
    decisions: [
      {
        h: t("01 · Serve high-intent users first", "01 · Atender primeiro quem já sabe o que quer"),
        p: t(
          "Job and course search sit at the top of the home page, for people who arrive with a clear task. Next to it, a guided flow (\"A gente te ajuda\") helps people who don't yet know if they need a job, a course or support, and a third area lets the rest explore careers, training, labour-market data and support.",
          "A busca de vagas e cursos fica no topo da home, para quem chega com uma tarefa clara. Ao lado, um fluxo guiado (\"A gente te ajuda\") ajuda quem ainda não sabe se precisa de vaga, curso ou apoio, e uma terceira área deixa o restante explorar carreiras, qualificação, dados do mercado de trabalho e apoio.",
        ),
        instead: t(
          "Instead of: a home page that explains every service and institution upfront, before anyone can act.",
          "Em vez de: uma home que explica todos os serviços e instituições antes de a pessoa conseguir agir.",
        ),
        img: { src: "/images/cases/world-bank/01-home-decision-layer.webp", alt: t("Home page annotated with the four decisions: search first, guided path, one journey, separate entry points", "Home anotada com as quatro decisões: busca primeiro, caminho guiado, uma jornada, entradas separadas") },
      },
      {
        h: t("02 · Design only where the journey broke", "02 · Desenhar só onde a jornada quebrava"),
        p: t(
          "I mapped which platforms already existed (job listings, course catalogues, labour-market data) and where the journey broke between them. New screens were designed only for that connective layer: the home page, the highlights and the occupation profile. Everything else links into the platforms the institutions already run.",
          "Mapeei quais plataformas já existiam (vagas, catálogos de cursos, dados do mercado de trabalho) e onde a jornada quebrava entre elas. Telas novas foram desenhadas só para essa camada de conexão: a home, os destaques e o perfil da ocupação. Todo o resto aponta para as plataformas que as instituições já operam.",
        ),
        instead: t(
          "Instead of: rebuilding every existing government platform inside the new portal.",
          "Em vez de: reconstruir dentro do novo portal todas as plataformas de governo que já existiam.",
        ),
        img: { src: "/images/cases/world-bank/03-source-flow.webp", alt: t("Flow diagram separating new screens from existing government platforms", "Diagrama de fluxo separando telas novas das plataformas de governo existentes") },
      },
      {
        h: t("03 · Five services as one journey, four portals as one system", "03 · Cinco serviços como uma jornada, quatro portais como um sistema"),
        p: t(
          "Career discovery, training, job search, support and progress tracking became five steps of one path, not five separate services. The worker, employer, social worker and training-institution portals share the header, navigation, cards and forms on one component library, so the platform reads as one product and each institution's complexity stays behind its own entry point.",
          "Descoberta de carreira, qualificação, busca de vagas, apoio e acompanhamento viraram cinco etapas de um caminho, e não cinco serviços separados. Os portais do trabalhador, do empregador, do agente do SINE e da instituição de ensino compartilham cabeçalho, navegação, cards e formulários em uma biblioteca de componentes, então a plataforma se lê como um produto só e a complexidade de cada instituição fica atrás da sua própria entrada.",
        ),
        instead: t(
          "Instead of: a separate design for each audience, which would make the platform feel like four products.",
          "Em vez de: um desenho separado para cada público, o que faria a plataforma parecer quatro produtos.",
        ),
        img: { src: "/images/cases/world-bank/04-one-journey.webp", alt: t("Five-stage journey from career discovery to progress tracking", "Jornada em cinco etapas, da descoberta de carreira ao acompanhamento") },
      },
    ],
    gallery: [
      { src: "/images/cases/world-bank/02-four-audiences.webp", alt: t("Four audiences around one platform", "Quatro públicos em torno de uma plataforma"), cap: t("Four audiences, each with its own portal on a shared foundation.", "Quatro públicos, cada um com seu portal sobre uma base comum.") },
      { src: "/images/cases/world-bank/05-four-portals.webp", alt: t("Worker, employer, social worker and training institution portals side by side", "Portais do trabalhador, empregador, agente e instituição lado a lado"), cap: t("Four portals, one system: shared patterns so the platform reads as one product.", "Quatro portais, um sistema: padrões compartilhados para a plataforma parecer um produto só.") },
    ],
    results: {
      h: t("Results", "Resultados"),
      items: [
        t("I presented the prototype with the World Bank team to Ministry of Labor stakeholders. It was approved.", "Apresentei o protótipo com o time do Banco Mundial aos stakeholders do Ministério do Trabalho. Ele foi aprovado."),
        t("It was handed over to the Ministry and to the IT company contracted to build it, as the foundation for development.", "Ele foi entregue ao Ministério e à empresa de TI contratada para construí-lo, como base para o desenvolvimento."),
        t("It is a prototype, so there are no usage numbers yet, and some screens still carry placeholder text (\"XX vagas\").", "É um protótipo, então ainda não há números de uso, e algumas telas ainda têm texto provisório (\"XX vagas\")."),
      ],
    },
    open: {
      h: t("What I'd measure next", "O que eu mediria a seguir"),
      items: [
        t("How many people who start in the guided flow reach a job, course or support page.", "Quantas pessoas que começam pelo fluxo guiado chegam a uma vaga, curso ou página de apoio."),
        t("How often people leave the portal for an existing platform and come back, versus dropping off there.", "Com que frequência as pessoas saem do portal para uma plataforma existente e voltam, em vez de desistir lá."),
      ],
    },
    learn: {
      h: t("What I'd do differently", "O que eu faria diferente"),
      p: t(
        "I'd spend more of the four months on the design system. The four portals share patterns, but a deeper system (tokens, documented components, rules for each portal's variations) would make the product more scalable for the team that builds and extends it.",
        "Eu dedicaria mais dos quatro meses ao design system. Os quatro portais compartilham padrões, mas um sistema mais profundo (tokens, componentes documentados, regras para as variações de cada portal) deixaria o produto mais escalável para o time que vai construir e expandir.",
      ),
    },
    sources: [
      { label: "MTE via CNT, Jul 2024: 1,434 SINE service points", url: "https://www.contadores.cnt.br/projetos/34/noticias/empresariais/2024/07/11/sine-tem-papel-fundamental-na-retomada-economica-do-pais-afirma-secretario-do-mte.html" },
      { label: "Agência Gov / MTE, Jan 2024: 70 million workers on Carteira de Trabalho Digital", url: "https://agenciagov.ebc.com.br/noticias/202401/carteira-de-trabalho-digital-teve-685-milhoes-de-acessos-e-14-milhoes-de-novos-usuarios-em-2023" },
    ],
  },

  comgas: {
    slug: "comgas",
    ptImages: ["01-hero-two-surfaces.webp", "02-foundations.webp", "03-one-component-two-surfaces.webp", "04-field-components.webp", "05-conditional-flow.webp", "06-portal-patterns.webp", "07-handoff-rules.webp", "08-before-after.webp"],
    href: t("/work/comgas", "/pt/trabalho/comgas"),
    next: { title: t("Designing a portfolio AI assistant", "Desenhando um assistente de IA para o portfólio"), href: t("/work/ai-assistant", "/pt/trabalho/assistente-ia") },
    kicker: t("Case 02 · Energy · Field operations + design system", "Case 02 · Energia · Operações de campo + design system"),
    h1: t(
      "Replacing paper safety forms with a field app and an office portal",
      "Trocando formulários de segurança em papel por um app de campo e um portal",
    ),
    lead: t(
      "Comgás technicians filled in a paper Risk Analysis and Work Permit before any high-risk work in the street. Through Exed Consulting I designed the app that replaced those forms, the office portal where teams review the records, and the design system both are built on.",
      "Os técnicos da Comgás preenchiam uma Análise de Risco e uma Permissão de Trabalho em papel antes de qualquer trabalho de alto risco na rua. Pela Exed Consulting, desenhei o app que substituiu esses formulários, o portal onde o escritório revisa os registros e o design system dos dois.",
    ),
    facts: [
      [t("Role", "Papel"), t("Product Designer, sole designer", "Product Designer, único designer")],
      [t("Team", "Time"), t("Me + PM + full-stack + front-end dev", "Eu + PM + dev full-stack + dev front-end")],
      [t("Time", "Duração"), t("May 2024 – May 2025", "Mai 2024 – mai 2025")],
      [t("Outcome", "Resultado"), t("Built and delivered; paper procedures replaced", "Desenvolvido e entregue; papel substituído")],
      [t("Scope", "Escopo"), t("42 mobile screens · 21 flow steps · 47 components", "42 telas mobile · 21 etapas de fluxo · 47 componentes")],
    ],
    cover: { src: "/images/cases/comgas/01-hero-two-surfaces.webp", alt: t("The field app on a phone and the office portal on a desktop", "O app de campo no celular e o portal no desktop") },
    context: {
      h: t("Context", "Contexto"),
      p: [
        t(
          "The paper forms were long, generic and hard to check. Technicians work outdoors, often without signal, and supervisors had no live view of what was happening in the street.",
          "Os formulários em papel eram longos, genéricos e difíceis de conferir. Os técnicos trabalham na rua, muitas vezes sem sinal, e os supervisores não tinham visão do que acontecia em campo.",
        ),
        t(
          "A phone in the street and a desktop in the office had to feel like one product, and stay consistent as the flows grew.",
          "Um celular na rua e um desktop no escritório precisavam parecer um produto só, e continuar consistentes à medida que os fluxos cresciam.",
        ),
      ],
    },
    role: {
      h: t("My role", "Meu papel"),
      p: [
        t(
          "Sole product designer for a year. I ran a field visit, alignment sessions with the safety area and field supervisors, and usability tests in the field; designed the flows, the app, the portal and the design system; and prepared the handoff to the two developers.",
          "Único product designer durante um ano. Fiz visita de campo, sessões de alinhamento com a área de segurança e supervisores de campo, e testes de usabilidade em campo; desenhei os fluxos, o app, o portal e o design system; e preparei o handoff para os dois desenvolvedores.",
        ),
      ],
    },
    insight: {
      h: t("The core problem", "O problema central"),
      p: t(
        "The paper procedure used the same long, generic list for every job, even though each of the eight high-risk activities needs different checks. Copying that form onto a screen would have kept its length and made it no easier to check. The flow had to change, not just the medium.",
        "O procedimento em papel usava a mesma lista longa e genérica para qualquer trabalho, mesmo que cada uma das oito atividades de alto risco precise de verificações diferentes. Copiar esse formulário para a tela manteria o tamanho e não o tornaria mais fácil de conferir. O fluxo precisava mudar, não só o meio.",
      ),
    },
    decisions: [
      {
        h: t("01 · A conditional flow, one question at a time", "01 · Um fluxo condicional, uma pergunta por vez"),
        p: t(
          "The analysis adapts to what the technician reports. Each of the eight high-risk scenarios opens its own extra questions; answers are one tap (Yes / No / N/A) and \"Step 1 of 8\" stays visible. A \"No\" on safety equipment blocks the flow until it is resolved. Photo and video evidence and supervisor approval happen inside the flow.",
          "A análise se adapta ao que o técnico informa. Cada um dos oito cenários de alto risco abre suas próprias perguntas extras; as respostas são um toque (Sim / Não / N/A) e \"Etapa 1 de 8\" fica sempre visível. Um \"Não\" em equipamento de segurança bloqueia o fluxo até ser resolvido. Evidências em foto e vídeo e a aprovação do supervisor acontecem dentro do fluxo.",
        ),
        instead: t(
          "Instead of: the paper form copied screen by screen, with every question for every job.",
          "Em vez de: o formulário em papel copiado tela a tela, com todas as perguntas para qualquer trabalho.",
        ),
        img: { src: "/images/cases/comgas/05-conditional-flow.webp", alt: t("Six app screens: activities, pick the activity, PPE checklist, cleared to work, sign, saved", "Seis telas do app: atividades, escolher a atividade, checklist de EPI, liberado, assinar, salvo") },
      },
      {
        h: t("02 · Works offline, syncs later", "02 · Funciona offline, sincroniza depois"),
        p: t(
          "Technicians often have no signal on site, so an analysis can be completed and signed offline and synced when the connection returns. Section status shows how far each part has got, so an analysis can be resumed later.",
          "Os técnicos muitas vezes ficam sem sinal no local, então a análise pode ser preenchida e assinada offline e sincronizada quando a conexão volta. O status de cada seção mostra o quanto já foi preenchido, para a análise poder ser retomada depois.",
        ),
        instead: t(
          "Instead of: an online-only form that fails exactly where the work happens.",
          "Em vez de: um formulário só online, que falha justamente onde o trabalho acontece.",
        ),
        img: { src: "/images/cases/comgas/04-field-components.webp", alt: t("Field components: Yes/No/N/A answers, progress, section status, activity and validation cards", "Componentes de campo: respostas Sim/Não/N/A, progresso, status de seção, cards de atividade e validação") },
      },
      {
        h: t("03 · One design system, two surfaces", "03 · Um design system, duas superfícies"),
        p: t(
          "The app and the portal share tokens, type and state names, but each gets the size and density its users need: large touch targets for a phone used outdoors, often with gloves; compact controls for a desk. Colour runs on two token layers (primitives hold the values, semantic tokens give them a job), so a change in one place reaches both surfaces.",
          "O app e o portal compartilham tokens, tipografia e nomes de estado, mas cada um tem o tamanho e a densidade de que seu usuário precisa: áreas de toque grandes para um celular usado na rua, muitas vezes de luvas; controles compactos para a mesa do escritório. As cores usam duas camadas de tokens (primitivos guardam os valores, semânticos dão a função), então uma mudança em um lugar chega às duas superfícies.",
        ),
        instead: t(
          "Instead of: two separate UIs that drift apart as the flows grow.",
          "Em vez de: duas interfaces separadas que se distanciam à medida que os fluxos crescem.",
        ),
        img: { src: "/images/cases/comgas/03-one-component-two-surfaces.webp", alt: t("The same component in field and office sizes", "O mesmo componente nos tamanhos de campo e escritório") },
      },
      {
        h: t("04 · Hand off rules, not just screens", "04 · Entregar regras, não só telas"),
        p: t(
          "For critical steps the handoff defined the states, the logic that moves between them, and the checks: contrast ratios, a 44px minimum touch area and focus order. Developers built from the rules, so a safety gate behaves the same everywhere it appears.",
          "Nos passos críticos, o handoff definiu os estados, a lógica que leva de um a outro e as verificações: contraste, área mínima de toque de 44px e ordem de foco. Os desenvolvedores construíram a partir das regras, então uma trava de segurança se comporta igual em todo lugar em que aparece.",
        ),
        instead: t(
          "Instead of: static screens that leave the edge cases to whoever codes them.",
          "Em vez de: telas estáticas que deixam os casos de borda para quem programa.",
        ),
        img: { src: "/images/cases/comgas/07-handoff-rules.webp", alt: t("Three states of one critical rule with logic, contrast and touch-target notes", "Três estados de uma regra crítica com lógica, contraste e área de toque") },
      },
    ],
    gallery: [
      { src: "/images/cases/comgas/08-before-after.webp", alt: t("Paper Risk Analysis next to the app", "Análise de Risco em papel ao lado do app"), cap: t("Before and after: the paper Risk Analysis and Work Permit became a step-by-step app.", "Antes e depois: a Análise de Risco e a Permissão de Trabalho em papel viraram um app passo a passo.") },
      { src: "/images/cases/comgas/02-foundations.webp", alt: t("Primitive and semantic colour tokens and the type scale", "Tokens de cor primitivos e semânticos e a escala tipográfica"), cap: t("Foundations: primitives hold the values, semantic tokens give them meaning.", "Fundamentos: primitivos guardam os valores, semânticos dão o significado.") },
      { src: "/images/cases/comgas/06-portal-patterns.webp", alt: t("Office portal component library: header, menu, record cards, tables, print modal", "Biblioteca do portal: cabeçalho, menu, cards de registro, tabelas, modal de impressão"), cap: t("The office portal, shown through its component library.", "O portal do escritório, mostrado pela sua biblioteca de componentes.") },
    ],
    results: {
      h: t("Results", "Resultados"),
      items: [
        t("The app and the portal were developed and delivered.", "O app e o portal foram desenvolvidos e entregues."),
        t("They replaced the paper Risk Analysis and Work Permit procedures.", "Eles substituíram os procedimentos em papel de Análise de Risco e Permissão de Trabalho."),
        t("I don't have post-launch numbers from Comgás, so I don't claim time saved or error rates.", "Não tenho números pós-lançamento da Comgás, então não afirmo tempo economizado nem taxa de erro."),
      ],
    },
    open: {
      h: t("What I'd measure next", "O que eu mediria a seguir"),
      items: [
        t("Time to complete an analysis on site, compared with the paper form.", "Tempo para concluir uma análise no local, comparado ao formulário em papel."),
        t("How often the safety gate blocks a job, and how long it takes to resolve.", "Com que frequência a trava de segurança bloqueia um trabalho, e quanto tempo leva para resolver."),
      ],
    },
    learn: {
      h: t("What I'd do differently", "O que eu faria diferente"),
      p: t(
        "I'd roll the app out step by step instead of replacing the whole paper procedure at once, for example one section or one team at a time, so technicians could adopt the new way of working without friction and we could adjust before scaling.",
        "Eu implantaria o app por etapas, em vez de trocar todo o procedimento em papel de uma vez, por exemplo uma seção ou uma equipe por vez, para os técnicos adotarem o novo jeito de trabalhar sem atrito e a gente ajustar antes de escalar.",
      ),
    },
  },
};
