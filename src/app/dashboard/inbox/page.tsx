import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getInbox, getBrandVoice, getSavedReplies } from "@/lib/queries";
import { InboxView } from "@/components/dashboard/inbox-view";

export default async function InboxPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const [inbox, voice, savedReplies] = await Promise.all([
    getInbox(brand.id),
    getBrandVoice(brand.id),
    getSavedReplies(brand.id),
  ]);

  return (
    <InboxView threads={inbox} brandKeywords={voice.keywords} savedReplies={savedReplies} />
  );
}
