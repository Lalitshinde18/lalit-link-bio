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
  return days.map((day) => ({ ...day, height: Math.max(8, Math.round((day.value / max) * 100)) }));
}

export function AdminDashboard({ data }) {
  const totalClicks = getTotalClicks(data.analytics.linkClicks);
  const ctr = data.analytics.totalViews ? Math.round((totalClicks / data.analytics.totalViews) * 100) : 0;
  const activeLinks = data.links.filter((link) => link.active).length;
  const weeklyViews = getWeeklyViews(data.analytics.events);
  const stats = [
    { label: "Total Views", value: data.analytics.totalViews.toLocaleString() },
    { label: "Link Clicks", value: totalClicks.toLocaleString() },
    { label: "CTR", value: `${ctr}%` },
  ];

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <AdminCard key={stat.label}>
            <p className="text-sm font-semibold text-text-muted">{stat.label}</p>
            <div className="mt-3 flex items-end justify-between gap-3">
              <strong className="text-3xl font-bold">{stat.value}</strong>
            </div>
          </AdminCard>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <AdminCard>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold">Weekly Views</h2>
            <Icon name="BarChart3" className="h-5 w-5 text-primary" />
          </div>
          <div className="flex h-64 items-end gap-3">
            {weeklyViews.map((item) => (
              <div key={item.day} className="flex flex-1 flex-col items-center gap-3">
                <div className="flex h-52 w-full items-end rounded-full bg-white/[0.045] p-1">
                  <span
                    className="w-full rounded-full bg-gradient-to-t from-primary-strong to-cyan shadow-soft-glow"
                    style={{ height: `${item.height}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-text-muted">{item.day}</span>
              </div>
            ))}
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="text-lg font-bold">Live Profile</h2>
          <div className="mt-5 flex items-center gap-4">
            <img src={data.profile.avatar} alt="" className="h-16 w-16 rounded-full" />
            <div>
              <p className="font-bold">{data.profile.name}</p>
              <p className="text-sm text-text-muted">{data.profile.bio}</p>
            </div>
          </div>
          <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-sm font-semibold text-text-muted">Active Links</p>
            <strong className="mt-2 block text-3xl">{activeLinks}</strong>
          </div>
          <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-sm font-semibold text-text-muted">Last Profile View</p>
            <strong className="mt-2 block text-sm">
              {data.analytics.lastViewedAt ? new Date(data.analytics.lastViewedAt).toLocaleString() : "No views yet"}
            </strong>
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
