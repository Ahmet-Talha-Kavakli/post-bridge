import { redirect } from "next/navigation";
import { getActiveBrand } from "@/lib/auth";
import { getPosts, getMembers } from "@/lib/queries";
import { TeamView } from "@/components/dashboard/team-view";

export default async function TeamPage() {
  const brand = await getActiveBrand();
  if (!brand) redirect("/dashboard/onboarding");

  const [posts, members] = await Promise.all([
    getPosts(brand.id),
    getMembers(brand.id),
  ]);
  const queue = posts.filter((p) => p.status === "needs_approval");

  return <TeamView queue={queue} members={members} />;
}
