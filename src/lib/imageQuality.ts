import type { NewsItem } from "@/lib/news/types";

export interface ImageSize {
  width: number;
  height: number;
}

export type ImageMeasurements = Readonly<Record<string, ImageSize | null | undefined>>;

export const LEAD_IMAGE_MIN = { width: 720, height: 405 } as const;
export const SECONDARY_IMAGE_MIN = { width: 480, height: 270 } as const;
export const COVER_IMAGE_MIN = { width: 900, height: 506 } as const;

export function imageMeetsSlot(
  size: ImageSize | null | undefined,
  minimum: ImageSize,
): size is ImageSize {
  return Boolean(size && size.width >= minimum.width && size.height >= minimum.height);
}

/**
 * Keep the ranked lead unless its measured image is too small. In that case,
 * promote the next ranked story whose publisher image fits the large slot.
 * Unknown and failed measurements never invent a replacement.
 */
export function chooseAdequateLead(
  rankedItems: NewsItem[],
  measurements: ImageMeasurements,
  minimum: ImageSize = LEAD_IMAGE_MIN,
  canUseImage: (item: NewsItem) => boolean = () => true,
): NewsItem | undefined {
  const current = rankedItems[0];
  if (!current) return undefined;

  const hasUsableLeadImage = (item: NewsItem) => {
    if (!item.image || !canUseImage(item)) return false;
    const size = measurements[item.image];
    // Unknown dimensions are allowed while the browser is still measuring the URL.
    return !size || imageMeetsSlot(size, minimum);
  };

  if (hasUsableLeadImage(current)) return current;

  // Never leave the opening story without an image when another ranked story has one.
  return rankedItems.find(hasUsableLeadImage) ??
    rankedItems.find((item) => Boolean(item.image && canUseImage(item))) ??
    current;
}
