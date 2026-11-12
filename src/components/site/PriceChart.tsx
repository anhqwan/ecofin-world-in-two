import { Area, AreaChart, ResponsiveContainer, Tooltip, YAxis } from "recharts";
import { type Asset, getSeries, RANGES, type RangeKey } from "@/data/markets";
import { fmtNum } from "@/lib/format";

export function PriceChart({ asset, range, onRange, height = 280 }: { asset: Asset; range: RangeKey; onRange?: (r: RangeKey) => void; height?: number }) {
  const data = getSeries(asset, range);
  const up = (data[data.length - 1]?.value ?? 0) >= (data[0]?.value ?? 0);
  const color = up ? "var(--positive)" : "var(--negative)";
  return (
    <div>
      {onRange && (
        <div className="mb-3 flex gap-1">
          {(Object.keys(RANGES) as RangeKey[]).map((r) => (
            <button key={r} onClick={() => onRange(r)} className={`px-2.5 py-1 text-xs font-semibold ${r === range ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}>{r}</button>
          ))}
        </div>
      )}
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
            <defs><linearGradient id={`g-${asset.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity={0.18} /><stop offset="100%" stopColor={color} stopOpacity={0} /></linearGradient></defs>
            <YAxis domain={["auto", "auto"]} orientation="right" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickFormatter={(v) => fmtNum(v, asset.decimals > 2 ? 2 : 0)} width={60} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v: number) => [fmtNum(v, asset.decimals), asset.name]} labelFormatter={() => "Dữ liệu mẫu"} contentStyle={{ fontSize: 12, borderRadius: 2, border: "1px solid var(--border)" }} />
            <Area type="monotone" dataKey="value" stroke={color} strokeWidth={1.75} fill={`url(#g-${asset.id})`} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
