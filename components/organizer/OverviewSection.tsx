"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { EventLedger } from "./useEventLedger";
import { formatINR, formatStamp } from "./format";
import { StatusPill } from "./StatusPill";

const shortDay = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
});

export function OverviewSection({
  ledger,
  onViewAll,
}: {
  ledger: EventLedger;
  onViewAll: () => void;
}) {
  const { stats, daily, registrations, tickets, loading } = ledger;
  const recent = registrations
    .filter((r) => r.pass_type !== "waitlist")
    .slice(0, 6);

  const tiles: [string, string][] = [
    ["Today's registrations", String(stats.todayRegistrations)],
    ["Total registrations", String(stats.totalRegistrations)],
    ["Today's sale", formatINR(stats.todaySale)],
    ["Total sale", formatINR(stats.totalSale)],
    ["Awaiting confirmation", String(stats.pending)],
    ["On waitlist", String(stats.waitlist)],
  ];

  return (
    <div className="space-y-6">
      {/* Event transaction */}
      <section
        className="og-glass og-rise p-4 sm:p-5"
        aria-labelledby="og-tx"
        style={{ ["--i" as string]: 1 }}
      >
        <h2 id="og-tx" className="og-h2">
          Event Transaction
        </h2>
        <p className="og-sub">
          Trend of tickets confirmed and amount collected
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          <div className="og-paper p-4">
            <p className="og-stat-label">Total sales</p>
            <p className="og-stat-value mt-0.5">{formatINR(stats.totalSale)}</p>
            <div className="mt-3 h-44">
              {daily.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={daily}
                    margin={{ top: 6, right: 6, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="og-area" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="0%"
                          stopColor="#4f46e5"
                          stopOpacity={0.28}
                        />
                        <stop
                          offset="100%"
                          stopColor="#4f46e5"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#e4e0f5" vertical={false} />
                    <XAxis
                      dataKey="day"
                      tickFormatter={(d) => shortDay.format(new Date(d))}
                      tick={{ fontSize: 10, fill: "#6b6593" }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={24}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: "#6b6593" }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) =>
                        v >= 1000 ? `${Math.round(v / 1000)}k` : String(v)
                      }
                    />
                    <Tooltip
                      formatter={(v) => [
                        formatINR(Number(v)),
                        "Collected so far",
                      ]}
                      labelFormatter={(d) =>
                        shortDay.format(new Date(String(d)))
                      }
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid #ddd7f3",
                        fontSize: 12,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="cumulative"
                      stroke="#1e3a8a"
                      strokeWidth={2}
                      fill="url(#og-area)"
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <Empty
                  loading={loading}
                  text="Sales show up here once people register."
                />
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {tiles.map(([label, value]) => (
              <div key={label} className="og-paper og-stat">
                <span className="og-stat-label">{label}</span>
                <span className="og-stat-value">{loading ? "—" : value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Recent transactions */}
        <section
          className="og-glass og-rise p-4 sm:p-5"
          aria-labelledby="og-recent"
          style={{ ["--i" as string]: 2 }}
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 id="og-recent" className="og-h2">
              Recent Transactions
            </h2>
            <button
              type="button"
              onClick={onViewAll}
              className="og-btn og-btn--sm"
            >
              View all
            </button>
          </div>
          <div className="og-paper overflow-x-auto">
            <table className="og-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Registered at</th>
                  <th scope="col" className="num">
                    Amount
                  </th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r) => (
                  <tr key={r.id}>
                    <td className="max-w-[140px] truncate font-medium">
                      {r.name}
                    </td>
                    <td className="max-w-[180px] truncate text-[var(--og-paper-muted)]">
                      {r.email}
                    </td>
                    <td className="whitespace-nowrap">
                      {formatStamp(r.registration_date)}
                    </td>
                    <td className="num">{formatINR(r.amount)}</td>
                    <td>
                      <StatusPill reg={r} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {recent.length === 0 && (
              <div className="h-40">
                <Empty loading={loading} text="No registrations yet." />
              </div>
            )}
          </div>
        </section>

        {/* Ticket status */}
        <section
          className="og-glass og-rise p-4 sm:p-5"
          aria-labelledby="og-tix"
          style={{ ["--i" as string]: 3 }}
        >
          <h2 id="og-tix" className="og-h2 mb-3">
            Tickets Status
          </h2>
          <ul className="og-paper space-y-4 p-4">
            {tickets.map((t) => {
              const cap = t.sold_quantity + t.available_quantity;
              const pct =
                cap > 0 ? Math.round((t.sold_quantity / cap) * 100) : 0;
              return (
                <li key={t.id}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3 text-xs">
                    <span className="font-medium">
                      {t.name}{" "}
                      <span className="text-[var(--og-paper-muted)]">
                        ({t.sold_quantity}/{cap})
                      </span>
                    </span>
                    <span className="font-semibold text-[var(--og-violet-ink)] tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <div
                    className="og-meter"
                    role="meter"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                    aria-label={`${t.name} sold`}
                  >
                    <span style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
            {tickets.length === 0 && (
              <li className="h-32">
                <Empty
                  loading={loading}
                  text="No ticket types. Add them in Event info → Tickets."
                />
              </li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}

export function Empty({ loading, text }: { loading: boolean; text: string }) {
  return (
    <div className="grid h-full place-items-center px-4 text-center text-xs text-[var(--og-paper-muted)]">
      {loading ? "Loading…" : text}
    </div>
  );
}
