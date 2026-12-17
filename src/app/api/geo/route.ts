import { marketingMode, requestCountry } from "@/lib/consent";

// Which marketing consent version the forms show for this visitor: a box or a notice.
export async function GET(request: Request) {
  return Response.json({ mode: marketingMode(requestCountry(request.headers)) }, { headers: { "Cache-Control": "private, no-store" } });
}
