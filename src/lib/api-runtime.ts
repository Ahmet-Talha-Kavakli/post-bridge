import { NextResponse } from "next/server";
import { authenticateApiKey, hasScope } from "./api-keys";

// Basit in-memory rate limiter (dev için yeterli; prod'da Redis'e taşınır).
const BUCKET = new Map<string, { count: number; resetAt: number }>();
const LIMIT = 120; // dakikada istek
const WINDOW = 60_000;

function rateLimit(keyId: string) {
  const now = Date.now();
  const b = BUCKET.get(keyId);
  if (!b || b.resetAt < now) {
    BUCKET.set(keyId, { count: 1, resetAt: now + WINDOW });
    return { ok: true, remaining: LIMIT - 1, reset: now + WINDOW };
  }
  b.count++;
  return { ok: b.count <= LIMIT, remaining: Math.max(0, LIMIT - b.count), reset: b.resetAt };
}

export function apiError(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status });
}

/** API endpoint sarmalayıcı: anahtar doğrula + scope + rate-limit. */
export async function withApiAuth(
  req: Request,
  scope: string,
  handler: (ctx: { brandId: string; scopes: string[] }) => Promise<NextResponse>,
) {
  const auth = await authenticateApiKey(req);
  if (!auth) return apiError(401, "unauthorized", "Geçersiz veya eksik API anahtarı.");
  if (!hasScope(auth.scopes, scope)) {
    return apiError(403, "forbidden", `Bu işlem '${scope}' yetkisi gerektirir.`);
  }
  const rl = rateLimit(auth.keyId);
  if (!rl.ok) {
    const res = apiError(429, "rate_limited", "İstek limiti aşıldı. Bir dakika sonra dene.");
    res.headers.set("Retry-After", String(Math.ceil((rl.reset - Date.now()) / 1000)));
    return res;
  }
  const res = await handler({ brandId: auth.brand.id, scopes: auth.scopes });
  res.headers.set("X-RateLimit-Limit", String(LIMIT));
  res.headers.set("X-RateLimit-Remaining", String(rl.remaining));
  return res;
}
