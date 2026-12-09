import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { listBookmarks } from "./bookmarks.functions";

function useReaderState() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [authError, setAuthError] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();
  const navigate = useNavigate();
  const fetchBookmarks = useServerFn(listBookmarks);

  useEffect(() => {
    let alive = true;
    let version = 0;
    const validateUser = async () => {
      const current = ++version;
      try {
        const { data, error } = await supabase.auth.getUser();
        if (!alive || version !== current) return;
        setUser(data.user);
        setAuthError(Boolean(error && error.name !== "AuthSessionMissingError"));
        setReady(true);
      } catch {
        if (!alive || version !== current) return;
        setUser(null);
        setAuthError(true);
        setReady(true);
      }
    };
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      if (event === "SIGNED_OUT") {
        ++version;
        setUser(null);
        setReady(true);
        void queryClient.cancelQueries({ queryKey: ["bookmarks"] }).then(() => {
          queryClient.removeQueries({ queryKey: ["bookmarks"] });
        });
        void navigate({ to: "/auth", replace: true });
      } else {
        // Hide the previous account immediately and remove its cached private snapshots.
        ++version;
        setUser(null);
        setReady(false);
        // Run outside the auth callback to avoid waiting on the Auth client's own lock.
        setTimeout(() => {
          if (!alive) return;
          void queryClient.cancelQueries({ queryKey: ["bookmarks"] }).then(() => {
            queryClient.removeQueries({ queryKey: ["bookmarks"] });
            return validateUser();
          });
        }, 0);
      }
      void router.invalidate();
    });
    void validateUser();
    return () => {
      alive = false;
      ++version;
      subscription.unsubscribe();
    };
  }, [queryClient, router, navigate]);

  const bookmarks = useQuery({
    queryKey: ["bookmarks", user?.id ?? null],
    queryFn: () => fetchBookmarks(),
    enabled: ready && Boolean(user),
    retry: false,
    staleTime: 30_000,
  });
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    await navigate({ to: "/auth", replace: true });
  }
  return { user, ready, authError, bookmarks, signOut };
}

const ReaderContext = createContext<ReturnType<typeof useReaderState> | null>(null);
export function ReaderProvider({ children }: { children: ReactNode }) {
  const value = useReaderState();
  return <ReaderContext.Provider value={value}>{children}</ReaderContext.Provider>;
}
export function useReader() {
  const reader = useContext(ReaderContext);
  if (!reader) throw new Error("ReaderProvider is required");
  return reader;
}