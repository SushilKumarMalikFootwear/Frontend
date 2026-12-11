"use client";
import { useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode } from "react";
import { ShoePlaceholder } from "./Logo";

// An <img> that shows the shoe placeholder (or `fallback`) when the photo
// cannot load, e.g. a removed upload. Resets when `src` changes.
export function SafeImg({ fallback, onError, ...img }: ImgHTMLAttributes<HTMLImageElement> & { fallback?: ReactNode }) {
  const [failed, setFailed] = useState<unknown>(null);
  const ref = useRef<HTMLImageElement>(null);

  // A built page's photo can fail before React is listening; catch that on mount.
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0 && el.currentSrc) setFailed(img.src);
  }, [img.src]);

  if (img.src && failed === img.src) return <>{fallback ?? <ShoePlaceholder />}</>;
  return (
    <img
      {...img}
      ref={ref}
      alt={img.alt ?? ""}
      onError={(e) => {
        setFailed(img.src);
        onError?.(e);
      }}
    />
  );
}
