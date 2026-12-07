export interface ImageVariant {
  image: string;
  imageOriginal?: string;
}

/** Apply only the larger publisher variants verified in docs/image-diagnostic.md. */
export function largerImageVariant(url: string, sourceId: string): ImageVariant {
  let image = url;
  if (sourceId === "bbc-business") {
    image = url.replace("/ace/standard/240/", "/ace/standard/976/");
  } else if (sourceId.startsWith("thanhnien-") || sourceId.startsWith("cafef-")) {
    image = url.replace(/\/zoom\/\d+_\d+\//, "/thumb_w/1200/");
  }
  return image === url ? { image: url } : { image, imageOriginal: url };
}
