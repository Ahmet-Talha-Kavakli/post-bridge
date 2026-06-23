import { redirect } from "next/navigation";
import { Sidebar } from "@/components/dashboard/sidebar";
import { CommandPalette } from "@/components/dashboard/command-palette";
import { ToastProvider } from "@/components/ds/toast";
import { getCurrentUser } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/giris");

  return (
    <ToastProvider>
      <div className="flex h-screen overflow-hidden bg-[var(--ds-bg)]">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto scroll-clean">
          {children}
        </div>
        <CommandPalette />
      </div>
    </ToastProvider>
  );
}
