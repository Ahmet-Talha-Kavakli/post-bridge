"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireBrand } from "@/lib/queries";
import { getPublishProvider, type Platform } from "@/lib/publish";

// Çekirdek döngünün kalbi: gönderi oluştur → planla → yayınla.
// Tüm "Planla / Taslağa kaydet / Şimdi yayınla" butonları buraya bağlanır.

export interface SavePostInput {
  id?: string;
  caption: string;
  mediaUrls?: string[];
  platforms: string[]; // account id'leri
  status: "draft" | "scheduled" | "needs_approval";
  scheduledAt?: string | null;
  campaignId?: string | null;
  overrides?: Record<string, unknown>;
}

export async function savePost(input: SavePostInput) {
  const brand = await requireBrand();

  const data = {
    caption: input.caption,
    mediaUrls: JSON.stringify(input.mediaUrls ?? []),
    status: input.status,
    scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
    campaignId: input.campaignId ?? null,
    overrides: JSON.stringify(input.overrides ?? {}),
  };

  let postId: string;
  if (input.id) {
    const post = await prisma.post.update({
      where: { id: input.id },
      data,
    });
    postId = post.id;
    // hedefleri yeniden kur
    await prisma.postTarget.deleteMany({ where: { postId } });
  } else {
    const post = await prisma.post.create({
      data: { ...data, brandId: brand.id },
    });
    postId = post.id;
  }

  await prisma.postTarget.createMany({
    data: input.platforms.map((accountId) => ({
      postId,
      accountId,
      status: "pending",
    })),
  });

  // Onay gerektiren gönderiler için public token üret
  if (input.status === "needs_approval") {
    const existing = await prisma.approval.findFirst({ where: { postId } });
    if (!existing) {
      await prisma.approval.create({
        data: { postId, token: `apr_${postId.slice(0, 12)}`, decision: "pending" },
      });
    }
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/calendar");
  revalidatePath("/dashboard/composer");
  return { ok: true, postId };
}

export async function deletePost(id: string) {
  await requireBrand();
  await prisma.post.delete({ where: { id } });
  revalidatePath("/dashboard/calendar");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function reschedulePost(id: string, scheduledAt: string) {
  await requireBrand();
  await prisma.post.update({
    where: { id },
    data: { scheduledAt: new Date(scheduledAt) },
  });
  revalidatePath("/dashboard/calendar");
  return { ok: true };
}

/** Gönderiyi sağlayıcı üzerinden yayınlar (mock veya gerçek). */
export async function publishPost(id: string) {
  const brand = await requireBrand();
  const post = await prisma.post.findFirst({
    where: { id, brandId: brand.id },
    include: { targets: { include: { account: true } } },
  });
  if (!post) return { ok: false, error: "Gönderi bulunamadı" };

  const overrides = JSON.parse(post.overrides || "{}") as Record<string, string>;
  const provider = getPublishProvider();
  const results = await provider.publish({
    postId: post.id,
    mediaUrls: JSON.parse(post.mediaUrls || "[]"),
    targets: post.targets.map((t) => ({
      accountId: t.account.id,
      platform: t.account.platform as Platform,
      providerAccountId: t.account.providerAccountId,
      caption: overrides[t.account.platform] || post.caption,
    })),
  });

  // sonuçları hedeflere yaz
  for (const r of results) {
    await prisma.postTarget.updateMany({
      where: { postId: post.id, accountId: r.accountId },
      data: {
        status: r.ok ? "published" : "failed",
        remoteId: r.remoteId ?? null,
        remoteUrl: r.remoteUrl ?? null,
        error: r.error ?? null,
        publishedAt: r.ok ? new Date() : null,
      },
    });
  }

  const anyFail = results.some((r) => !r.ok);
  await prisma.post.update({
    where: { id: post.id },
    data: {
      status: anyFail ? "failed" : "published",
      publishedAt: anyFail ? null : new Date(),
      failureReason: anyFail
        ? results.find((r) => !r.ok)?.error ?? "Yayın başarısız"
        : null,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/calendar");
  return { ok: !anyFail, results };
}

export async function approvePost(id: string) {
  await requireBrand();
  await prisma.post.update({ where: { id }, data: { status: "scheduled" } });
  revalidatePath("/dashboard/team");
  revalidatePath("/dashboard");
  return { ok: true };
}

/** Bir gönderiyi evergreen havuzuna ekler/çıkarır. */
export async function toggleEvergreen(id: string, on: boolean) {
  await requireBrand();
  await prisma.post.update({ where: { id }, data: { evergreen: on } });
  revalidatePath("/dashboard/evergreen");
  return { ok: true };
}

export async function requestChanges(id: string, comment: string) {
  await requireBrand();
  await prisma.post.update({ where: { id }, data: { status: "draft" } });
  const approval = await prisma.approval.findFirst({ where: { postId: id } });
  if (approval) {
    await prisma.approval.update({
      where: { id: approval.id },
      data: { decision: "changes", comment, decidedAt: new Date() },
    });
  }
  revalidatePath("/dashboard/team");
  return { ok: true };
}
