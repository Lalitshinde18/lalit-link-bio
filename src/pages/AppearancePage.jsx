import { AdminCard } from "../components/AdminCard.jsx";
import { Icon } from "../components/Icon.jsx";

export function AppearancePage({ profile, links, appearance, onAppearanceChange }) {
  const themes = Object.values(appearance.themes || {});
  const activeLinks = links.filter((link) => link.active).slice(0, 3);

  function updateAppearance(next) {
    onAppearanceChange({ ...appearance, ...next });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <AdminCard>
        <h2 className="text-lg font-bold">Theme Presets</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {themes.map((theme) => {
            const active = appearance.themeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => updateAppearance({ themeId: theme.id })}
                className={`rounded-2xl border p-4 text-left transition hover:-translate-y-1 ${
                  active ? "border-primary bg-primary/10" : "border-white/10 bg-white/[0.045]"
                }`}
              >
                <div
                  className="h-24 rounded-2xl"
                  style={{ background: `linear-gradient(135deg, ${theme.primaryStrong}, ${theme.secondary})` }}
                />
                <p className="mt-3 font-bold">{theme.name}</p>
                <p className="mt-1 text-sm text-text-muted">{active ? "Active" : "Tap to apply"}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-5">
          <label className="grid gap-3 text-sm font-semibold text-text-muted">
            Card Glass Opacity: {appearance.cardOpacity}%
            <input
              type="range"
              min="35"
              max="85"
              value={appearance.cardOpacity}
              onChange={(event) => updateAppearance({ cardOpacity: Number(event.target.value) })}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-text-muted">
            Button Style
            <select
              className="form-input"
              value={appearance.buttonStyle}
              onChange={(event) => updateAppearance({ buttonStyle: event.target.value })}
            >
              <option value="glass">Glass</option>
              <option value="solid">Solid Glow</option>
            </select>
          </label>
        </div>

        <div className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-primary/15 px-4 py-3 text-sm font-bold text-primary">
          <Icon name="Check" className="h-4 w-4" />
          Saved automatically
        </div>
      </AdminCard>
      <AdminCard>
        <h2 className="text-lg font-bold">Mini Preview</h2>
        <div className="mt-5 rounded-[24px] border border-white/10 bg-background p-5 text-center">
          <img src={profile.avatar} alt="" className="mx-auto h-20 w-20 rounded-full" />
          <p className="mt-3 font-bold">{profile.name}</p>
          <p className="mt-1 text-xs text-text-muted">{profile.bio}</p>
          <div className="mt-4 grid gap-2">
            {activeLinks.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.055] px-3 py-3 text-xs font-bold text-text-muted">
                No active links
              </div>
            ) : (
              activeLinks.map((link) => (
                <div key={link.id} className="rounded-2xl border border-white/10 bg-white/[0.055] px-3 py-3 text-xs font-bold">
                  {link.title}
                </div>
              ))
            )}
          </div>
          {profile.latestVideo?.url && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.055] text-left">
              <img
                src={profile.latestVideo.thumbnail || "/assets/video-thumbnail.svg"}
                alt="Latest video preview"
                className="aspect-video w-full object-cover"
                onError={(event) => {
                  event.currentTarget.src = "/assets/video-thumbnail.svg";
                }}
              />
              <div className="p-3">
                <p className="text-xs font-bold">{profile.latestVideo.title || "Latest YouTube Video"}</p>
              </div>
            </div>
          )}
        </div>
      </AdminCard>
    </div>
  );
}
