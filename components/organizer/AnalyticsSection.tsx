"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { EventLedger } from "./useEventLedger";
import { Empty } from "./OverviewSection";

// Navy → violet → sky; distinct enough for up to six ticket types.
const MIX_COLORS = [
  "#1e3a8a",
  "#7c3aed",
  "#0ea5e9",
  "#db2777",
  "#f59e0b",
  "#10b981",
];

const shortDay = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
});

export function AnalyticsSection({ ledger }: { ledger: EventLedger }) {
  const { daily, mix, loading } = ledger;
  const totalSeats = mix.reduce((s, m) => s + m.value, 0);
  const peak = daily.reduce((m, d) => Math.max(m, d.count), 0);

  return (
    <div className="grid max-w-4xl gap-6">
      <section
        className="og-glass og-rise p-4 sm:p-5"
        aria-labelledby="og-sales"
        style={{ ["--i" as string]: 1 }}
      >
        <h2 id="og-sales" className="og-h2 mb-3">
          Ticket Sales
        </h2>
        <div className="og-paper p-4">
          <div className="flex items-baseline justify-between">
            <p className="text-xs font-semibold">Registrations per day</p>
            {peak > 0 && <p className="og-stat-label">Best day: {peak}</p>}
          </div>
          <div className="mt-3 h-64">
            {daily.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={daily}
                  margin={{ top: 6, right: 6, left: -22, bottom: 0 }}
                >
                  <CartesianGrid stroke="#e4e0f5" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tickFormatter={(d) => shortDay.format(new Date(d))}
                    tick={{ fontSize: 10, fill: "#6b6593" }}
                    axisLine={false}
                    tickLine={false}
                    angle={-35}
                    textAnchor="end"
                    height={42}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 10, fill: "#6b6593" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(124,58,237,0.08)" }}
                    formatter={(v) => [v, "Registrations"]}
                    labelFormatter={(d) => shortDay.format(new Date(String(d)))}
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid #ddd7f3",
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={18}>
                    {daily.map((d) => (
                      <Cell
                        key={d.day}
                        fill={d.count === peak ? "#7c3aed" : "#1e3a8a"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Empty loading={loading} text="No registrations yet." />
            )}
          </div>
        </div>
      </section>

      <section
        className="og-glass og-rise p-4 sm:p-5"
        aria-labelledby="og-mix"
        style={{ ["--i" as string]: 2 }}
      >
        <h2 id="og-mix" className="og-h2 mb-3">
          Registrations by Ticket
        </h2>
        <div className="og-paper grid items-center gap-4 p-4 sm:grid-cols-[220px_1fr]">
          <div className="relative h-52">
            {mix.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={mix}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="58%"
                      outerRadius="88%"
                      paddingAngle={mix.length > 1 ? 2 : 0}
                      stroke="none"
                    >
                      {mix.map((m, i) => (
                        <Cell
                          key={m.name}
                          fill={MIX_COLORS[i % MIX_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v, n) => [v, n]}
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid #ddd7f3",
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                  <div>
                    <p className="og-stat-value">{totalSeats}</p>
                    <p className="og-stat-label">seats</p>
                  </div>
                </div>
              </>
            ) : (
              <Empty loading={loading} text="Nothing to chart yet." />
            )}
          </div>
          <ul className="space-y-2.5">
            {mix.map((m, i) => (
              <li key={m.name} className="flex items-center gap-3 text-sm">
                <span
                  className="size-3 shrink-0 rounded-[4px]"
                  style={{ background: MIX_COLORS[i % MIX_COLORS.length] }}
                  aria-hidden
                />
                <span className="flex-1 truncate">{m.name}</span>
                <span className="font-semibold tabular-nums">{m.value}</span>
                <span className="w-10 text-right text-xs text-[var(--og-paper-muted)] tabular-nums">
                  {totalSeats ? Math.round((m.value / totalSeats) * 100) : 0}%
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="og-sub mt-3">
          Payment methods aren&apos;t recorded yet, so this splits confirmed and
          pending seats by ticket type.
        </p>
      </section>
    </div>
  );
}
