import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getAccounts, getAccountGroups } from "@/lib/queries";
import { AccountsView } from "@/components/dashboard/accounts-view";

export default async function AccountsPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const [accounts, groups] = await Promise.all([
    getAccounts(brand.id),
    getAccountGroups(brand.id),
  ]);

  return <AccountsView accounts={accounts} groups={groups} />;
}
