/** Suggested questions, shared by the /chat page and the home's AI banner so they never drift apart. */
export type ChatSuggestion = { en: string; pt: string; label: string; i18nKey: string };

export const chatSuggestions: ChatSuggestion[] = [
  { en: "Which project best shows UX strategy?", pt: "Qual projeto mostra melhor UX Strategy?", label: "UX Strategy", i18nKey: "chat.suggestionStrategy" },
  { en: "Does Bruno have experience with complex products?", pt: "Bruno tem experiência com produtos complexos?", label: "Complex products", i18nKey: "chat.suggestionComplex" },
  { en: "Why hire Bruno?", pt: "Por que contratar o Bruno?", label: "Why hire Bruno?", i18nKey: "chat.suggestionHire" },
  { en: "Show me a case with impact", pt: "Mostre um case com impacto", label: "Biggest impact", i18nKey: "chat.suggestionImpact" },
];
