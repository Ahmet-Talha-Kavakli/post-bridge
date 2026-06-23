import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "./db";

// Geliştirici API anahtarları. Anahtar yalnızca üretildiği an gösterilir;
// DB'de sadece sha256 hash'i + gösterim prefix'i saklanır.

export function generateApiKey() {
  const raw = "pk_live_" + randomBytes(24).toString("base64url");
  const hash = createHash("sha256").update(raw).digest("hex");
  const prefix = raw.slice(0, 16); // pk_live_ + 8 char
  return { raw, hash, prefix };
}

export function hashKey(raw: string) {
  return createHash("sha256").update(raw).digest("hex");
}

/** Authorization: Bearer <key> doğrula → ait olduğu brand'i döndür. */
export async function authenticateApiKey(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const m = auth.match(/^Bearer\s+(.+)$/i);
  if (!m) return null;
  const raw = m[1].trim();
  const hash = hashKey(raw);
  const key = await prisma.apiKey.findFirst({
    where: { hash, revoked: false },
    include: { brand: true },
  });
  if (!key) return null;
  // last used (await etmeden fire-and-forget)
  prisma.apiKey
    .update({ where: { id: key.id }, data: { lastUsedAt: new Date() } })
    .catch(() => {});
  const scopes = JSON.parse(key.scopes || "[]") as string[];
  return { brand: key.brand, keyId: key.id, scopes };
}

export function hasScope(scopes: string[], needed: string) {
  return scopes.includes(needed) || scopes.includes("*");
}
