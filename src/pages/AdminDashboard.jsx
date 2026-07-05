import { AdminCard } from "../components/AdminCard.jsx";
import { Icon } from "../components/Icon.jsx";

function getTotalClicks(linkClicks) {
  return Object.values(linkClicks || {}).reduce((sum, count) => sum + count, 0);
}

function getWeeklyViews(events) {
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const days = Array.from({ length: 7 }).map((_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return {
      key: date.toDateString(),
      day: labels[date.getDay()],
      value: 0,
    };
  });

  (events || [])
    .filter((event) => event.type === "view")
    .forEach((event) => {
      const key = new Date(event.createdAt).toDateString();
      const day = days.find((item) => item.key === key);
      if (day) day.value += 1;
    });

  const max = Math.max(...days.map((day) => day.value), 1);
  return days.map((day) => ({ ...day, height: Math.max(10, Math.round((day.value / max) * 100)) }));
}

export function AdminDashboard({ data }) {
  const totalClicks = getTotalClicks(data.analytics.linkClicks);
  const ctr = data.analytics.totalViews ? Math.round((totalClicks / data.analytics.totalViews) * 100) : 0;
  const activeLinks = data.links.filter((link) => link.active).length;
  const weeklyViews = getWeeklyViews(data.analytics.events);
  const topLink = data.links
    .map((link) => ({ ...link, clicks: data.analytics.linkClicks[link.id] || 0 }))
    .sort((a, b) => b.clicks - a.clicks)[0];
  const stats = [
    { label: "Total Views", value: data.analytics.totalViews.toLocaleString(), icon: "Eye", helper: "All-time profile visits" },
    { label: "Link Clicks", value: totalClicks.toLocaleString(), icon: "MousePointerClick", helper: "Tracked public clicks" },
    { label: "CTR", value: `${ctr}%`, icon: "TrendingUp", helper: "Views to click rate" },
  ];

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <AdminCard key={stat.label} className="glow-hover">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">{stat.label}</p>
                <strong className="mt-3 block text-3xl font-bold">{stat.value}</strong>
                <p className="mt-2 text-sm text-text-muted">{stat.helper}</p>
              </div>
              <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.06] text-primary">
                <Icon name={stat.icon} className="h-5 w-5" />
              </span>
            </div>
          </AdminCard>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <AdminCard>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Momentum</p>
              <h2 className="mt-2 text-xl font-bold">Weekly Views</h2>
            </div>
            <Icon name="BarChart3" className="h-5 w-5 text-primary" />
          </div>
          <div className="flex h-72 items-end gap-3 rounded-[22px] border border-white/10 bg-[#0f172a]/55 p-4">
            {weeklyViews.map((item) => (
              <div key={item.day} className="flex flex-1 flex-col items-center gap-3">
                <div className="flex h-56 w-full items-end rounded-full bg-white/[0.045] p-1">
                  <span
                    className="w-full rounded-full bg-gradient-to-t from-primary-strong to-cyan shadow-soft-glow"
                    style={{ height: `${item.height}%` }}
                    title={`${item.value} views`}
                  />
                </div>
                <span className="text-xs font-semibold text-text-muted">{item.day}</span>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard>
          <div className="flex items-center gap-4">
            <img
              src={data.profile.avatar}
              alt=""
              className="h-16 w-16 rounded-full border-2 border-primary/40 object-cover shadow-soft-glow"
              onError={(event) => {
                event.currentTarget.src = "/assets/lalit-profile.svg";
              }}
            />
            <div className="min-w-0">
              <p className="truncate text-lg font-bold">{data.profile.name}</p>
              <p className="line-clamp-2 text-sm text-text-muted">{data.profile.bio}</p>
            </div>
          </div>
          <div className="mt-6 grid gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
              <p className="text-sm font-semibold text-text-muted">Active Links</p>
              <strong className="mt-2 block text-3xl">{activeLinks}</strong>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
              <p className="text-sm font-semibold text-text-muted">Top Link</p>
              <strong className="mt-2 block truncate text-sm">{topLink?.title || "No clicks yet"}</strong>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
              <p className="text-sm font-semibold text-text-muted">Last Profile View</p>
              <strong className="mt-2 block text-sm">
                {data.analytics.lastViewedAt ? new Date(data.analytics.lastViewedAt).toLocaleString() : "No views yet"}
              </strong>
            </div>
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
