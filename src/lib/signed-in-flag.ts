// A non-secret cookie that tells the website header someone is signed in (see components/account-link.tsx).
// It carries no token. The real sessions stay in the httpOnly ne_admin and ne_client cookies.

export const SIGNED_IN_FLAG = "ne_signed_in";

export const flagCookie = (expires?: Date) => ({
  name: SIGNED_IN_FLAG,
  value: "1",
  path: "/",
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  ...(expires ? { expires } : {}),
});
