import { AdminCard } from "../components/AdminCard.jsx";

function totalClicks(linkClicks) {
  return Object.values(linkClicks || {}).reduce((sum, count) => sum + count, 0);
}

export function AnalyticsPage({ links, analytics }) {
  const clicks = totalClicks(analytics.linkClicks);
  const topLinks = links
    .map((link) => ({ ...link, clicks: analytics.linkClicks[link.id] || 0 }))
    .sort((a, b) => b.clicks - a.clicks);
  const maxClicks = Math.max(...topLinks.map((link) => link.clicks), 1);
  const recentEvents = analytics.events || [];

  return (
    <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <AdminCard>
        <h2 className="text-lg font-bold">Top Performing Links</h2>
        <div className="mt-5 grid gap-5">
          {topLinks.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 text-sm font-semibold text-text-muted">
              No links available yet.
            </p>
          ) : (
            topLinks.map((link) => (
              <div key={link.id}>
                <div className="mb-2 flex justify-between gap-3 text-sm">
                  <span className="font-semibold">{link.title}</span>
                  <span className="text-text-muted">{link.clicks.toLocaleString()}</span>
                </div>
                <div className="h-3 rounded-full bg-white/[0.06]">
                  <div
                    className="h-3 rounded-full bg-gradient-to-r from-primary-strong to-cyan"
                    style={{ width: `${Math.max(4, (link.clicks / maxClicks) * 100)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </AdminCard>
      <div className="grid gap-5">
        <AdminCard>
          <h2 className="text-lg font-bold">Traffic Snapshot</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
              <p className="text-sm font-semibold text-text-muted">Views</p>
              <strong className="mt-3 block text-2xl">{analytics.totalViews.toLocaleString()}</strong>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
              <p className="text-sm font-semibold text-text-muted">Clicks</p>
              <strong className="mt-3 block text-2xl">{clicks.toLocaleString()}</strong>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
              <p className="text-sm font-semibold text-text-muted">CTR</p>
              <strong className="mt-3 block text-2xl">{analytics.totalViews ? Math.round((clicks / analytics.totalViews) * 100) : 0}%</strong>
            </div>
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="text-lg font-bold">Recent Events</h2>
          <div className="mt-5 grid gap-3">
            {recentEvents.length === 0 ? (
              <p className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 text-sm font-semibold text-text-muted">
                No analytics events yet. Visit the public profile or click a link to create events.
              </p>
            ) : (
              recentEvents.slice(0, 12).map((event, index) => (
                <div key={`${event.createdAt}-${index}`} className="rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-3">
                  <p className="text-sm font-bold">{event.type === "click" ? `Clicked ${event.title}` : "Profile viewed"}</p>
                  <p className="mt-1 text-xs text-text-muted">{new Date(event.createdAt).toLocaleString()}</p>
                </div>
              ))
            )}
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
