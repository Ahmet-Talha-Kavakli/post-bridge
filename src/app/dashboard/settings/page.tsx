import { redirect } from "next/navigation";
import { getActiveBrand, getCurrentUser } from "@/lib/auth";
import { getAccounts, getApiKeys, getWebhooks } from "@/lib/queries";
import { SettingsView } from "@/components/dashboard/settings-view";

export default async function SettingsPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const [accounts, user, apiKeys, webhooks] = await Promise.all([
    getAccounts(brand.id),
    getCurrentUser(),
    getApiKeys(brand.id),
    getWebhooks(brand.id),
  ]);

  return (
    <SettingsView
      brand={{ name: brand.name, handle: brand.handle ?? "" }}
      accounts={accounts}
      user={user ? { name: user.name, email: user.email } : null}
      apiKeys={apiKeys}
      webhooks={webhooks}
    />
  );
}
