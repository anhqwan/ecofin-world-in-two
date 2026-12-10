import { Link } from "@tanstack/react-router";
import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReader } from "@/lib/reader";
import { useLang } from "@/lib/i18n/context";

export function ReaderEntry({ compact = false }: { compact?: boolean }) {
  const { user } = useReader();
  const { t } = useLang();
  const label = user ? t.reader.account : t.reader.signIn;
  return (
    <Button
      asChild
      variant="ghost"
      size={compact ? "icon" : "sm"}
      className="shrink-0 rounded-none text-ink"
      title={label}
    >
      <Link to="/auth" aria-label={label}>
        <UserRound />
        {!compact && <span>{label}</span>}
      </Link>
    </Button>
  );
}