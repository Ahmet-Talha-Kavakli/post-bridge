import type { Metadata } from "next";
import { toolMetadata } from "@/lib/tools-data";
import ToolClient from "./page-client";

export const metadata: Metadata = toolMetadata("hashtag-uretici");

export default function Page() {
  return <ToolClient />;
}
