// Onboarding question types, shared by the server pages and the client forms.

export const QUESTION_TYPES = [
  { id: "short_text", label: "Short answer" },
  { id: "long_text", label: "Paragraph" },
  { id: "multiple_choice", label: "Multiple choice (one)" },
  { id: "checkboxes", label: "Checkboxes (several)" },
  { id: "dropdown", label: "Dropdown" },
  { id: "link", label: "Link" },
  { id: "date", label: "Date" },
];

export const typeLabel = (t: string) => QUESTION_TYPES.find((x) => x.id === t)?.label ?? t.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
