import type { Metadata } from "next";
import { cookies } from "next/headers";
import { blogs } from "@/content/blogs";
import { getDashboard, type Dashboard, type Ranked } from "@/lib/analytics";
import { checkSession, STATS_COOKIE, statsConfigured } from "@/lib/stats-auth";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Stats · Kalpak Goshikwar",
  robots: { index: false, follow: false },
};

const card =
  "w-full py-6 px-4 md:px-8 rounded-2xl bg-radial-[at_0_0] from-[#4a526640] from-0% to-[#ffffff0a] backdrop-blur-30 border border-white/10 shadow-container";

const nf = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const fmt = (n: number) => nf.format(n);

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[var(--background-color)] py-10 px-4 2xl:px-20">
      <div className="max-w-7xl mx-auto space-y-8">{children}</div>
    </main>
  );
}

export default async function StatsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const authed = checkSession((await cookies()).get(STATS_COOKIE)?.value);

  if (!authed) {
    return (
      <Shell>
        <div className={cn(card, "max-w-md mx-auto mt-24 space-y-6")}>
          <div className="space-y-1">
            <h1 className="text-3xl font-[500] text-primary-font">Stats</h1>
            <p className="text-sm text-gray-600">
              {statsConfigured()
                ? "Enter your stats key to view the dashboard."
                : "Set a STATS_KEY environment variable (8+ characters) to enable this page."}
            </p>
          </div>
          {statsConfigured() && (
            <form method="post" action="/api/stats/login" className="space-y-3">
              <input
                type="password"
                name="key"
                required
                autoComplete="current-password"
                placeholder="Stats key"
                className="w-full rounded-full border border-secondary/30 bg-white/60 px-5 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
              />
              {error && <p className="text-xs text-red-600 px-2">That key didn&apos;t match.</p>}
              <button
                type="submit"
                className="w-full rounded-full py-2 px-6 text-white bg-gradient-to-r from-primary via-secondary to-primary bg-[length:200%_auto] hover:bg-[position:100%_center] transition-all duration-500 shadow-[0px_0px_2px_rgba(0,0,0,0.56),0px_0px_6px_rgba(44,44,44,0.61)]"
              >
                Unlock
              </button>
            </form>
          )}
        </div>
      </Shell>
    );
  }

  const data = await getDashboard(blogs.map((b) => b.slug)).catch((e) => {
    console.error("[stats]", e);
    return null;
  });

  return (
    <Shell>
      <header className={cn(card, "flex flex-wrap items-center justify-between gap-4")}>
        <div>
          <h1 className="text-3xl md:text-4xl font-[500] text-primary-font">Stats</h1>
          <p className="text-sm text-gray-600">
            Cookieless analytics · visitors are unique per day · times in UTC
          </p>
        </div>
        <form method="post" action="/api/stats/logout">
          <button className="text-sm text-secondary rounded-full px-4 py-2 hover:bg-secondary/10 transition-colors">
            Lock
          </button>
        </form>
      </header>
      {data ? (
        <DashboardView data={data} />
      ) : (
        <div className={card}>
          <p className="text-sm text-gray-600">
            No database connected. Add an Upstash Redis integration on Vercel (or set
            UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN) and redeploy.
          </p>
        </div>
      )}
    </Shell>
  );
}

