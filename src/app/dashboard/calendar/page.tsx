import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getPosts } from "@/lib/queries";
import { CalendarView } from "@/components/dashboard/calendar-view";

export default async function CalendarPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const posts = await getPosts(brand.id);
  return <CalendarView posts={posts} />;
}
