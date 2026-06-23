import type { Metadata } from "next";
import ApprovalReview from "@/components/approval/approval-review";

export const metadata: Metadata = {
  title: "İçerik onayı · Postly",
  description:
    "Planlanan gönderileri hesap açmadan incele, onayla veya değişiklik iste.",
  robots: { index: false, follow: false },
};

// Paylaşılabilir bağlantı (token) için örnek değer — statik üretimi besler.
export function generateStaticParams() {
  return [{ token: "mira-haziran" }];
}

export default function Page() {
  // token bu demo deneyiminde doğrudan kullanılmıyor;
  // gerçek üründe paylaşılan onay oturumunu çözmek için kullanılır.
  return <ApprovalReview />;
}
