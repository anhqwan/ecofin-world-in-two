import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { saveBookmark } from "./bookmarks.functions";
import { clearPendingBookmark, completePendingBookmark, readPendingBookmark } from "./pending-bookmark";

export function usePendingBookmark(userId: string | undefined, ready: boolean) {
  const save = useServerFn(saveBookmark);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState<{ owner: string; status: "saving" | "error" } | null>(null);
  const currentUser = useRef(userId);
  currentUser.current = ready ? userId : undefined;

  useEffect(() => {
    if (!ready || !userId) return;
    const intent = readPendingBookmark();
    if (!intent) return;
    let alive = true;
    setState({ owner: userId, status: "saving" });
    void completePendingBookmark(intent, userId, (snapshot) => {
      if (currentUser.current !== userId) throw new Error("Reader changed");
      return save({ data: snapshot });
    }, retryCount > 0)
      .then(() => {
        if (!alive || currentUser.current !== userId || readPendingBookmark()?.id !== intent.id) return;
        if (!clearPendingBookmark(intent.id)) throw new Error("Unable to clear pending save");
        setState(null);
        void queryClient.invalidateQueries({ queryKey: ["bookmarks", userId] }).catch(() => {});
        void navigate({ href: intent.returnPath, replace: true }).catch(() => {});
      })
      .catch(() => {
        if (alive && currentUser.current === userId) setState({ owner: userId, status: "error" });
      });
    return () => { alive = false; };
  }, [ready, userId, save, navigate, queryClient, retryCount]);

  return {
    status: ready && state?.owner === userId ? state?.status : undefined,
    retry: () => setRetryCount((count) => count + 1),
  };
}