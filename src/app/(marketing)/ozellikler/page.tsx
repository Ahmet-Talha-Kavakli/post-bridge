import type { Metadata } from "next";
import OzelliklerClient from "./page-client";

export const metadata: Metadata = {
  title: "Özellikler — Tek panelden 9 platform | Postly",
  description:
    "İçeriği bir kez üret, 9 platforma uyarla; takvim, AI composer, birleşik gelen kutusu ve analitikle tüm sosyal medyanı tek yerden yönet.",
};

export default function Page() {
  return <OzelliklerClient />;
}
