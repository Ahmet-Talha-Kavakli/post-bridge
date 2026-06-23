import type { Metadata } from "next";
import { toolMetadata } from "@/lib/tools-data";
import ToolClient from "./page-client";

export const metadata: Metadata = toolMetadata("ab-baslik-testi");

export default function Page() {
  return <ToolClient />;
}
