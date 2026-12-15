import "server-only";
import { Redis } from "@upstash/redis";

/**
 * Upstash Redis client, or null when it isn't configured (e.g. local dev
 * without env vars). Accepts both the Upstash names and the KV_* names the
 * Vercel Marketplace integration sets.
 */
const url =
  process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL ?? "";
const token =
  process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN ?? "";

export const redis: Redis | null =
  url && token ? new Redis({ url, token }) : null;

/** Key prefix so the portfolio can share a database safely. */
export const k = (...parts: (string | number)[]) => ["pf", ...parts].join(":");
