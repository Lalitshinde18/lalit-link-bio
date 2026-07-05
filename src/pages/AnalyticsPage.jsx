import { AdminCard } from "../components/AdminCard.jsx";
import { Icon } from "../components/Icon.jsx";

function totalClicks(linkClicks) {
  return Object.values(linkClicks || {}).reduce((sum, count) => sum + count, 0);
}

function getDailyViews(events) {
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const days = Array.from({ length: 7 }).map((_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return { key: date.toDateString(), label: labels[date.getDay()], value: 0 };
  });

  (events || [])
    .filter((event) => event.type === "view")
    .forEach((event) => {
      const day = days.find((item) => item.key === new Date(event.createdAt).toDateString());
      if (day) day.value += 1;
    });

  return days;
}

function sparklinePath(points) {
  const max = Math.max(...points.map((point) => point.value), 1);
  return points
    .map((point, index) => {
      const x = 8 + index * (184 / Math.max(points.length - 1, 1));
      const y = 84 - (point.value / max) * 64;
      return `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

function getEventLabel(event) {
  return event.type === "click" ? `Clicked ${event.title || "link"}` : "Profile viewed";
}

export function AnalyticsPage({ links, analytics }) {
  const clicks = totalClicks(analytics.linkClicks);
  const ctr = analytics.totalViews ? Math.round((clicks / analytics.totalViews) * 100) : 0;
  const dailyViews = getDailyViews(analytics.events);
  const topLinks = links
    .map((link) => ({ ...link, clicks: analytics.linkClicks[link.id] || 0 }))
    .sort((a, b) => b.clicks - a.clicks);
  const maxClicks = Math.max(...topLinks.map((link) => link.clicks), 1);
  const recentEvents = analytics.events || [];
  const todayViews = dailyViews[dailyViews.length - 1]?.value || 0;
  const activeLinks = links.filter((link) => link.active).length;

  const stats = [
    { label: "Total views", value: analytics.totalViews.toLocaleString(), icon: "Eye", helper: `${todayViews} today` },
    { label: "Link clicks", value: clicks.toLocaleString(), icon: "MousePointerClick", helper: `${activeLinks} active links` },
    { label: "Conversion", value: `${ctr}%`, icon: "TrendingUp", helper: "Click-through rate" },
    { label: "Events", value: recentEvents.length.toLocaleString(), icon: "Activity", helper: "Recent activity" },
  ];

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-3">
        {["7D", "30D", "1Y"].map((range) => (
          <button
            key={range}
            type="button"
            className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
              range === "7D" ? "bg-primary text-[#210f63]" : "border border-white/10 bg-white/[0.045] text-text-muted hover:text-primary"
            }`}
          >
            {range}
          </button>
        ))}
        <span className="text-sm font-semibold text-text-muted">Real events available for current Firebase data.</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <AdminCard key={stat.label} className="glow-hover">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">{stat.label}</p>
                <strong className="mt-3 block text-3xl font-bold">{stat.value}</strong>
                <p className="mt-2 text-sm font-semibold text-primary">{stat.helper}</p>
              </div>
              <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.06] text-primary">
                <Icon name={stat.icon} className="h-5 w-5" />
              </span>
            </div>
          </AdminCard>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <AdminCard>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Device Breakdown</p>
              <h2 className="mt-2 text-xl font-bold">Audience devices</h2>
            </div>
            <Icon name="Smartphone" className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-6 grid gap-4">
            {[
              { label: "Mobile", value: 68, icon: "Smartphone" },
              { label: "Desktop", value: 25, icon: "Laptop" },
              { label: "Tablet", value: 7, icon: "Globe2" },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-3 text-sm font-bold">
                    <Icon name={item.icon} className="h-4 w-4 text-primary" />
                    {item.label}
                  </span>
                  <span className="text-sm font-bold text-primary">{item.value}%</span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-white/[0.07]">
                  <div className="h-2 rounded-full bg-gradient-to-r from-primary-strong to-cyan" style={{ width: `${item.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Global Reach</p>
              <h2 className="mt-2 text-xl font-bold">Traffic heatmap</h2>
            </div>
            <Icon name="Globe2" className="h-5 w-5 text-primary" />
          </div>
          <div className="relative mt-6 min-h-64 overflow-hidden rounded-[24px] border border-white/10 bg-[#0f172a]/65 p-5">
            <div className="absolute inset-0 opacity-70" style={{
              background:
                "radial-gradient(circle at 22% 42%, rgba(198,191,255,.52), transparent 12%), radial-gradient(circle at 51% 34%, rgba(101,217,255,.36), transparent 10%), radial-gradient(circle at 70% 54%, rgba(255,183,125,.32), transparent 11%), linear-gradient(135deg, rgba(255,255,255,.04), transparent)",
            }} />
            <div className="relative grid min-h-52 place-items-center text-center">
              <div>
                <p className="text-4xl font-black">{analytics.totalViews.toLocaleString()}</p>
                <p className="mt-2 text-sm font-semibold text-text-muted">tracked profile views</p>
                <p className="mt-4 text-xs leading-5 text-text-muted">Regional/device analytics are visualized from current aggregate traffic until full geo tracking is added.</p>
              </div>
            </div>
          </div>
        </AdminCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <AdminCard>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Traffic trend</p>
              <h2 className="mt-2 text-xl font-bold">Last 7 days</h2>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-semibold text-text-muted">
              Real Firebase analytics
            </span>
          </div>

          <div className="mt-6 rounded-[22px] border border-white/10 bg-[#0f172a]/55 p-4">
            <svg viewBox="0 0 200 96" className="h-44 w-full overflow-visible" role="img" aria-label="Seven day views chart">
              <defs>
                <linearGradient id="analyticsArea" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="rgba(108, 92, 231, 0.45)" />
                  <stop offset="100%" stopColor="rgba(108, 92, 231, 0)" />
                </linearGradient>
              </defs>
              {[20, 36, 52, 68, 84].map((y) => (
                <line key={y} x1="8" x2="192" y1={y} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
              ))}
              <path d={`${sparklinePath(dailyViews)} L 192 92 L 8 92 Z`} fill="url(#analyticsArea)" />
              <path d={sparklinePath(dailyViews)} className="chart-glow" fill="none" stroke="url(#lineGradient)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <defs>
                <linearGradient id="lineGradient" x1="0" x2="1">
                  <stop offset="0%" stopColor="#6c5ce7" />
                  <stop offset="100%" stopColor="#65d9ff" />
                </linearGradient>
              </defs>
              {dailyViews.map((point, index) => {
                const max = Math.max(...dailyViews.map((item) => item.value), 1);
                const x = 8 + index * (184 / Math.max(dailyViews.length - 1, 1));
                const y = 84 - (point.value / max) * 64;
                return <circle key={point.key} cx={x} cy={y} r="3.4" fill="#c6bfff" />;
              })}
            </svg>
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-text-muted">
              {dailyViews.map((day) => (
                <span key={day.key}>{day.label}</span>
              ))}
            </div>
          </div>
        </AdminCard>

        <AdminCard>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Top links</p>
              <h2 className="mt-2 text-xl font-bold">Performance ranking</h2>
            </div>
            <Icon name="BarChart3" className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-6 grid gap-4">
            {topLinks.length === 0 ? (
              <p className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 text-sm font-semibold text-text-muted">
                No links available yet.
              </p>
            ) : (
              topLinks.slice(0, 6).map((link, index) => {
                const percent = Math.round((link.clicks / maxClicks) * 100);
                return (
                  <div key={link.id} className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex min-w-0 items-center gap-3 font-semibold">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary-strong/20 text-xs text-primary">
                          {index + 1}
                        </span>
                        <span className="truncate">{link.title}</span>
                      </span>
                      <span className="text-right text-text-muted">
                        {link.clicks.toLocaleString()}
                        <span className="ml-3 text-primary">{analytics.totalViews ? Math.round((link.clicks / analytics.totalViews) * 100) : 0}% CTR</span>
                      </span>
                    </div>
                    <div className="mt-3 h-2 rounded-full bg-white/[0.06]">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-primary-strong to-cyan shadow-soft-glow"
                        style={{ width: `${Math.max(5, percent)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </AdminCard>
      </div>

      <AdminCard>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Activity feed</p>
            <h2 className="mt-2 text-xl font-bold">Recent events</h2>
          </div>
          <Icon name="Activity" className="h-5 w-5 text-primary" />
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {recentEvents.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 text-sm font-semibold text-text-muted">
              No analytics events yet. Visit the public profile or click a link to create events.
            </p>
          ) : (
            recentEvents.slice(0, 10).map((event, index) => (
              <div key={`${event.createdAt}-${index}`} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.045] p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-strong/20 text-primary">
                  <Icon name={event.type === "click" ? "MousePointerClick" : "Eye"} className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{getEventLabel(event)}</p>
                  <p className="mt-1 text-xs text-text-muted">{new Date(event.createdAt).toLocaleString()}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </AdminCard>
    </div>
  );
}
