"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireBrand } from "@/lib/queries";
import { generateApiKey } from "@/lib/api-keys";

/* ---------------- API anahtarları ---------------- */
export async function createApiKey(name: string, scopes: string[]) {
  const brand = await requireBrand();
  const { raw, hash, prefix } = generateApiKey();
  await prisma.apiKey.create({
    data: {
      brandId: brand.id,
      name: name || "Anahtar",
      prefix,
      hash,
      scopes: JSON.stringify(scopes.length ? scopes : ["read"]),
    },
  });
  revalidatePath("/dashboard/settings");
  // raw yalnızca BİR kez döner — kullanıcı kopyalamalı.
  return { ok: true, key: raw };
}

export async function revokeApiKey(id: string) {
  await requireBrand();
  await prisma.apiKey.update({ where: { id }, data: { revoked: true } });
  revalidatePath("/dashboard/settings");
  return { ok: true };
}

export async function deleteApiKey(id: string) {
  await requireBrand();
  await prisma.apiKey.delete({ where: { id } });
  revalidatePath("/dashboard/settings");
  return { ok: true };
}

/* ---------------- Webhook'lar ---------------- */
export async function createWebhook(url: string, events: string[]) {
  const brand = await requireBrand();
  if (!/^https?:\/\//.test(url)) return { ok: false, error: "Geçerli bir URL gir." };
  await prisma.webhook.create({
    data: {
      brandId: brand.id,
      url,
      events: JSON.stringify(events.length ? events : ["post.published"]),
      secret: "whsec_" + randomBytes(16).toString("base64url"),
    },
  });
  revalidatePath("/dashboard/settings");
  return { ok: true };
}

export async function toggleWebhook(id: string, active: boolean) {
  await requireBrand();
  await prisma.webhook.update({ where: { id }, data: { active } });
  revalidatePath("/dashboard/settings");
  return { ok: true };
}

export async function deleteWebhook(id: string) {
  await requireBrand();
  await prisma.webhook.delete({ where: { id } });
  revalidatePath("/dashboard/settings");
  return { ok: true };
}

/** Test gönderimi (mock): bir teslimat kaydı 200 ile düşer. */
export async function sendTestWebhook(id: string) {
  await requireBrand();
  await prisma.webhookDelivery.create({
    data: { webhookId: id, event: "post.published", status: 200 },
  });
  revalidatePath("/dashboard/settings");
  return { ok: true };
}
