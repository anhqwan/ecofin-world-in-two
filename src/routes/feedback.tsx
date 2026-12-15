import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowUp, MessageCircle, Pin, Plus, Send, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useReader } from "@/lib/reader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Category = "bug" | "ui_ux" | "feature" | "content" | "other";
type Status = "new" | "reviewing" | "planned" | "done" | "declined";
type Post = { id: string; user_id: string; title: string; body: string; category: Category; status: Status; is_pinned: boolean; created_at: string; vote_count: number; comment_count: number; voted: boolean };
type Comment = { id: string; user_id: string; body: string; created_at: string };

const categories: { value: Category; label: string }[] = [
  { value: "bug", label: "Báo lỗi" }, { value: "ui_ux", label: "Giao diện & trải nghiệm" },
  { value: "feature", label: "Tính năng mới" }, { value: "content", label: "Nội dung" }, { value: "other", label: "Khác" },
];
const statuses: { value: Status; label: string }[] = [
  { value: "new", label: "Mới tiếp nhận" }, { value: "reviewing", label: "Đang xem xét" },
  { value: "planned", label: "Đang lên kế hoạch" }, { value: "done", label: "Đã hoàn thành" }, { value: "declined", label: "Chưa phù hợp" },
];
const statusClass: Record<Status, string> = {
  new: "bg-slate-100 text-slate-700", reviewing: "bg-blue-50 text-blue-800",
  planned: "bg-amber-50 text-amber-800", done: "bg-emerald-50 text-emerald-800", declined: "bg-rose-50 text-rose-800",
};
const dateLabel = (value: string) => new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

export const Route = createFileRoute("/feedback")({ component: FeedbackPage });

