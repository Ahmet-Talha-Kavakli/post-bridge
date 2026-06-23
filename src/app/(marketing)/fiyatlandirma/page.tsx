import type { Metadata } from "next";
import FiyatlandirmaClient from "./page-client";

export const metadata: Metadata = {
  title: "Fiyatlandırma — Ücretsiz başla | Postly",
  description:
    "Postly'nin esnek planları: ücretsiz başlangıç, yaratıcılar ve ajanslar için aylık ya da yıllık planlar. Kredi kartı gerekmez, dilediğin an iptal et.",
};

export default function Page() {
  return <FiyatlandirmaClient />;
}
