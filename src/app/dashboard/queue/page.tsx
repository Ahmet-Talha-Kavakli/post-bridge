import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getTimeSlots, getCategories, getPosts, getAccounts } from "@/lib/queries";
import { QueueView } from "@/components/dashboard/queue-view";

export default async function QueuePage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const [slots, categories, posts, accounts] = await Promise.all([
    getTimeSlots(brand.id),
    getCategories(brand.id),
    getPosts(brand.id),
    getAccounts(brand.id),
  ]);

  return (
    <QueueView
      slots={slots}
      categories={categories}
      posts={posts}
      platforms={[...new Set(accounts.map((a) => a.platform))]}
    />
  );
}