function FeedbackPage() {
  const { user, ready } = useReader();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sort, setSort] = useState<"popular" | "latest">("popular");
  const [showComposer, setShowComposer] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<Category>("feature");
  const [submitting, setSubmitting] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [commentDraft, setCommentDraft] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const isAdmin = user?.app_metadata?.role === "admin";

  const loadPosts = useCallback(async () => {
    setLoading(true); setError("");
    const [{ data: rows, error: postError }, { data: totals, error: totalsError }] = await Promise.all([
      supabase.from("feedback_posts" as any).select("id,user_id,title,body,category,status,is_pinned,created_at").limit(100),
      supabase.from("feedback_vote_totals" as any).select("post_id,vote_count"),
    ]);
    if (postError || totalsError) { setError("Chưa thể tải diễn đàn. Hãy tải lại trang sau ít phút."); setLoading(false); return; }
    const ids = (rows ?? []).map((p: any) => p.id);
    const [{ data: commentRows }, { data: mine }] = await Promise.all([
      ids.length ? supabase.from("feedback_comments" as any).select("post_id").in("post_id", ids) : Promise.resolve({ data: [] }),
      user && ids.length ? supabase.from("feedback_votes" as any).select("post_id").eq("user_id", user.id).in("post_id", ids) : Promise.resolve({ data: [] }),
    ]);
    const totalMap = new Map((totals ?? []).map((x: any) => [x.post_id, Number(x.vote_count)]));
    const commentMap = new Map<string, number>();
    for (const c of commentRows ?? []) commentMap.set((c as any).post_id, (commentMap.get((c as any).post_id) ?? 0) + 1);
    const mineSet = new Set((mine ?? []).map((x: any) => x.post_id));
    setPosts((rows ?? []).map((p: any) => ({
      ...p, vote_count: totalMap.get(p.id) ?? 0, comment_count: commentMap.get(p.id) ?? 0, voted: mineSet.has(p.id),
    })));
    setLoading(false);
  }, [user]);

  useEffect(() => { void loadPosts(); }, [loadPosts]);

  const visiblePosts = useMemo(() => posts
    .filter((p) => categoryFilter === "all" || p.category === categoryFilter)
    .sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned) || (sort === "popular" ? b.vote_count - a.vote_count || b.comment_count - a.comment_count : new Date(b.created_at).getTime() - new Date(a.created_at).getTime())), [posts, categoryFilter, sort]);

  async function submitPost(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    setSubmitting(true); setError("");
    const { error: insertError } = await supabase.from("feedback_posts" as any).insert({ user_id: user.id, title: title.trim(), body: body.trim(), category });
    setSubmitting(false);
    if (insertError) { setError(insertError.message.includes("violates check") ? "Tiêu đề cần 8–120 ký tự, nội dung 20–3.000 ký tự." : "Không thể đăng góp ý. Vui lòng thử lại."); return; }
    setTitle(""); setBody(""); setCategory("feature"); setShowComposer(false); await loadPosts();
  }

  async function toggleVote(post: Post) {
    if (!user) return;
    setBusy(post.id);
    const result = post.voted
      ? await supabase.from("feedback_votes" as any).delete().eq("post_id", post.id).eq("user_id", user.id)
      : await supabase.from("feedback_votes" as any).insert({ post_id: post.id, user_id: user.id });
    setBusy(null);
    if (result.error) { setError("Không thể ghi nhận bình chọn. Vui lòng thử lại."); return; }
    await loadPosts();
  }

  async function toggleComments(postId: string) {
    if (expanded === postId) { setExpanded(null); return; }
    setExpanded(postId);
    if (comments[postId]) return;
    const { data, error: commentError } = await supabase.from("feedback_comments" as any).select("id,user_id,body,created_at").eq("post_id", postId).order("created_at", { ascending: true });
    if (commentError) { setError("Không thể tải bình luận."); return; }
    setComments((old) => ({ ...old, [postId]: (data ?? []) as Comment[] }));
  }

  async function submitComment(postId: string) {
    if (!user || commentDraft.trim().length < 2) return;
    setBusy(postId);
    const { error: insertError } = await supabase.from("feedback_comments" as any).insert({ post_id: postId, user_id: user.id, body: commentDraft.trim() });
    setBusy(null);
    if (insertError) { setError("Không thể gửi bình luận."); return; }
    setCommentDraft("");
    const { data } = await supabase.from("feedback_comments" as any).select("id,user_id,body,created_at").eq("post_id", postId).order("created_at", { ascending: true });
    setComments((old) => ({ ...old, [postId]: (data ?? []) as Comment[] }));
    await loadPosts();
  }

  async function moderate(postId: string, patch: { status?: Status; is_pinned?: boolean }) {
    if (!isAdmin) return;
    const { error: updateError } = await supabase.from("feedback_posts" as any).update({ ...patch, updated_at: new Date().toISOString() }).eq("id", postId);
    if (updateError) { setError("Không thể cập nhật trạng thái."); return; }
    await loadPosts();
  }

  return (
    <main className="mx-auto max-w-[1040px] px-4 py-4 sm:px-8 sm:py-6">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-ink/70 pb-2.5">
        <p className="kicker text-[0.58rem]">ECOFIN COMMUNITY</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1"><h1 className="font-display text-base font-semibold tracking-tight text-ink sm:text-lg">Góc cộng đồng</h1>
            <p className="max-w-2xl font-serif text-xs leading-relaxed text-slate sm:text-sm">Chia sẻ ý tưởng, báo lỗi và cùng góp phần hoàn thiện EcoFin.</p></div>
          <Button onClick={() => setShowComposer((v) => !v)} className="rounded-none bg-[#8C2638] hover:bg-[#70202f]"><Plus className="h-4 w-4" /> Gửi góp ý</Button>
        </div>
      </header>

      {showComposer && <section className="mt-4 border border-border bg-white/70 p-5 sm:p-7">
        <div className="flex items-center justify-between"><div><p className="kicker">NEW DISCUSSION</p><h2 className="mt-1 font-display text-2xl font-semibold text-ink">Đăng góp ý mới</h2></div><button onClick={() => setShowComposer(false)} aria-label="Đóng" className="p-2 text-slate hover:text-ink"><X className="h-5 w-5" /></button></div>
        {!ready ? <p className="meta mt-4">Đang kiểm tra tài khoản…</p> : !user ? <div className="mt-4"><p className="font-serif text-slate">Đăng nhập để tạo bài viết và tham gia thảo luận.</p><Button asChild className="mt-3 rounded-none"><Link to="/auth">Đăng nhập / Tạo tài khoản</Link></Button></div> : <form onSubmit={submitPost} className="mt-5 space-y-4">
          <label className="block"><span className="meta mb-1 block">Tiêu đề</span><Input required minLength={8} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ví dụ: Nên có bộ lọc tin theo ngành…" className="rounded-none" /></label>
          <label className="block"><span className="meta mb-1 block">Phân loại</span><select value={category} onChange={(e) => setCategory(e.target.value as Category)} className="h-10 w-full border border-input bg-background px-3 text-sm">{categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select></label>
          <label className="block"><span className="meta mb-1 block">Nội dung</span><Textarea required minLength={20} maxLength={3000} rows={5} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Mô tả vấn đề hoặc ý tưởng của bạn…" className="rounded-none" /><span className="meta mt-1 block text-right">{body.length}/3000</span></label>
          <div className="flex flex-wrap items-center gap-3"><Button disabled={submitting} type="submit" className="rounded-none bg-[#8C2638] hover:bg-[#70202f]">{submitting ? "Đang đăng…" : "Đăng lên diễn đàn"} <Send className="h-4 w-4" /></Button><span className="meta">Bài viết sẽ hiển thị công khai.</span></div>
        </form>}
      </section>}

      {error && <p role="alert" className="mt-5 border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink pb-3">
          <div><p className="kicker">OPEN DISCUSSIONS</p><h2 className="mt-1 font-display text-2xl font-bold text-ink">Ý kiến cộng đồng <span className="meta font-sans font-normal">({posts.length})</span></h2></div>
          <div className="flex gap-2"><select aria-label="Lọc theo danh mục" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="h-9 border border-border bg-background px-2 text-xs"><option value="all">Tất cả chủ đề</option>{categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select><select aria-label="Sắp xếp" value={sort} onChange={(e) => setSort(e.target.value as "popular" | "latest")} className="h-9 border border-border bg-background px-2 text-xs"><option value="popular">Quan tâm nhất</option><option value="latest">Mới nhất</option></select></div>
        </div>
        {loading ? <p className="py-12 text-center font-serif text-slate">Đang tải thảo luận…</p> : !visiblePosts.length ? <div className="py-16 text-center"><MessageCircle className="mx-auto h-8 w-8 text-slate/50" /><h3 className="mt-3 font-display text-xl font-semibold text-ink">Chưa có góp ý nào</h3><p className="mt-1 font-serif text-slate">Hãy là người đầu tiên mở đầu cuộc thảo luận.</p></div> : <div className="divide-y divide-border">{visiblePosts.map((post) => <article key={post.id} className="py-6">
          <div className="flex gap-4"><div className="flex shrink-0 flex-col items-center gap-1"><button disabled={!user || busy === post.id} onClick={() => void toggleVote(post)} aria-label={post.voted ? "Bỏ bình chọn" : "Ủng hộ góp ý"} aria-pressed={post.voted} className={`flex h-10 w-10 flex-col items-center justify-center border transition-colors ${post.voted ? "border-[#8C2638] bg-[#8C2638] text-white" : "border-border text-slate hover:border-[#8C2638] hover:text-[#8C2638]"} disabled:cursor-not-allowed disabled:opacity-50`}><ArrowUp className="h-4 w-4" /><span className="text-[10px] font-bold tabular-nums">{post.vote_count}</span></button></div>
            <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2">{post.is_pinned && <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#8C2638]"><Pin className="h-3 w-3" /> Ghim</span>}<span className="border border-border px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate">{categories.find((c) => c.value === post.category)?.label ?? "Khác"}</span><span className={`px-2 py-1 text-[10px] font-bold ${statusClass[post.status]}`}>{statuses.find((s) => s.value === post.status)?.label}</span></div>
              <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-ink">{post.title}</h3><p className="mt-2 whitespace-pre-wrap font-serif text-[0.98rem] leading-relaxed text-slate">{post.body}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate"><span>Thành viên EcoFin</span><span>{dateLabel(post.created_at)}</span><button onClick={() => void toggleComments(post.id)} className="inline-flex items-center gap-1 font-semibold text-ink hover:text-[#8C2638]"><MessageCircle className="h-3.5 w-3.5" /> {post.comment_count} bình luận</button></div>
              {isAdmin && <div className="mt-3 flex flex-wrap items-center gap-2 border-l-2 border-[#8C2638] pl-3"><span className="meta">Quản trị:</span><select value={post.status} onChange={(e) => void moderate(post.id, { status: e.target.value as Status })} className="h-8 border border-border bg-background px-2 text-xs">{statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select><button onClick={() => void moderate(post.id, { is_pinned: !post.is_pinned })} className="text-xs font-semibold text-[#8C2638]">{post.is_pinned ? "Bỏ ghim" : "Ghim bài"}</button></div>}
            </div></div>
          {expanded === post.id && <div className="ml-14 mt-4 border-l-2 border-border pl-4"><h4 className="font-display text-lg font-semibold text-ink">Thảo luận</h4><div className="mt-3 space-y-3">{(comments[post.id] ?? []).map((comment) => <div key={comment.id} className="border-b border-border pb-3"><p className="text-xs text-slate">Thành viên EcoFin · {dateLabel(comment.created_at)}</p><p className="mt-1 whitespace-pre-wrap font-serif text-sm leading-relaxed text-ink">{comment.body}</p></div>)}{!(comments[post.id] ?? []).length && <p className="font-serif text-sm text-slate">Chưa có bình luận.</p>}</div>
            {user ? <div className="mt-4 flex gap-2"><Input value={commentDraft} onChange={(e) => setCommentDraft(e.target.value)} maxLength={1500} placeholder="Viết bình luận…" className="rounded-none" /><Button disabled={busy === post.id || commentDraft.trim().length < 2} onClick={() => void submitComment(post.id)} className="rounded-none"><Send className="h-4 w-4" /> Gửi</Button></div> : <p className="mt-4 text-sm text-slate">Đăng nhập để bình luận.</p>}</div>}
        </article>)}</div>}
      </section>
      <p className="meta mt-8 border-t border-border pt-4">Hãy giữ thảo luận văn minh, tập trung vào việc cải thiện sản phẩm. Không đăng thông tin cá nhân hoặc nội dung nhạy cảm.</p>
    </main>
  );
}
