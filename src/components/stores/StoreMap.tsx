"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { StoreBranch } from "@/data/frames";

interface StoreMapProps {
  branches: StoreBranch[];
  selectedBranchId: string;
  onSelectBranch: (id: string) => void;
}

export default function StoreMap({
  branches,
  selectedBranchId,
  onSelectBranch,
}: StoreMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  // Initialize Leaflet map once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [-2.2, 108.5],
      zoom: 5,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    // Clean editorial light map tiles (CartoDB Voyager)
    L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      {
        attribution: "&copy; OpenStreetMap &copy; CARTO",
        maxZoom: 19,
      }
    ).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
  }, []);

  // Render / update custom Rann Optik logo pins whenever branches or selection changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();

    branches.forEach((branch) => {
      const isSelected = branch.id === selectedBranchId;
      const pinSize = isSelected ? 48 : 38;

      const icon = L.divIcon({
        className: "rann-logo-pin",
        iconSize: [pinSize, pinSize + 10],
        iconAnchor: [pinSize / 2, pinSize + 8],
        popupAnchor: [0, -pinSize],
        html: `
          <div style="
            display:flex;
            flex-direction:column;
            align-items:center;
            cursor:pointer;
            transform:scale(${isSelected ? 1.08 : 1});
            transition:transform 0.2s ease;
          ">
            <div style="
              width:${pinSize}px;
              height:${pinSize}px;
              border-radius:9999px;
              background:#ffffff;
              border:${isSelected ? "3px solid #0071e3" : "2.5px solid #1d1d1f"};
              box-shadow:0 6px 16px rgba(0,0,0,0.22);
              display:flex;
              align-items:center;
              justify-content:center;
              overflow:hidden;
              padding:5px;
            ">
              <img
                src="/logo-rann-optik.png"
                alt="${branch.shortName}"
                style="width:100%;height:100%;object-fit:contain;display:block;"
              />
            </div>
            <div style="
              width:0;
              height:0;
              border-left:6px solid transparent;
              border-right:6px solid transparent;
              border-top:8px solid ${isSelected ? "#0071e3" : "#1d1d1f"};
              margin-top:-1px;
            "></div>
          </div>
        `,
      });

      const marker = L.marker([branch.lat, branch.lng], { icon }).addTo(map);
      marker.bindPopup(
        `<div style="font-family:Inter,sans-serif;min-width:190px;padding:2px 0;">
          <div style="font-size:10px;font-weight:600;color:#0071e3;text-transform:uppercase;letter-spacing:0.06em;">${branch.country} • ${branch.city}</div>
          <div style="font-size:14px;font-weight:700;color:#1d1d1f;margin-top:2px;">${branch.name}</div>
          <div style="font-size:12px;color:#474747;margin-top:4px;line-height:1.4;">${branch.address}</div>
          <div style="font-size:11px;color:#707070;margin-top:4px;">${branch.hours}</div>
        </div>`
      );

      marker.on("click", () => {
        onSelectBranch(branch.id);
      });

      markersRef.current.set(branch.id, marker);
    });
  }, [branches, selectedBranchId, onSelectBranch]);

  // Smoothly fly to selected branch and open its logo pin popup
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const target = branches.find((b) => b.id === selectedBranchId);
    if (target) {
      map.flyTo([target.lat, target.lng], 13, { duration: 0.9 });
      const marker = markersRef.current.get(target.id);
      if (marker) {
        setTimeout(() => {
          marker.openPopup();
        }, 450);
      }
    }
  }, [selectedBranchId, branches]);

  return (
    <div className="relative h-full w-full min-h-[360px] lg:min-h-[680px]">
      <div ref={containerRef} className="h-full w-full z-10" />

      {/* Top-Left Overview Reset Pill */}
      <button
        type="button"
        onClick={() => {
          if (mapRef.current && branches.length > 0) {
            const bounds = L.latLngBounds(
              branches.map((b) => [b.lat, b.lng] as [number, number])
            );
            mapRef.current.fitBounds(bounds, { padding: [48, 48] });
          }
        }}
        className="absolute bottom-5 left-5 z-20 rounded-full border border-hairline bg-paper px-4 py-2 text-[12px] font-medium text-primary-ink shadow-sm hover:border-primary-ink"
      >
        Lihat Semua Pin ({branches.length} Gerai)
      </button>
    </div>
  );
}