function DashboardView({ data }: { data: Dashboard }) {
  const { kpi, top } = data;
  const blogTotals = data.blogs.reduce(
    (a, b) => ({ reads: a.reads + b.reads, likes: a.likes + b.likes, shares: a.shares + b.shares }),
    { reads: 0, likes: 0, shares: 0 }
  );
  const minutes = Math.floor(kpi.avgEngagement / 60);
  const seconds = kpi.avgEngagement % 60;

  return (
    <>
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
        <Kpi label="Visitors today" value={kpi.visitorsToday} sub={`${fmt(kpi.viewsToday)} views`} />
        <Kpi label="Visitors · 7 days" value={kpi.visitors7} sub={`${fmt(kpi.views7)} views`} />
        <Kpi label="Visitors · 30 days" value={kpi.visitors30} sub={`${fmt(kpi.views30)} views`} />
        <Kpi label="All time" value={kpi.visitorsTotal} sub={`${fmt(kpi.viewsTotal)} views`} />
        <Kpi
          label="Avg. time on site"
          text={`${minutes}m ${seconds.toString().padStart(2, "0")}s`}
          sub="engaged, tab visible"
        />
        <Kpi label="Blog reads" value={blogTotals.reads} sub="opens, all posts" />
        <Kpi label="Blog likes" value={blogTotals.likes} />
        <Kpi label="Blog shares" value={blogTotals.shares} />
      </section>

      <section className={cn(card, "space-y-4")}>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-xl font-[500] text-primary-font">Last 30 days</h2>
          <div className="flex gap-4 text-xs text-gray-600">
            <Legend className="bg-secondary/25" label="Page views" />
            <Legend className="bg-gradient-to-t from-primary to-secondary" label="Visitors" />
          </div>
        </div>
        <BarChart days={data.days} pv={data.series.pv} uv={data.series.uv} />
      </section>

      <section className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-8">
        <TopList title="Countries" rows={top.country} />
        <TopList title="Cities" rows={top.city} />
        <TopList title="Referrers" rows={top.referrer} />
        <TopList title="Campaigns (UTM)" rows={top.utm} empty="Add ?utm_source=… to links you share" />
        <TopList title="Devices" rows={top.device} />
        <TopList title="Browsers" rows={top.browser} />
        <TopList title="Operating systems" rows={top.os} />
        <TopList title="Sections viewed" rows={top.section} />
        <TopList title="Pages" rows={top.path} />
        <TopList title="Link clicks" rows={top.click} className="md:col-span-2 xl:col-span-3" />
      </section>

      <section className={cn(card, "space-y-4 overflow-x-auto")}>
        <h2 className="text-xl font-[500] text-primary-font">Blogs</h2>
        <table className="w-full text-sm min-w-[640px]">
          <thead className="text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="py-2 font-normal">Post</th>
              <th className="py-2 font-normal text-right">Reads</th>
              <th className="py-2 font-normal text-right">Finished</th>
              <th className="py-2 font-normal text-right">Likes</th>
              <th className="py-2 font-normal text-right">Shares</th>
              <th className="py-2 font-normal text-right">By channel</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-secondary/10">
            {data.blogs.map((b) => {
              const blog = blogs.find((x) => x.slug === b.slug);
              const channels = Object.entries(b.byChannel).filter(([, v]) => v > 0);
              return (
                <tr key={b.slug}>
                  <td className="py-3 pr-4 text-primary-font">{blog?.title ?? b.slug}</td>
                  <td className="py-3 text-right tabular-nums" title={`${b.inline} on site · ${b.external} external`}>
                    {fmt(b.reads)}
                  </td>
                  <td className="py-3 text-right tabular-nums">{blog?.md ? fmt(b.completes) : "—"}</td>
                  <td className="py-3 text-right tabular-nums">{fmt(b.likes)}</td>
                  <td className="py-3 text-right tabular-nums">{fmt(b.shares)}</td>
                  <td className="py-3 text-right text-xs text-gray-500">
                    {channels.length ? channels.map(([c, v]) => `${c} ${v}`).join(" · ") : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </>
  );
}

function Kpi({ label, value, text, sub }: { label: string; value?: number; text?: string; sub?: string }) {
  return (
    <div className={cn(card, "space-y-1")}>
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
      <p className="text-3xl font-[500] text-primary-font tabular-nums">{text ?? fmt(value ?? 0)}</p>
      {sub && <p className="text-xs text-gray-500">{sub}</p>}
    </div>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("inline-block h-2.5 w-2.5 rounded-sm", className)} />
      {label}
    </span>
  );
}

function BarChart({ days, pv, uv }: { days: string[]; pv: number[]; uv: number[] }) {
  const max = Math.max(1, ...pv, ...uv);
  return (
    <div>
      <div className="flex items-end gap-[3px] md:gap-1.5 h-48">
        {days.map((d, i) => (
          <div
            key={d}
            className="group relative flex-1 h-full flex items-end"
            title={`${d}: ${pv[i]} views · ${uv[i]} visitors`}
          >
            <div
              className="absolute bottom-0 inset-x-0 rounded-t-md bg-secondary/25 transition-colors group-hover:bg-secondary/40"
              style={{ height: `${(pv[i] / max) * 100}%` }}
            />
            <div
              className="relative w-full rounded-t-md bg-gradient-to-t from-primary to-secondary"
              style={{ height: `${(uv[i] / max) * 100}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-gray-500 font-[family-name:var(--font-ibm-mono)]">
        <span>{days[0]}</span>
        <span>{days[days.length - 1]}</span>
      </div>
    </div>
  );
}

function TopList({
  title,
  rows,
  empty = "No data yet",
  className,
}: {
  title: string;
  rows: Ranked;
  empty?: string;
  className?: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className={cn(card, "space-y-3", className)}>
      <h3 className="text-sm font-[500] text-primary-font">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-xs text-gray-500">{empty}</p>
      ) : (
        <ul className="space-y-1.5">
          {rows.map((r) => (
            <li key={r.name} className="relative flex items-center justify-between gap-3 text-sm px-2 py-1">
              <span
                className="absolute inset-y-0 left-0 rounded-md bg-gradient-to-r from-primary/15 to-secondary/15"
                style={{ width: `${(r.value / max) * 100}%` }}
              />
              <span className="relative truncate">{r.name}</span>
              <span className="relative tabular-nums text-gray-600">{fmt(r.value)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
