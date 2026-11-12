const nf = (d = 2) => new Intl.NumberFormat("vi-VN", { minimumFractionDigits: d, maximumFractionDigits: d });
export const fmtNum = (n: number, d = 2) => nf(d).format(n);
export const fmtPct = (n: number) => `${n > 0 ? "+" : ""}${nf(2).format(n)}%`;
export const fmtChg = (n: number, d = 2) => `${n > 0 ? "+" : ""}${nf(d).format(n)}`;
export const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));
