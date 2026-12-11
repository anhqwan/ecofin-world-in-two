import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/lib/i18n/context";
import { CATEGORIES, type CategoryId } from "@/lib/news/sources";
import type { NewsItem, NewsMeta } from "@/lib/news/types";
import { useNow } from "@/lib/news/time";
import { selectTopStories } from "@/lib/ranking";
import { dedupeImages } from "@/lib/imageDedupe";
import {
  LEAD_IMAGE_MIN,
  SECONDARY_IMAGE_MIN,
  chooseAdequateLead,
  imageMeetsSlot,
} from "@/lib/imageQuality";
import { useImageDimensions } from "./useImageDimensions";
import { Freshness } from "./Freshness";
import { EmptyNews } from "./NewsFront";
import {
  DenseNumberedRow,
  FeatureTextStory,
  LeadStory,
  NumberedStory,
  SecondaryStory,
  StoryLink,
  StoryMeta,
  StoryRow,
} from "./Story";

function SectionRule({
  id,
  title,
  note,
  toCategory,
}: {
  id?: string;
  title: string;
  note?: string;
  toCategory?: CategoryId;
}) {
  const { t } = useLang();
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-t border-sky/30 pt-4">
      <div className="min-w-0">
        <p className="kicker mb-2 flex items-center gap-2">
          <span aria-hidden className="h-1.5 w-8 rounded-full bg-sky/80 shadow-[0_0_10px_rgba(125,190,220,.35)]" />
          ECOFIN / THE DESK
        </p>
        <h2 id={id} className="font-display text-[1.75rem] font-bold leading-none tracking-[-0.045em] text-ink sm:text-[2.15rem]">
          {title}
        </h2>
      </div>
      <div className="ml-auto flex max-w-full flex-wrap items-end justify-end gap-4">
        {note && <span className="meta text-right">{note}</span>}
        {toCategory && (
          <Link
            to="/section/$category"
            params={{ category: toCategory }}
            className="mb-0.5 inline-flex items-center gap-2 border-b border-sky/50 pb-1 font-sans text-[0.68rem] font-bold uppercase tracking-[0.14em] text-cobalt transition-colors hover:border-ink hover:text-ink"
          >
            {t.home.viewAll}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}

