import { Hero } from "@/components/marketing/hero";
import { PlatformStrip } from "@/components/marketing/platform-strip";
import { BentoFeatures } from "@/components/marketing/bento-features";
import { ProductShowcase } from "@/components/marketing/product-showcase";
import { Features } from "@/components/marketing/features";
import { ContentMarquee } from "@/components/marketing/content-marquee";
import { Personas } from "@/components/marketing/personas";
import { Golden } from "@/components/marketing/golden";
import { Testimonials } from "@/components/marketing/testimonials";
import { Pricing } from "@/components/marketing/pricing";
import { Faq } from "@/components/marketing/faq";
import { CtaBlock } from "@/components/marketing/cta";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <PlatformStrip />
      <BentoFeatures />
      <ProductShowcase />
      <Features />
      <ContentMarquee />
      <Personas />
      <Golden />
      <Testimonials />
      <Pricing />
      <Faq />
      <CtaBlock />
    </main>
  );
}
