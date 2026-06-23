"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireBrand } from "@/lib/queries";

/* ---------------- Zaman slotları (kuyruk) ---------------- */
export async function createTimeSlot(weekday: number, hour: number, minute: number, categoryId?: string | null) {
  const brand = await requireBrand();
  await prisma.timeSlot.create({
    data: { brandId: brand.id, weekday, hour, minute, categoryId: categoryId ?? null },
  });
  revalidatePath("/dashboard/queue");
  return { ok: true };
}

export async function deleteTimeSlot(id: string) {
  await requireBrand();
  await prisma.timeSlot.delete({ where: { id } });
  revalidatePath("/dashboard/queue");
  return { ok: true };
}

/** Bir gönderiyi sıradaki boş slota at (kuyruğa ekle). */
export async function addToQueue(postId: string) {
  const brand = await requireBrand();
  const slots = await prisma.timeSlot.findMany({
    where: { brandId: brand.id },
    orderBy: [{ weekday: "asc" }, { hour: "asc" }, { minute: "asc" }],
  });
  if (slots.length === 0) return { ok: false, error: "Önce bir yayın saati ekle." };

  // sıradaki boş slot tarihini bul (şimdiden ileriye)
  const next = nextSlotDate(slots.map((s) => ({ weekday: s.weekday, hour: s.hour, minute: s.minute })));
  await prisma.post.update({
    where: { id: postId },
    data: { status: "scheduled", scheduledAt: next },
  });
  revalidatePath("/dashboard/queue");
  revalidatePath("/dashboard/calendar");
  return { ok: true, scheduledAt: next.toISOString() };
}

/** Verilen slotlardan, referans tarihten sonraki en yakın olanı döndürür. */
function nextSlotDate(slots: { weekday: number; hour: number; minute: number }[], from = new Date("2026-06-19T09:00:00")) {
  let best: Date | null = null;
  for (let d = 0; d < 14; d++) {
    const day = new Date(from);
    day.setDate(day.getDate() + d);
    const wd = day.getDay();
    for (const s of slots) {
      if (s.weekday !== wd) continue;
      const cand = new Date(day);
      cand.setHours(s.hour, s.minute, 0, 0);
      if (cand > from && (!best || cand < best)) best = cand;
    }
    if (best) break;
  }
  return best ?? new Date(from.getTime() + 24 * 60 * 60 * 1000);
}

/* ---------------- İçerik kategorileri ---------------- */
export async function createCategory(name: string, color?: string) {
  const brand = await requireBrand();
  await prisma.category.create({ data: { brandId: brand.id, name, color: color ?? "#0071e3" } });
  revalidatePath("/dashboard/queue");
  return { ok: true };
}

export async function deleteCategory(id: string) {
  await requireBrand();
  await prisma.category.delete({ where: { id } });
  revalidatePath("/dashboard/queue");
  return { ok: true };
}

/* ---------------- RSS beslemeleri ---------------- */
export async function createFeed(url: string, name: string, mode: string) {
  const brand = await requireBrand();
  if (!/^https?:\/\//.test(url)) return { ok: false, error: "Geçerli bir URL gir." };
  await prisma.rssFeed.create({ data: { brandId: brand.id, url, name: name || url, mode } });
  revalidatePath("/dashboard/bulk");
  return { ok: true };
}

export async function deleteFeed(id: string) {
  await requireBrand();
  await prisma.rssFeed.delete({ where: { id } });
  revalidatePath("/dashboard/bulk");
  return { ok: true };
}

/* ---------------- Recycling süre dolumu ---------------- */
export async function setEvergreenExpiry(
  postId: string,
  input: { expiresAt?: string | null; maxShares?: number | null },
) {
  await requireBrand();
  await prisma.post.update({
    where: { id: postId },
    data: {
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
      maxShares: input.maxShares ?? null,
    },
  });
  revalidatePath("/dashboard/evergreen");
  return { ok: true };
}

/* ---------------- Toplu içe aktarma (CSV satırları) ---------------- */
export async function bulkCreatePosts(
  rows: { caption: string; scheduledAt?: string | null; accountIds?: string[] }[],
) {
  const brand = await requireBrand();
  let created = 0;
  for (const r of rows) {
    if (!r.caption?.trim()) continue;
    await prisma.post.create({
      data: {
        brandId: brand.id,
        caption: r.caption,
        status: r.scheduledAt ? "scheduled" : "draft",
        scheduledAt: r.scheduledAt ? new Date(r.scheduledAt) : null,
        targets: r.accountIds?.length
          ? { create: r.accountIds.map((id) => ({ accountId: id, status: "pending" })) }
          : undefined,
      },
    });
    created++;
  }
  revalidatePath("/dashboard/calendar");
  revalidatePath("/dashboard/queue");
  return { ok: true, created };
}
