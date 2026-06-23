"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireBrand } from "@/lib/queries";
import { getPublishProvider, type Platform } from "@/lib/publish";

/* ---------------- Kurallar ---------------- */
export async function createRule(input: {
  name: string;
  trigger: { type: string; params: Record<string, unknown> };
  action: { type: string; params: Record<string, unknown> };
}) {
  const brand = await requireBrand();
  await prisma.rule.create({
    data: {
      brandId: brand.id,
      name: input.name,
      trigger: JSON.stringify(input.trigger),
      action: JSON.stringify(input.action),
      enabled: true,
    },
  });
  revalidatePath("/dashboard/rules");
  return { ok: true };
}

export async function toggleRule(id: string, enabled: boolean) {
  await requireBrand();
  await prisma.rule.update({ where: { id }, data: { enabled } });
  revalidatePath("/dashboard/rules");
  return { ok: true };
}

export async function deleteRule(id: string) {
  await requireBrand();
  await prisma.rule.delete({ where: { id } });
  revalidatePath("/dashboard/rules");
  return { ok: true };
}

/* ---------------- Hesap bağlama ---------------- */
export async function connectAccount(platform: string, handle?: string) {
  const brand = await requireBrand();
  const provider = getPublishProvider();
  const result = await provider.connect(platform as Platform, handle);

  if (result.authUrl) {
    // gerçek sağlayıcı: OAuth'a yönlendir
    return { ok: true, authUrl: result.authUrl };
  }
  if (result.account) {
    await prisma.socialAccount.create({
      data: {
        brandId: brand.id,
        platform,
        handle: result.account.handle,
        displayName: result.account.displayName,
        followers: result.account.followers,
        provider: provider.name,
        providerAccountId: result.account.providerAccountId,
        status: "ok",
      },
    });
    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/onboarding");
    return { ok: true };
  }
  return { ok: false, error: "Bağlantı başlatılamadı" };
}

export async function disconnectAccount(id: string) {
  await requireBrand();
  await prisma.socialAccount.delete({ where: { id } });
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/accounts");
  return { ok: true };
}

/** Hesabı yeniden yetkilendir (mock: durumu 'ok' yap, token süresini uzat). */
export async function refreshAccount(id: string) {
  await requireBrand();
  await prisma.socialAccount.update({
    where: { id },
    data: { status: "ok", tokenExpiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) },
  });
  revalidatePath("/dashboard/accounts");
  revalidatePath("/dashboard/settings");
  return { ok: true };
}

export async function setAccountGroup(accountId: string, groupId: string | null) {
  await requireBrand();
  await prisma.socialAccount.update({ where: { id: accountId }, data: { groupId } });
  revalidatePath("/dashboard/accounts");
  return { ok: true };
}

/* ---------------- Hesap grupları (kategoriler) ---------------- */
export async function createAccountGroup(name: string, color?: string) {
  const brand = await requireBrand();
  await prisma.accountGroup.create({
    data: { brandId: brand.id, name, color: color ?? "#0071e3" },
  });
  revalidatePath("/dashboard/accounts");
  return { ok: true };
}

export async function deleteAccountGroup(id: string) {
  await requireBrand();
  await prisma.accountGroup.delete({ where: { id } });
  revalidatePath("/dashboard/accounts");
  return { ok: true };
}

/* ---------------- Ekip üyeleri ---------------- */
export async function inviteMember(name: string, email: string, role: string) {
  const brand = await requireBrand();
  if (!/.+@.+\..+/.test(email)) return { ok: false, error: "Geçerli bir e-posta gir." };
  await prisma.member.create({
    data: { brandId: brand.id, name: name || email.split("@")[0], email, role, status: "invited" },
  });
  revalidatePath("/dashboard/team");
  return { ok: true };
}

export async function updateMemberRole(id: string, role: string) {
  await requireBrand();
  await prisma.member.update({ where: { id }, data: { role } });
  revalidatePath("/dashboard/team");
  return { ok: true };
}

export async function removeMember(id: string) {
  await requireBrand();
  await prisma.member.delete({ where: { id } });
  revalidatePath("/dashboard/team");
  return { ok: true };
}

/* ---------------- Hedefler ---------------- */
export async function createGoal(input: {
  metric: string;
  label: string;
  target: number;
  current: number;
  deadline: string;
}) {
  const brand = await requireBrand();
  await prisma.goal.create({
    data: {
      brandId: brand.id,
      metric: input.metric,
      label: input.label,
      target: input.target,
      current: input.current,
      deadline: new Date(input.deadline),
    },
  });
  revalidatePath("/dashboard/goals");
  return { ok: true };
}

export async function deleteGoal(id: string) {
  await requireBrand();
  await prisma.goal.delete({ where: { id } });
  revalidatePath("/dashboard/goals");
  return { ok: true };
}

/* ---------------- Kampanyalar ---------------- */
export async function createCampaign(input: {
  name: string;
  goal?: string;
  startAt: string;
  endAt: string;
  color?: string;
}) {
  const brand = await requireBrand();
  const c = await prisma.campaign.create({
    data: {
      brandId: brand.id,
      name: input.name,
      goal: input.goal ?? null,
      startAt: new Date(input.startAt),
      endAt: new Date(input.endAt),
      color: input.color ?? "#0071e3",
    },
  });
  revalidatePath("/dashboard/campaigns");
  return { ok: true, id: c.id };
}

export async function deleteCampaign(id: string) {
  await requireBrand();
  await prisma.campaign.delete({ where: { id } });
  revalidatePath("/dashboard/campaigns");
  return { ok: true };
}

/* ---------------- Marka ayarları / sesi ---------------- */
export async function updateBrand(input: {
  name?: string;
  handle?: string;
  tagline?: string;
  colors?: string[];
  logoUrl?: string | null;
  fonts?: { heading: string; body: string };
}) {
  const brand = await requireBrand();
  await prisma.brand.update({
    where: { id: brand.id },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.handle !== undefined ? { handle: input.handle } : {}),
      ...(input.tagline !== undefined ? { tagline: input.tagline } : {}),
      ...(input.colors !== undefined ? { colors: JSON.stringify(input.colors) } : {}),
      ...(input.logoUrl !== undefined ? { logoUrl: input.logoUrl } : {}),
      ...(input.fonts !== undefined ? { fonts: JSON.stringify(input.fonts) } : {}),
    },
  });
  revalidatePath("/dashboard/brand-kit");
  revalidatePath("/dashboard/settings");
  return { ok: true };
}

export async function updateBrandVoice(voice: {
  traits: { label: string; value: number; left: string; right: string }[];
  keywords: string[];
  avoid: string[];
}) {
  const brand = await requireBrand();
  await prisma.brand.update({
    where: { id: brand.id },
    data: { voice: JSON.stringify(voice) },
  });
  revalidatePath("/dashboard/brand-voice");
  return { ok: true };
}

/* ---------------- Medya ---------------- */
export async function addMediaItem(input: {
  url: string;
  name: string;
  type?: string;
  tags?: string[];
  folder?: string | null;
}) {
  const brand = await requireBrand();
  await prisma.media.create({
    data: {
      brandId: brand.id,
      url: input.url,
      name: input.name,
      type: input.type ?? "image",
      tags: JSON.stringify(input.tags ?? []),
      folder: input.folder ?? null,
    },
  });
  revalidatePath("/dashboard/media");
  return { ok: true };
}

export async function deleteMediaItem(id: string) {
  await requireBrand();
  await prisma.media.delete({ where: { id } });
  revalidatePath("/dashboard/media");
  return { ok: true };
}
