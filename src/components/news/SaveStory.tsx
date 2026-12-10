import { Bookmark, BookmarkCheck } from "lucide-react";
import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n/context";
import { useReader } from "@/lib/reader";
import { bookmarkIdentity, bookmarkSnapshot } from "@/lib/bookmarks";
import { saveBookmark, removeBookmark } from "@/lib/bookmarks.functions";
import { storePendingBookmark } from "@/lib/pending-bookmark";
import type { NewsItem } from "@/lib/news/types";

export function SaveStory({ item }: { item: NewsItem }) {
  const { t } = useLang();
  const { user, ready, bookmarks } = useReader();
  const [prompt, setPrompt] = useState(false);
  const queryClient = useQueryClient();
  const save = useServerFn(saveBookmark);
  const remove = useServerFn(removeBookmark);
  const key = bookmarkIdentity(item.url);
  const currentUser = useRef(user?.id);
  currentUser.current = user?.id;
  const pending = useIsMutating({ mutationKey: ["bookmark-change"] });
  const saved = Boolean(user && bookmarks.data?.some((row) => row.canonical_url === key));
  const mutation = useMutation({
    mutationKey: ["bookmark-change"],
    mutationFn: async () => {
      if (!user) throw new Error("Sign in required");
      const ownerId = user.id;
      if (saved) await remove({ data: { url: item.url } });
      else await save({ data: bookmarkSnapshot(item) });
      return { ownerId, wasSaved: saved };
    },
    onSuccess: async ({ ownerId, wasSaved }) => {
      if (currentUser.current !== ownerId) return;
      await queryClient.invalidateQueries({ queryKey: ["bookmarks", ownerId] });
      toast.success(wasSaved ? t.reader.removed : t.reader.savedSuccess);
    },
    onError: () => toast.error(t.reader.bookmarkError),
  });
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="shrink-0 rounded-none text-cobalt"
        aria-label={saved ? t.reader.unsave : t.reader.save}
        title={saved ? t.reader.unsave : t.reader.save}
        aria-pressed={saved}
        disabled={!ready || pending > 0 || Boolean(user && bookmarks.isPending)}
        onClick={() => {
          if (!user) {
            const path = `${window.location.pathname}${window.location.search}${window.location.hash}`;
            if (!storePendingBookmark(bookmarkSnapshot(item), path)) toast.error(t.reader.pendingStorageError);
            setPrompt(true);
          }
          else if (bookmarks.isError) {
            toast.error(t.reader.bookmarkError);
            void bookmarks.refetch();
          } else mutation.mutate();
        }}
      >
        {saved ? <BookmarkCheck /> : <Bookmark />}
      </Button>
      {prompt && !user && (
        <Button
          asChild
          variant="link"
          size="sm"
          className="h-auto whitespace-normal px-0 text-left"
        >
          <Link to="/auth">{t.reader.signInToSave}</Link>
        </Button>
      )}
    </span>
  );
}