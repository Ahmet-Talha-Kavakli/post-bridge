import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getStats, getPosts } from "@/lib/queries";
import { AnalyticsView } from "@/components/dashboard/analytics-view";

export default async function AnalyticsPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const [stats, posts] = await Promise.all([
    getStats(brand.id),
    getPosts(brand.id),
  ]);

  return <AnalyticsView stats={stats} posts={posts} />;
}
