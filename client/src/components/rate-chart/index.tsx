import { useEffect, useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const RANGES = { "1W": 7, "1M": 30, "3M": 90, "1Y": 365, "5Y": 1825 } as const;
type RangeKey = keyof typeof RANGES;

interface Point {
  date: string;
  rate: number;
}

const fmtISO = (d: Date) => d.toISOString().slice(0, 10);
const fmtShort = (s: string) =>
  new Date(s).toLocaleDateString("en-US", { month: "short", day: "2-digit" });

const chartConfig = {
  rate: { label: "Rate", color: "#CEF739" },
} satisfies ChartConfig;

export default function RateChart({ from, to }: { from: string; to: string }) {
  const [range, setRange] = useState<RangeKey>("1M");
  const [data, setData] = useState<Point[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (from === to) {
      setData([]);
      setError("Pick two different currencies");
      return;
    }
    let cancelled = false;
    const end = new Date();
    const start = new Date(Date.now() - RANGES[range] * 864e5);
    setLoading(true);
    setError(null);

    fetch(
      `https://api.frankfurter.dev/v1/${fmtISO(start)}..${fmtISO(end)}?base=${from}&symbols=${to}`,
    )
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        if (!json.rates)
          throw new Error(`No history available for ${from}/${to}`);
        setData(
          Object.entries(
            json.rates as Record<string, Record<string, number>>,
          ).map(([date, r]) => ({ date, rate: r[to] })),
        );
      })
      .catch((e: Error) => {
        if (cancelled) return;
        setData([]);
        setError(e.message);
      })
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [from, to, range]);

  // stats
  const open = data[0]?.rate;
  const last = data.at(-1)?.rate;
  const hasData = open !== undefined && last !== undefined;
  const change = hasData ? last - open : 0;
  const pct = hasData && open ? (change / open) * 100 : 0;
  const up = change >= 0;

  // y-axis: exactly three labels (min / mid / max), like the reference
  const { yTicks, xTicks, min, max } = useMemo(() => {
    if (!data.length) return { yTicks: [], xTicks: [], min: 0, max: 1 };
    const values = data.map((d) => d.rate);
    const mn = Math.min(...values);
    const mx = Math.max(...values);
    const n = data.length;
    return {
      min: mn,
      max: mx,
      yTicks: [mn, (mn + mx) / 2, mx],
      // 5 evenly spaced date labels
      xTicks: [0, 0.25, 0.5, 0.75, 1].map(
        (p) => data[Math.round(p * (n - 1))].date,
      ),
    };
  }, [data]);

  return (
    <div className="w-full flex flex-col gap-3">
      {/* top row: stat cards + range buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Stat label="OPEN" value={hasData ? open.toFixed(4) : undefined} />
          <Stat label="LAST" value={hasData ? last.toFixed(4) : undefined} />
          <Stat
            label="CHANGE"
            value={hasData ? `${up ? "+" : ""}${change.toFixed(4)}` : undefined}
            up={up}
          />
          <Stat
            label="% CHANGE"
            value={
              hasData ? `${up ? "▲ +" : "▼ "}${pct.toFixed(2)}%` : undefined
            }
            up={up}
          />
        </div>

        <div className="flex bg-[#171719] border border-white/10 rounded-lg p-1 self-start">
          {(Object.keys(RANGES) as RangeKey[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 text-[11px] rounded-md cursor-pointer transition-colors ${
                r === range
                  ? "bg-[#3a3a3d] text-white"
                  : "text-[#8a8a8d] hover:text-white"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* chart card */}
      <div className="relative bg-[#171719] border border-white/10 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[14px] text-white tracking-[1px]">
            {from}/{to}
          </span>
          {hasData && (
            <span className="text-[10px] md:text-[11px] text-[#8a8a8d] tracking-[0.5px]">
              {last.toFixed(4)} · {fmtShort(data.at(-1)!.date).toUpperCase()}
            </span>
          )}
        </div>

        <ChartContainer config={chartConfig} className="h-72 w-full">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="fillRate" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--color-rate)"
                  stopOpacity={0.5}
                />
                <stop
                  offset="100%"
                  stopColor="var(--color-rate)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="#3a3a3d"
              strokeDasharray="1 4"
            />

            <XAxis
              dataKey="date"
              ticks={xTicks}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              tick={{ fill: "#8a8a8d", fontSize: 10 }}
              tickFormatter={fmtShort}
              interval={0}
            />
            <YAxis
              domain={[min, max]}
              ticks={yTicks}
              tickLine={false}
              axisLine={false}
              width={52}
              tick={{ fill: "#8a8a8d", fontSize: 10 }}
              tickFormatter={(v: number) => v.toFixed(4)}
            />

            <ChartTooltip
              cursor={{ stroke: "#CEF739", strokeOpacity: 0.3 }}
              content={<ChartTooltipContent indicator="line" />}
            />

            <Area
              dataKey="rate"
              type="linear"
              stroke="var(--color-rate)"
              strokeWidth={1.5}
              fill="url(#fillRate)"
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ChartContainer>

        {(loading || error) && (
          <div className="absolute inset-0 flex items-center justify-center text-[14px] text-[#C6C6C6] bg-[#171719]/70 rounded-2xl">
            {loading ? "Loading..." : error}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  up,
}: {
  label: string;
  value?: string;
  up?: boolean;
}) {
  return (
    <div className="bg-[#171719] border border-white/10 rounded-xl px-4 py-3 min-w-32 flex flex-col gap-1.5">
      <span className="text-[11px] text-[#8a8a8d] tracking-[1px]">{label}</span>
      <strong
        className={`text-[16px] font-normal ${
          up === undefined
            ? "text-white"
            : up
              ? "text-[#3dff3d]"
              : "text-[#ff5a5a]"
        }`}
      >
        {value ?? "—"}
      </strong>
    </div>
  );
}
