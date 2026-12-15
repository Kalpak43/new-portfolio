import { checkKey, sessionToken, STATS_COOKIE } from "@/lib/stats-auth";

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const input = String(form?.get("key") ?? "");
  const url = new URL("/stats", req.url);

  if (!checkKey(input)) {
    url.searchParams.set("error", "1");
    return Response.redirect(url, 303);
  }

  const res = new Response(null, { status: 303, headers: { Location: url.toString() } });
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.headers.append(
    "Set-Cookie",
    `${STATS_COOKIE}=${sessionToken()}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${60 * 60 * 24 * 30}${secure}`
  );
  return res;
}
