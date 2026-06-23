import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getCampaigns } from "@/lib/queries";
import { CampaignDetailView } from "@/components/dashboard/campaign-detail-view";

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const campaigns = await getCampaigns(brand.id);
  const campaign = campaigns.find((c) => c.id === id);
  if (!campaign) redirect("/dashboard/campaigns");

  return <CampaignDetailView campaign={campaign} />;
}
