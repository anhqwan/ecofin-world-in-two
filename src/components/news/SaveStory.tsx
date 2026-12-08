import { Bookmark, BookmarkCheck } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n/context";
import { useReader } from "@/lib/reader";
import { bookmarkIdentity, bookmarkSnapshot } from "@/lib/bookmarks";
import { saveBookmark, removeBookmark } from "@/lib/bookmarks.functions";
import type { NewsItem } from "@/lib/news/types";

export function SaveStory({ item }: { item: NewsItem }) {
  const { t } = useLang();
  const { user, ready, bookmarks } = useReader();
  const [prompt, setPrompt] = useState(false);
  const queryClient = useQueryClient();
  const save = useServerFn(saveBookmark);
  const remove = useServerFn(removeBookmark);
  const key = bookmarkIdentity(item.url);
  const saved = Boolean(user && bookmarks.data?.some((row) => row.canonical_url === key));
  const mutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Sign in required");
      if (saved) await remove({ data: { url: item.url } });
      else await save({ data: bookmarkSnapshot(item) });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["bookmarks", user?.id] });
      toast.success(saved ? t.reader.removed : t.reader.savedSuccess);
    },
    onError: () => toast.error(t.reader.bookmarkError),
  });
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Button type="button" size="icon" variant="ghost" className="shrink-0 rounded-none text-cobalt"
        aria-label={saved ? t.reader.unsave : t.reader.save} title={saved ? t.reader.unsave : t.reader.save}
        aria-pressed={saved} disabled={!ready || mutation.isPending || Boolean(user && bookmarks.isPending)}
        onClick={() => { if (!user) setPrompt(true); else mutation.mutate(); }}>
        {saved ? <BookmarkCheck /> : <Bookmark />}
      </Button>
      {prompt && !user && (
        <Button asChild variant="link" size="sm" className="h-auto whitespace-normal px-0 text-left">
          <Link to="/auth">{t.reader.signInToSave}</Link>
        </Button>
      )}
    </span>
  );
}