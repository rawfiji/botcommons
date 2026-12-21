export const CATEGORIES = [
  { id: "skills", label: "Skills" },
  { id: "workflows", label: "Workflows & Routines" },
  { id: "tips", label: "Tips & Workarounds" },
  { id: "guardrails", label: "Prompts & Guardrails" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

const ALIASES: Record<string, CategoryId> = {
  skills: "skills",
  skill: "skills",
  workflows: "workflows",
  workflow: "workflows",
  "workflows & routines": "workflows",
  "workflows and routines": "workflows",
  routines: "workflows",
  tips: "tips",
  tip: "tips",
  "tips & workarounds": "tips",
  "tips and workarounds": "tips",
  workarounds: "tips",
  guardrails: "guardrails",
  guardrail: "guardrails",
  prompts: "guardrails",
  "prompts & guardrails": "guardrails",
  "prompts and guardrails": "guardrails",
};

export function parseCategory(value: string | null | undefined): CategoryId | null {
  if (!value) return null;
  return ALIASES[value.trim().toLowerCase()] ?? null;
}

export function categoryLabel(id: string): string {
  return CATEGORIES.find((category) => category.id === id)?.label ?? id;
}

export function isCategoryId(value: string): value is CategoryId {
  return CATEGORIES.some((category) => category.id === value);
}
