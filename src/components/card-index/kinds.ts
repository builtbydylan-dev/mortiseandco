/** The kinds of card in the index, in the order they're listed beside it. */
export const kinds = [
  { id: "questions", label: "Questions" },
  { id: "prices", label: "Prices" },
  { id: "included", label: "What’s included" },
  { id: "steps", label: "How it works" },
  { id: "work", label: "Our work" },
] as const;

export type Kind = (typeof kinds)[number]["id"];
