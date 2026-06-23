import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { withApiAuth, apiError } from "@/lib/api-runtime";

// GET /api/v1/posts?status=scheduled — gönderileri listele.
export async function GET(req: Request) {
  return withApiAuth(req, "read", async ({ brandId }) => {
    const url = new URL(req.url);
    const status = url.searchParams.get("status") ?? undefined;
    const posts = await prisma.post.findMany({
      where: { brandId, ...(status ? { status } : {}) },
      include: { targets: { include: { account: true } } },
      orderBy: { scheduledAt: "asc" },
      take: 100,
    });
    return NextResponse.json({
      data: posts.map((p) => ({
        id: p.id,
        caption: p.caption,
        status: p.status,
        scheduled_at: p.scheduledAt?.toISOString() ?? null,
        published_at: p.publishedAt?.toISOString() ?? null,
        platforms: p.targets.map((t) => t.account.platform),
        metrics: { likes: p.likes, comments: p.comments, reach: p.reach },
      })),
    });
  });
}

// POST /api/v1/posts — yeni gönderi oluştur/zamanla.
// body: { caption, account_ids[], scheduled_at?, media_urls? }
export async function POST(req: Request) {
  return withApiAuth(req, "write", async ({ brandId }) => {
    let body: {
      caption?: string;
      account_ids?: string[];
      scheduled_at?: string;
      media_urls?: string[];
    };
    try {
      body = await req.json();
    } catch {
      return apiError(400, "invalid_json", "Geçersiz JSON gövdesi.");
    }
    if (!body.caption?.trim()) {
      return apiError(422, "validation_error", "caption alanı zorunludur.");
    }
    const accountIds = body.account_ids ?? [];
    // hesaplar bu brand'e ait mi doğrula
    const accounts = await prisma.socialAccount.findMany({
      where: { brandId, id: { in: accountIds } },
    });
    if (accountIds.length && accounts.length !== accountIds.length) {
      return apiError(422, "validation_error", "Bir veya daha fazla account_id geçersiz.");
    }

    const post = await prisma.post.create({
      data: {
        brandId,
        caption: body.caption,
        mediaUrls: JSON.stringify(body.media_urls ?? []),
        status: body.scheduled_at ? "scheduled" : "draft",
        scheduledAt: body.scheduled_at ? new Date(body.scheduled_at) : null,
        targets: {
          create: accounts.map((a) => ({ accountId: a.id, status: "pending" })),
        },
      },
    });

    return NextResponse.json(
      {
        data: {
          id: post.id,
          caption: post.caption,
          status: post.status,
          scheduled_at: post.scheduledAt?.toISOString() ?? null,
        },
      },
      { status: 201 },
    );
  });
}
