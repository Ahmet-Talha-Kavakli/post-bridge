import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getPosts, getAccounts, getStats } from "@/lib/queries";
import { ReportsView } from "@/components/dashboard/reports-view";

export default async function ReportsPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const [posts, accounts, stats] = await Promise.all([
    getPosts(brand.id),
    getAccounts(brand.id),
    getStats(brand.id),
  ]);

  return (
    <ReportsView
      brandName={brand.name}
      posts={posts}
      accounts={accounts}
      stats={stats}
    />
  );
}
