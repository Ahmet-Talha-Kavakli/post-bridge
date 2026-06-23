"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireBrand } from "@/lib/queries";

/* ---------------- Kayıtlı yanıtlar (inbox hazır yanıt) ---------------- */
export async function createSavedReply(title: string, text: string) {
  const brand = await requireBrand();
  if (!text.trim()) return { ok: false, error: "Metin boş olamaz." };
  await prisma.savedReply.create({
    data: { brandId: brand.id, title: title.trim() || "Yanıt", text: text.trim() },
  });
  revalidatePath("/dashboard/library");
  revalidatePath("/dashboard/inbox");
  return { ok: true };
}

export async function deleteSavedReply(id: string) {
  await requireBrand();
  await prisma.savedReply.delete({ where: { id } });
  revalidatePath("/dashboard/library");
  revalidatePath("/dashboard/inbox");
  return { ok: true };
}

/* ---------------- Hashtag grupları (composer hızlı ekleme) ---------------- */
export async function createHashtagGroup(name: string, tags: string[]) {
  const brand = await requireBrand();
  const clean = tags
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => (t.startsWith("#") ? t : `#${t}`));
  if (clean.length === 0) return { ok: false, error: "En az bir etiket gir." };
  await prisma.hashtagGroup.create({
    data: { brandId: brand.id, name: name.trim() || "Grup", tags: JSON.stringify(clean) },
  });
  revalidatePath("/dashboard/library");
  revalidatePath("/dashboard/composer");
  return { ok: true };
}

export async function deleteHashtagGroup(id: string) {
  await requireBrand();
  await prisma.hashtagGroup.delete({ where: { id } });
  revalidatePath("/dashboard/library");
  revalidatePath("/dashboard/composer");
  return { ok: true };
}

/* ---------------- Snippet'ler (composer metin parçaları) ---------------- */
export async function createSnippet(title: string, text: string) {
  const brand = await requireBrand();
  if (!text.trim()) return { ok: false, error: "Metin boş olamaz." };
  await prisma.snippet.create({
    data: { brandId: brand.id, title: title.trim() || "Snippet", text: text.trim() },
  });
  revalidatePath("/dashboard/library");
  revalidatePath("/dashboard/composer");
  return { ok: true };
}

export async function deleteSnippet(id: string) {
  await requireBrand();
  await prisma.snippet.delete({ where: { id } });
  revalidatePath("/dashboard/library");
  revalidatePath("/dashboard/composer");
  return { ok: true };
}
