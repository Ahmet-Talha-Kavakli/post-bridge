import type { Metadata } from "next";
import SssClient from "./page-client";

export const metadata: Metadata = {
  title: "Sıkça Sorulan Sorular | Postly",
  description:
    "Postly hakkında en çok merak edilenler: platformlar, yayınlama, faturalandırma, ekip & onay akışı ve güvenlik. Aradığın yanıtı ara ve bul.",
};

export default function Page() {
  return <SssClient />;
}
