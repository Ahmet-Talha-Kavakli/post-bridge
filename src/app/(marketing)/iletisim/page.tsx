import type { Metadata } from "next";
import IletisimClient from "./page-client";

export const metadata: Metadata = {
  title: "İletişim — Bize ulaş | Postly",
  description:
    "Soru, geri bildirim ya da iş birliği için Postly ekibine yaz. E-posta, canlı destek ve sık sorulan sorulara buradan ulaş.",
};

export default function Page() {
  return <IletisimClient />;
}
