"use client";
import { useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode } from "react";
import { ShoePlaceholder } from "./Logo";

// An <img> that shows the shoe placeholder (or `fallback`) when the photo
// cannot load, e.g. a removed upload. With `backupSrc` (the full photo behind a
// small card copy) that is tried first. Resets when `src` changes.
export function SafeImg({
  fallback,
  backupSrc,
  onError,
  ...img
}: ImgHTMLAttributes<HTMLImageElement> & { fallback?: ReactNode; backupSrc?: string | null }) {
  const [failed, setFailed] = useState<string[]>([]);
  const ref = useRef<HTMLImageElement>(null);
  const tries = [img.src, backupSrc].filter((s): s is string => typeof s === "string" && s !== "");
  const src = tries.find((s) => !failed.includes(s));

  // A built page's photo can fail before React is listening; catch that on mount.
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0 && el.currentSrc && src) setFailed((f) => [...f, src]);
  }, [src]);

  if (tries.length > 0 && !src) return <>{fallback ?? <ShoePlaceholder />}</>;
  return (
    <img
      {...img}
      src={src ?? img.src}
      ref={ref}
      alt={img.alt ?? ""}
      onError={(e) => {
        if (src) setFailed((f) => [...f, src]);
        onError?.(e);
      }}
    />
  );
}
