import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getGoals } from "@/lib/queries";
import { GoalsView } from "@/components/dashboard/goals-view";

export default async function GoalsPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const goals = await getGoals(brand.id);

  return <GoalsView goals={goals} />;
}
