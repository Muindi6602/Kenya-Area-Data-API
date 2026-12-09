import SiteHeader from "@/components/SiteHeader";
import Hero from "@/components/Hero";
import ApiDocs from "@/components/ApiDocs";
import SiteFooter from "@/components/SiteFooter";
import WhatsAppWidget from "@/components/WhatsAppWidget";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <Hero />
      <ApiDocs />
      <SiteFooter />
      <WhatsAppWidget />
    </>
  );
}