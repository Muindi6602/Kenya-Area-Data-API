"use client";

import { useEffect, useRef } from "react";
import type * as LeafletType from "leaflet";

interface AreaMapProps {
  lat: number;
  lng: number;
  label: string;
  subtitle?: string;
  zoom?: number;
}

export default function AreaMap({
  lat,
  lng,
  label,
  subtitle,
  zoom = 10,
}: AreaMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletType.Map | null>(null);
  const markerRef = useRef<LeafletType.Marker | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!containerRef.current) return;
      const L = await import("leaflet");

      if (!isMounted || !containerRef.current) return;

      if (!mapRef.current) {
        const map = L.map(containerRef.current, {
          center: [lat, lng],
          zoom,
          zoomControl: true,
          scrollWheelZoom: false,
        });

        L.tileLayer(
          "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
          {
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
            subdomains: "abcd",
            maxZoom: 19,
          }
        ).addTo(map);

        mapRef.current = map;
      }

      const map = mapRef.current;
      map.flyTo([lat, lng], zoom, { duration: 0.85 });

      const customIcon = L.divIcon({
        className: "custom-kenya-pin",
        html: `
          <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
            <span style="position:absolute;width:24px;height:24px;border-radius:9999px;background:rgba(16,185,129,0.35);animation:ping 1.8s cubic-bezier(0,0,0.2,1) infinite;"></span>
            <span style="position:relative;width:12px;height:12px;border-radius:9999px;background:#10b981;border:2px solid #ffffff;box-shadow:0 0 12px #10b981;"></span>
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      if (markerRef.current) {
        markerRef.current.remove();
      }

      const marker = L.marker([lat, lng], { icon: customIcon }).addTo(map);
      marker
        .bindPopup(
          `<div style="font-size:12px;line-height:1.4;">
            <strong style="color:#34d399;display:block;">${label}</strong>
            ${subtitle ? `<span style="color:#94a3b8;font-size:11px;">${subtitle}</span><br/>` : ""}
            <code style="color:#e2e8f0;font-size:10px;">${lat.toFixed(5)}, ${lng.toFixed(5)}</code>
          </div>`
        )
        .openPopup();

      markerRef.current = marker;
    }

    initMap();

    return () => {
      isMounted = false;
    };
  }, [lat, lng, label, subtitle, zoom]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative w-full h-75 sm:h-85 rounded-xl overflow-hidden border border-slate-800 bg-[#0b1120]">
      <div ref={containerRef} className="w-full h-full z-10" />
      <div className="absolute bottom-2.5 left-2.5 z-20 pointer-events-none px-2.5 py-1 rounded-md bg-slate-950/85 border border-slate-800 text-[11px] font-mono text-slate-300">
        GPS: {lat.toFixed(5)}, {lng.toFixed(5)}
      </div>
    </div>
  );
}