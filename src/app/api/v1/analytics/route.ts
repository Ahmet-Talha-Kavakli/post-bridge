import { NextResponse } from "next/server";
import { withApiAuth } from "@/lib/api-runtime";
import { getStats } from "@/lib/queries";

// GET /api/v1/analytics — özet metrikler.
export async function GET(req: Request) {
  return withApiAuth(req, "read", async ({ brandId }) => {
    const s = await getStats(brandId);
    return NextResponse.json({
      data: {
        followers: s.followers,
        total_reach: s.totalReach,
        engagement_rate: Number(s.engagementRate.toFixed(2)),
        published: s.publishedCount,
        scheduled: s.scheduled,
        accounts: s.accounts,
      },
    });
  });
}
