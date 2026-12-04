import { useEffect, useState } from "react";
import type { ImageSize } from "@/lib/imageQuality";

/** Measure publisher images after hydration; SSR output never depends on this hook. */
export function useImageDimensions(images: Array<string | undefined>) {
  const key = Array.from(new Set(images.filter((url): url is string => Boolean(url))))
    .sort()
    .join("\n");
  const [measurements, setMeasurements] = useState<Record<string, ImageSize | null>>({});

  useEffect(() => {
    if (!key) return;
    let active = true;

    for (const url of key.split("\n")) {
      const image = new Image();
      image.referrerPolicy = "no-referrer";
      image.onload = () => {
        if (!active) return;
        const size = { width: image.naturalWidth, height: image.naturalHeight };
        setMeasurements((current) => ({ ...current, [url]: size }));
      };
      image.onerror = () => {
        if (active) setMeasurements((current) => ({ ...current, [url]: null }));
      };
      image.src = url;
    }

    return () => {
      active = false;
    };
  }, [key]);

  return measurements;
}
