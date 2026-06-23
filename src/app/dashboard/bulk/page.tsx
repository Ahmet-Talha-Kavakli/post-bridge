import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getFeeds, getAccounts, getCategories } from "@/lib/queries";
import { BulkView } from "@/components/dashboard/bulk-view";

export default async function BulkPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const [feeds, accounts, categories] = await Promise.all([
    getFeeds(brand.id),
    getAccounts(brand.id),
    getCategories(brand.id),
  ]);

  return <BulkView feeds={feeds} accounts={accounts} categories={categories} />;
}
