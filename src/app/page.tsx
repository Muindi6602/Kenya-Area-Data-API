import { Hero } from "@/components/Hero";
import { LivePlayground } from "@/components/LivePlayground";
import { ApiDocs } from "@/components/ApiDocs";
import { SiteFooter } from "@/components/SiteFooter";

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 space-y-10">
      <Hero />
      <LivePlayground />
      <ApiDocs />
      <SiteFooter />
    </div>
  );
}