import SiteHeader from "@/components/SiteHeader";
import HomeView from "@/components/HomeView";
import SiteFooter from "@/components/SiteFooter";
import WhatsAppWidget from "@/components/WhatsAppWidget";

export default function HomePage() {
  return (
    <>
      <SiteHeader version="v2" />
      <HomeView version="v2" />
      <SiteFooter />
      <WhatsAppWidget />
    </>
  );
}