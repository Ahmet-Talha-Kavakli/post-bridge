import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { BrandKitView } from "@/components/dashboard/brand-kit-view";

const DEFAULT_PALETTE = ["#1d1d1f", "#c8b89e", "#0071e3", "#e8943a", "#f5f5f7"];
const DEFAULT_FONTS = { heading: "Playfair Display", body: "Inter" };

export default async function BrandKitPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  let colors: string[] = [];
  try {
    const parsed = JSON.parse(brand.colors || "[]");
    if (Array.isArray(parsed)) colors = parsed.filter((c): c is string => typeof c === "string");
  } catch {
    colors = [];
  }
  if (colors.length === 0) colors = DEFAULT_PALETTE;

  let fonts = DEFAULT_FONTS;
  try {
    const parsed = JSON.parse(brand.fonts || "{}");
    if (parsed && typeof parsed.heading === "string" && typeof parsed.body === "string") {
      fonts = { heading: parsed.heading, body: parsed.body };
    }
  } catch {
    fonts = DEFAULT_FONTS;
  }

  return (
    <BrandKitView
      name={brand.name}
      tagline={brand.tagline ?? ""}
      colors={colors}
      logoUrl={brand.logoUrl ?? null}
      fonts={fonts}
    />
  );
}
