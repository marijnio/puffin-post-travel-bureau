"use client";

import { useMemo, useState } from "react";
import { APIProvider, AdvancedMarker, Map, Pin } from "@vis.gl/react-google-maps";
import { ExternalLink, MapPin, Star } from "lucide-react";
import {
  PIN_CATEGORY_META,
  type PinCategory,
  type TripPinDTO,
} from "@/lib/schemas";

interface TripMapProps {
  tripTitle: string;
  centerLat: number;
  centerLng: number;
  pins: TripPinDTO[];
  hasBrowserMapsKey: boolean;
}

const VINTAGE_MAP_STYLES = [
  { elementType: "geometry", stylers: [{ color: "#f4efe0" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#4c433d" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#a8d2cf" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#d5e4cc" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#ecc98a" }] },
  { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: "#fbf6ea" }] },
];

export function TripMap({
  tripTitle,
  centerLat,
  centerLng,
  pins,
  hasBrowserMapsKey,
}: TripMapProps) {
  const [selectedPinId, setSelectedPinId] = useState<string | null>(
    pins[0]?.id ?? null
  );
  const [activeCategory, setActiveCategory] = useState<PinCategory | "all">("all");

  const browserKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() || "";
  const canRenderLiveMap = hasBrowserMapsKey && browserKey.length > 0;

  const visiblePins = useMemo(
    () =>
      activeCategory === "all"
        ? pins
        : pins.filter((p) => p.category === activeCategory),
    [pins, activeCategory]
  );

  const selectedPin =
    visiblePins.find((p) => p.id === selectedPinId) ?? visiblePins[0] ?? null;

  return (
    <div className="space-y-3">
      {/* Category Legend Filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
            activeCategory === "all"
              ? "border-ink bg-ink text-parchment"
              : "border-ink/20 bg-parchment text-ink-muted hover:border-ink"
          }`}
        >
          All Pins ({pins.length})
        </button>
        {(Object.keys(PIN_CATEGORY_META) as PinCategory[]).map((cat) => {
          const meta = PIN_CATEGORY_META[cat];
          const count = pins.filter((p) => p.category === cat).length;
          if (count === 0) return null;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                activeCategory === cat
                  ? "border-ink bg-parchment text-ink shadow-[0_2px_0_rgba(44,38,35,0.15)]"
                  : "border-ink/20 bg-cream text-ink-muted hover:bg-parchment"
              }`}
            >
              <span
                className="inline-block h-2.5 w-2.5 rounded-full border border-ink"
                style={{ backgroundColor: meta.color }}
              />
              {meta.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Live Google Map OR Charming Postal Fallback Card */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-3">
        <div className="rounded-2xl border-2 border-ink overflow-hidden bg-teal-soft min-h-[300px] relative shadow-[3px_3px_0_rgba(44,38,35,0.12)]">
          {canRenderLiveMap ? (
            <APIProvider apiKey={browserKey}>
              <Map
                defaultCenter={{ lat: centerLat, lng: centerLng }}
                defaultZoom={9}
                mapId={process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID"}
                gestureHandling="cooperative"
                disableDefaultUI={false}
                styles={VINTAGE_MAP_STYLES}
                className="w-full h-[320px]"
              >
                {visiblePins.map((pin) => {
                  const meta = PIN_CATEGORY_META[pin.category];
                  return (
                    <AdvancedMarker
                      key={pin.id}
                      position={{ lat: pin.lat, lng: pin.lng }}
                      onClick={() => setSelectedPinId(pin.id)}
                      title={pin.name}
                    >
                      <Pin
                        background={meta.color}
                        borderColor="#2C2623"
                        glyphColor="#FFFDF7"
                      />
                    </AdvancedMarker>
                  );
                })}
              </Map>
            </APIProvider>
          ) : (
            <div className="flex h-full min-h-[300px] flex-col justify-between p-5 bg-[radial-gradient(circle_at_25%_20%,rgba(232,180,76,0.22),transparent_45%),radial-gradient(circle_at_80%_75%,rgba(31,122,122,0.18),transparent_48%),#F4EFE0]">
              <div className="flex items-start justify-between gap-2">
                <div className="rounded-xl border-2 border-ink bg-parchment px-3 py-1.5 shadow-[2px_2px_0_rgba(44,38,35,0.12)]">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-coral font-semibold">
                    Bureau Postal Sketch Map
                  </p>
                  <p className="font-display text-sm font-semibold text-ink">
                    {tripTitle}
                  </p>
                </div>
                <span className="rounded-full border border-ink/25 bg-parchment/90 px-2.5 py-1 font-mono text-[10px] text-ink-muted">
                  {centerLat.toFixed(2)}°N, {centerLng.toFixed(2)}°E
                </span>
              </div>

              {/* Stylized proportional pin canvas for offline/no-key viewing */}
              <div className="my-4 relative h-40 rounded-xl border border-dashed border-ink/25 bg-parchment/55 overflow-hidden">
                <svg className="absolute inset-0 w-full h-full opacity-25" viewBox="0 0 400 160">
                  <path d="M-10 95 Q110 40 210 90 T420 65" stroke="#1F7A7A" strokeWidth="14" fill="none" />
                  <path d="M0 128 Q160 110 300 140 T410 115" stroke="#7FA68A" strokeWidth="2.5" strokeDasharray="6 6" fill="none" />
                </svg>
                {visiblePins.map((pin) => {
                  const lats = visiblePins.map((p) => p.lat);
                  const lngs = visiblePins.map((p) => p.lng);
                  const minLat = Math.min(...lats) - 0.06;
                  const maxLat = Math.max(...lats) + 0.06;
                  const minLng = Math.min(...lngs) - 0.08;
                  const maxLng = Math.max(...lngs) + 0.08;
                  const leftPct = 12 + ((pin.lng - minLng) / Math.max(0.01, maxLng - minLng)) * 76;
                  const topPct = 16 + ((maxLat - pin.lat) / Math.max(0.01, maxLat - minLat)) * 68;
                  const meta = PIN_CATEGORY_META[pin.category];
                  const isSel = selectedPin?.id === pin.id;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setSelectedPinId(pin.id)}
                      style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full border-2 border-ink px-2 py-0.5 text-[10px] font-bold text-parchment transition-transform cursor-pointer ${
                        isSel ? "scale-115 z-20 shadow-[2px_3px_0_#2C2623]" : "z-10 opacity-90 hover:scale-105"
                      }`}
                      title={pin.name}
                    >
                      <span
                        className="absolute inset-0 rounded-full -z-10"
                        style={{ backgroundColor: meta.color }}
                      />
                      <MapPin className="w-2.5 h-2.5" />
                      <span>{meta.short}</span>
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] leading-relaxed text-ink-muted bg-parchment/85 border border-ink/15 rounded-xl px-3 py-2">
                Add <code className="font-mono text-teal-dark">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> in{" "}
                <code className="font-mono text-teal-dark">.env.local</code> for the live interactive Google Map.
                All direct &ldquo;Open in Google Maps&rdquo; pin links work right now →
              </p>
            </div>
          )}
        </div>

        {/* Matching Pin Cards */}
        <div className="max-h-[320px] overflow-y-auto space-y-2 pr-1">
          {visiblePins.map((pin) => {
            const meta = PIN_CATEGORY_META[pin.category];
            const isSelected = selectedPin?.id === pin.id;
            const mapsHref =
              pin.googleMapsUri ||
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${pin.lat},${pin.lng}`)}`;
            return (
              <div
                key={pin.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedPinId(pin.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedPinId(pin.id);
                  }
                }}
                className={`rounded-xl border-2 p-3 transition-all cursor-pointer ${
                  isSelected
                    ? "border-ink bg-parchment shadow-[3px_3px_0_rgba(44,38,35,0.16)]"
                    : "border-ink/15 bg-cream/80 hover:border-ink/40"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-parchment"
                      style={{ backgroundColor: meta.color }}
                    >
                      {meta.label}
                    </span>
                    <h4 className="mt-1 font-display text-sm font-semibold text-ink">
                      {pin.name}
                    </h4>
                  </div>
                  {pin.rating && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-mustard-soft border border-mustard px-2 py-0.5 font-mono text-[11px] font-semibold text-ink shrink-0">
                      <Star className="w-3 h-3 fill-mustard text-mustard" />
                      {pin.rating.toFixed(1)}
                    </span>
                  )}
                </div>

                {pin.description && (
                  <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                    {pin.description}
                  </p>
                )}

                <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate text-ink-faint">
                    {pin.address || `${pin.lat.toFixed(3)}, ${pin.lng.toFixed(3)}`}
                  </span>
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 font-semibold text-teal-dark hover:text-coral shrink-0"
                  >
                    Maps
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
