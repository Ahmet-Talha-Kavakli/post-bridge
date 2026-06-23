import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { withApiAuth } from "@/lib/api-runtime";

// GET /api/v1/accounts — bağlı sosyal hesapları listele.
export async function GET(req: Request) {
  return withApiAuth(req, "read", async ({ brandId }) => {
    const accounts = await prisma.socialAccount.findMany({
      where: { brandId },
      orderBy: { connectedAt: "asc" },
    });
    return NextResponse.json({
      data: accounts.map((a) => ({
        id: a.id,
        platform: a.platform,
        handle: a.handle,
        display_name: a.displayName,
        followers: a.followers,
        status: a.status,
        connected_at: a.connectedAt.toISOString(),
      })),
    });
  });
}
