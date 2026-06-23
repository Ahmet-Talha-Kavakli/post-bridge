import type { Metadata } from "next";
import { toolMetadata } from "@/lib/tools-data";
import ToolClient from "./page-client";

export const metadata: Metadata = toolMetadata("cta-uretici");

export default function Page() {
  return <ToolClient />;
}
