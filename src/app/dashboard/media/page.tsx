import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getMedia } from "@/lib/queries";
import { MediaView } from "@/components/dashboard/media-view";

export default async function MediaPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");
  const media = await getMedia(brand.id);
  return <MediaView media={media} />;
}
