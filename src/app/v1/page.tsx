import type { Metadata } from "next";
import HomeView from "@/components/HomeView";

export const metadata: Metadata = {
  title: "v1 – Names only",
  description:
    "Kenya Data API v1: counties, constituencies and wards as nested JSON, without coordinates. Still available at /api/areas and /api/v1/areas.",
  alternates: { canonical: "/v1" },
};

export default function Page() {
  return <HomeView version="v1" />;
}