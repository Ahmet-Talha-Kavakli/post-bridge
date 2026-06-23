import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getPosts } from "@/lib/queries";
import { EvergreenView } from "@/components/dashboard/evergreen-view";

export default async function EvergreenPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const posts = await getPosts(brand.id);

  // En iyi geçmiş gönderiler = yayınlanmış, etkileşime (beğeni) göre sıralı.
  const pool = posts
    .filter((p) => p.status === "published")
    .sort((a, b) => b.likes - a.likes);

  return <EvergreenView pool={pool} />;
}
