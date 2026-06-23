import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getSavedReplies, getHashtagGroups, getSnippets } from "@/lib/queries";
import { LibraryView } from "@/components/dashboard/library-view";

export default async function LibraryPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const [savedReplies, hashtagGroups, snippets] = await Promise.all([
    getSavedReplies(brand.id),
    getHashtagGroups(brand.id),
    getSnippets(brand.id),
  ]);

  return (
    <LibraryView
      savedReplies={savedReplies}
      hashtagGroups={hashtagGroups}
      snippets={snippets}
    />
  );
}
