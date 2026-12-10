import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const instant = false;

// /app: straight to whichever dashboard this browser is signed in to, else the sign-in page.
export default async function AppIndex() {
  const jar = await cookies();
  if (jar.has("ne_client")) redirect("/app/client");
  if (jar.has("ne_admin")) redirect("/app/admin");
  redirect("/app/login");
}
