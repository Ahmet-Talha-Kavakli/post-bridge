import type { Metadata } from "next";
import HakkimizdaClient from "./page-client";

export const metadata: Metadata = {
  title: "Hakkımızda — Postly'nin hikâyesi | Postly",
  description:
    "Postly'yi neden kurduğumuz, neye inandığımız ve sosyal medya yönetimini tek panele taşıma yolculuğumuz. 24 ülkede 2.400+ yaratıcının tercihi.",
};

export default function Page() {
  return <HakkimizdaClient />;
}
