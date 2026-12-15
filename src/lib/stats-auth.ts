import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export const STATS_COOKIE = "pf_stats";

const key = () => process.env.STATS_KEY ?? "";

export const statsConfigured = () => key().length >= 8;

/** Cookie value: an HMAC of the key, so the key itself is never stored. */
export const sessionToken = () =>
  createHmac("sha256", key()).update("pf-stats-session").digest("hex");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export const checkKey = (input: string) => statsConfigured() && safeEqual(input, key());

export const checkSession = (cookie: string | undefined) =>
  statsConfigured() && !!cookie && safeEqual(cookie, sessionToken());
