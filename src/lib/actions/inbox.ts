"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireBrand } from "@/lib/queries";

export async function markRead(threadId: string) {
  await requireBrand();
  await prisma.inboxThread.update({ where: { id: threadId }, data: { unread: false } });
  revalidatePath("/dashboard/inbox");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function replyToThread(threadId: string, text: string) {
  await requireBrand();
  await prisma.inboxMessage.create({ data: { threadId, fromMe: true, text } });
  await prisma.inboxThread.update({
    where: { id: threadId },
    data: { unread: false, status: "done" },
  });
  revalidatePath("/dashboard/inbox");
  return { ok: true };
}

export async function markAllRead(brandIdIgnored?: string) {
  const brand = await requireBrand();
  await prisma.inboxThread.updateMany({
    where: { brandId: brand.id, unread: true },
    data: { unread: false },
  });
  revalidatePath("/dashboard/inbox");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function setThreadStatus(threadId: string, status: "open" | "done") {
  await requireBrand();
  await prisma.inboxThread.update({ where: { id: threadId }, data: { status } });
  revalidatePath("/dashboard/inbox");
  return { ok: true };
}
