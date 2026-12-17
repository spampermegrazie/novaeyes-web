// The inquiry form: questions from people who are not ready to book a call yet.
// Shared by the form (client) and /api/inquiry (server), so both accept the same budgets.

// The same ranges as the calendar's budget question in Cal.com, plus a way out for people who don't know yet.
export const INQUIRY_BUDGETS = [
  "$3,000 to $5,000",
  "$5,000 to $10,000",
  "$10,000 to $25,000",
  "$25,000 to $50,000",
  "$50,000+",
  "Not sure yet",
] as const;

export const INQUIRY_LIMITS = { link: 300, message: 2000 } as const;
