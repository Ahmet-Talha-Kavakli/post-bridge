import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getCampaigns } from "@/lib/queries";
import { CampaignsView } from "@/components/dashboard/campaigns-view";

export default async function CampaignsPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const campaigns = await getCampaigns(brand.id);

  return <CampaignsView campaigns={campaigns} />;
}
