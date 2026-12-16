import { cookies } from "next/headers";
import { backend, BackendError } from "@/lib/dashboard/backend";
import { ADMIN_COOKIE } from "@/lib/dashboard/session";
import { leadsCsv } from "@/lib/dashboard/leads";
import type { Lead } from "@/lib/dashboard/admin-data";

// Every lead as a CSV download. The api only answers the master admin's session.
export async function GET() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return new Response("Sign in first.", { status: 401 });
  try {
    const leads = await backend<Lead[]>("api/leads", { token, query: { limit: "5000" } });
    const day = new Date().toISOString().slice(0, 10);
    return new Response(leadsCsv(leads), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="novaeyes-leads-${day}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    const status = e instanceof BackendError ? e.status : 500;
    return new Response(status === 401 ? "Only the master admin can export leads." : "Could not load the leads. Try again.", { status });
  }
}
