"use client";

import React, { useEffect, useRef } from "react";
import type * as LeafletTypes from "leaflet";
import "leaflet/dist/leaflet.css";
import { Navigation } from "lucide-react";

interface MapViewProps {
  lat?: number | null;
  lng?: number | null;
  title: string;
  subtitle?: string;
}

export function MapView({ lat, lng, title, subtitle }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletTypes.Map | null>(null);
  const markerRef = useRef<LeafletTypes.CircleMarker | null>(null);
  const leafletRef = useRef<typeof LeafletTypes | null>(null);

  const hasCoords =
    typeof lat === "number" &&
    typeof lng === "number" &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng);

  // Default center: Kenya
  const targetLat = hasCoords ? lat : -0.0236;
  const targetLng = hasCoords ? lng : 37.9062;
  const targetZoom = hasCoords ? 12 : 6;

  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      if (!containerRef.current || mapRef.current) return;

      const mod = await import("leaflet");
      const L = mod.default ?? mod;
      if (cancelled || !containerRef.current) return;

      leafletRef.current = L;

      const map = L.map(containerRef.current, {
        center: [targetLat, targetLng],
        zoom: targetZoom,
        zoomControl: true,
        scrollWheelZoom: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 18,
      }).addTo(map);

      const marker = L.circleMarker([targetLat, targetLng], {
        radius: hasCoords ? 8 : 5,
        color: "#BB0000",
        weight: 2,
        fillColor: "#006600",
        fillOpacity: 0.85,
      }).addTo(map);

      marker.bindPopup(
        `<strong>${title}</strong>${subtitle ? `<br/><span>${subtitle}</span>` : ""}`
      );

      mapRef.current = map;
      markerRef.current = marker;
    }

    initMap();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;
    mapRef.current.setView([targetLat, targetLng], targetZoom, { animate: true });
    markerRef.current
      .setLatLng([targetLat, targetLng])
      .setRadius(hasCoords ? 8 : 5)
      .bindPopup(
        `<strong>${title}</strong>${subtitle ? `<br/><span>${subtitle}</span>` : ""}`
      );
  }, [targetLat, targetLng, targetZoom, hasCoords, title, subtitle]);

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden flex flex-col">
      <div className="px-3.5 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
            {title}
          </div>
          {subtitle && (
            <div className="text-xs text-[var(--text-muted)] truncate">{subtitle}</div>
          )}
        </div>
        {hasCoords ? (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-mono text-[var(--text-secondary)] shrink-0">
            <Navigation className="w-3 h-3 text-[#006600]" />
            {targetLat.toFixed(4)}, {targetLng.toFixed(4)}
          </span>
        ) : (
          <span className="text-xs text-[var(--text-muted)] shrink-0">Kenya Overview</span>
        )}
      </div>

      <div ref={containerRef} className="w-full h-[270px] z-0" />
    </div>
  );
}

export default MapView;