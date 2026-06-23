import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getAccounts, getPost, getCampaigns, getHashtagGroups, getSnippets } from "@/lib/queries";
import { ComposerView } from "@/components/dashboard/composer-view";

export default async function ComposerPage({
  searchParams,
}: {
  searchParams: Promise<{ post?: string; date?: string }>;
}) {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const { post: postId, date } = await searchParams;
  const [accounts, campaigns, existing, hashtagGroups, snippets] = await Promise.all([
    getAccounts(brand.id),
    getCampaigns(brand.id),
    postId ? getPost(brand.id, postId) : Promise.resolve(null),
    getHashtagGroups(brand.id),
    getSnippets(brand.id),
  ]);

  return (
    <ComposerView
      accounts={accounts}
      campaigns={campaigns.map((c) => ({ id: c.id, name: c.name }))}
      existing={existing}
      brandHandle={brand.handle ?? "mira.studyo"}
      dateParam={date ?? null}
      hashtagGroups={hashtagGroups}
      snippets={snippets}
    />
  );
}
