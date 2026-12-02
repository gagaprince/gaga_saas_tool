"use client";

import { useRef, useState, type PointerEvent } from "react";
import { useI18n } from "@/i18n/locale-provider";

/** 框选区域，全部坐标为相对图片的百分比（0–100） */
export interface PercentRegion {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function RegionSelect({
  src,
  alt,
  region,
  onChange,
}: {
  src: string;
  alt: string;
  region: PercentRegion;
  onChange: (region: PercentRegion) => void;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const startRef = useRef({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const { t } = useI18n();

  const toPercent = (event: PointerEvent<HTMLDivElement>) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100)),
      y: Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100)),
    };
  };

  const handleDown = (event: PointerEvent<HTMLDivElement>) => {
    frameRef.current?.setPointerCapture(event.pointerId);
    const point = toPercent(event);
    startRef.current = point;
    onChange({ x: point.x, y: point.y, w: 0, h: 0 });
    setDragging(true);
  };

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const point = toPercent(event);
    const start = startRef.current;
    onChange({
      x: Math.min(start.x, point.x),
      y: Math.min(start.y, point.y),
      w: Math.abs(point.x - start.x),
      h: Math.abs(point.y - start.y),
    });
  };

  return (
    <div
      ref={frameRef}
      role="application"
      aria-label={t.ui.imageSelectRegion}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      className="relative inline-block max-w-full cursor-crosshair touch-none select-none"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="block max-h-96 max-w-full object-contain"
      />
      <div
        className="pointer-events-none absolute border-2 border-brand bg-brand/20"
        style={{
          left: `${region.x}%`,
          top: `${region.y}%`,
          width: `${region.w}%`,
          height: `${region.h}%`,
        }}
      />
    </div>
  );
}
