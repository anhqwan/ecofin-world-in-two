import { useLang } from "@/lib/i18n/context";

export function EmptyNews({ message }: { message: string }) {
  const { t } = useLang();
  return (
    <div className="border-y-2 border-ink bg-ice/50 px-5 py-16 text-center">
      <p className="font-display text-2xl italic text-ink">{message}</p>
      <p className="meta mt-3">{t.home.emptyHonesty}</p>
    </div>
  );
}
