import { describe, expect, it } from "vitest";
import { largerImageVariant } from "@/lib/news/imageVariants";

describe("verified larger publisher image variants", () => {
  it("upgrades BBC thumbnails to the verified 976px variant", () => {
    expect(
      largerImageVariant(
        "https://ichef.bbci.co.uk/ace/standard/240/news/photo.jpg",
        "bbc-business",
      ),
    ).toEqual({
      image: "https://ichef.bbci.co.uk/ace/standard/976/news/photo.jpg",
      imageOriginal: "https://ichef.bbci.co.uk/ace/standard/240/news/photo.jpg",
    });
  });

  it.each(["thanhnien-kinh-te", "cafef-vi-mo", "cafef-quoc-te"])(
    "upgrades zoom images for %s while retaining the original",
    (sourceId) => {
      const original = "https://cdn.example.com/zoom/600_315/2026/12/07/photo.jpg";
      expect(largerImageVariant(original, sourceId)).toEqual({
        image: "https://cdn.example.com/thumb_w/1200/2026/12/07/photo.jpg",
        imageOriginal: original,
      });
    },
  );

  it.each(["vnexpress-kinh-doanh", "tuoitre-kinh-doanh", "vneconomy-tai-chinh", "bbc-business"])(
    "leaves unapproved or non-matching URLs untouched for %s",
    (sourceId) => {
      const url =
        sourceId === "bbc-business"
          ? "https://ichef.bbci.co.uk/ace/standard/1024/news/photo.jpg"
          : "https://cdn.example.com/signed/photo.jpg?w=1200&s=signature";
      expect(largerImageVariant(url, sourceId)).toEqual({ image: url });
    },
  );
});
