"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser, getActiveBrand } from "@/lib/auth";

/**
 * Onboarding'i tamamla: kullanıcıyı onboarded işaretle ve (verilmişse)
 * marka adını/hedefini güncelle. Gerçek hesaplar onboarding sırasında
 * connectAccount ile zaten bağlanmış olur.
 */
export async function completeOnboarding(input?: {
  brandName?: string;
  goal?: string | null;
}) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "yetkisiz" };

  await prisma.user.update({
    where: { id: user.id },
    data: { onboarded: true },
  });

  const brand = await getActiveBrand(user.id);
  if (brand && input?.brandName && input.brandName.trim()) {
    await prisma.brand.update({
      where: { id: brand.id },
      data: { name: input.brandName.trim() },
    });
  }

  revalidatePath("/dashboard");
  return { ok: true };
}
