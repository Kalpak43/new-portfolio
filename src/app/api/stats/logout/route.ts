import { STATS_COOKIE } from "@/lib/stats-auth";

export async function POST(req: Request) {
  const res = new Response(null, {
    status: 303,
    headers: { Location: new URL("/stats", req.url).toString() },
  });
  res.headers.append("Set-Cookie", `${STATS_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`);
  return res;
}
