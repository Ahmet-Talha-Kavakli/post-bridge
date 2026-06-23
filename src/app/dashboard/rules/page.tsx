import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getRules } from "@/lib/queries";
import { RulesView } from "@/components/dashboard/rules-view";

export default async function RulesPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const rules = await getRules(brand.id);

  return <RulesView rules={rules} />;
}
