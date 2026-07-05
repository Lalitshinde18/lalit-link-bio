import { AdminCard } from "../components/AdminCard.jsx";
import { Icon } from "../components/Icon.jsx";

const buttonStyles = [
  { id: "glass", label: "Solid Glass", preview: "border-white/10 bg-white/[0.075]" },
  { id: "solid", label: "Glow Fill", preview: "border-primary/30 bg-primary/20" },
  { id: "wire", label: "Ghost Wire", preview: "border-primary/45 bg-transparent" },
  { id: "soft", label: "Soft Tonal", preview: "border-white/10 bg-white/[0.035]" },
];

export function AppearancePage({ profile, links, appearance, onAppearanceChange }) {
  const themes = Object.values(appearance.themes || {});
  const activeLinks = links.filter((link) => link.active).slice(0, 4);

  function updateAppearance(next) {
    onAppearanceChange({ ...appearance, ...next });
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_420px]">
      <div className="grid gap-5">
        <AdminCard>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Appearance Engine</p>
              <h2 className="mt-2 text-xl font-bold">Curated Themes</h2>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-bold text-text-muted">Saved automatically</span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {themes.map((theme) => {
              const active = appearance.themeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => updateAppearance({ themeId: theme.id })}
                  className={`rounded-2xl border p-4 text-left transition hover:-translate-y-1 ${
                    active ? "border-primary bg-primary/10 shadow-soft-glow" : "border-white/10 bg-white/[0.045]"
                  }`}
                >
                  <div className="h-24 rounded-2xl" style={{ background: `linear-gradient(135deg, ${theme.primaryStrong}, ${theme.secondary})` }} />
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="font-bold">{theme.name}</p>
                    {active && <Icon name="Check" className="h-4 w-4 text-primary" />}
                  </div>
                  <p className="mt-1 text-sm text-text-muted">{active ? "Active" : "Tap to apply"}</p>
                </button>
              );
            })}
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="text-xl font-bold">Button Geometry</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {buttonStyles.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => updateAppearance({ buttonStyle: style.id })}
                className={`rounded-2xl border p-4 transition hover:-translate-y-1 ${
                  appearance.buttonStyle === style.id ? "border-primary bg-primary/10" : "border-white/10 bg-white/[0.045]"
                }`}
              >
                <div className={`grid h-20 place-items-center rounded-xl border ${style.preview}`}>
                  <span className="h-4 w-24 rounded-full bg-current opacity-40" />
                </div>
                <p className="mt-3 text-sm font-bold">{style.label}</p>
              </button>
            ))}
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="text-xl font-bold">Profile Controls</h2>
          <div className="mt-5 grid gap-5">
            <label className="grid gap-3 text-sm font-semibold text-text-muted">
              Card Glass Opacity: {appearance.cardOpacity}%
              <input type="range" min="35" max="85" value={appearance.cardOpacity} onChange={(event) => updateAppearance({ cardOpacity: Number(event.target.value) })} />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-text-muted">
              Profile Layout
              <select className="form-input" value={appearance.profileLayout || "center"} onChange={(event) => updateAppearance({ profileLayout: event.target.value })}>
                <option value="center">Centered Creator</option>
                <option value="compact">Compact Header</option>
              </select>
            </label>
          </div>
        </AdminCard>

        <AdminCard>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold">Custom CSS Notes</h2>
              <p className="mt-2 text-sm text-text-muted">Stored as notes only for safety. It is not executed on the public profile.</p>
            </div>
            <span className="rounded-full bg-white/[0.06] px-3 py-2 text-xs font-bold text-text-muted">Pro-safe</span>
          </div>
          <textarea
            className="form-input mt-5 min-h-36 font-mono text-sm"
            placeholder=".link-card { border-radius: 18px; }"
            value={appearance.customCssNote || ""}
            onChange={(event) => updateAppearance({ customCssNote: event.target.value })}
          />
        </AdminCard>
      </div>

      <AdminCard className="xl:sticky xl:top-8 xl:h-fit">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Live Preview</p>
            <h2 className="mt-2 text-xl font-bold">Mobile Profile</h2>
          </div>
          <Icon name="Smartphone" className="h-5 w-5 text-primary" />
        </div>
        <div className="mx-auto mt-6 w-full max-w-[330px] rounded-[42px] border-[10px] border-[#252938] bg-background p-5 text-center shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
          <div className={appearance.profileLayout === "compact" ? "flex items-center gap-3 text-left" : "text-center"}>
            <img src={profile.avatar} alt="" className="h-20 w-20 rounded-full border-4 border-primary/35 object-cover" />
            <div className={appearance.profileLayout === "compact" ? "min-w-0" : ""}>
              <p className="mt-3 truncate font-bold">{profile.name}</p>
              <p className="mt-1 text-xs leading-5 text-text-muted">{profile.bio}</p>
            </div>
          </div>
          <div className="mt-5 grid gap-2">
            {activeLinks.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.055] px-3 py-3 text-xs font-bold text-text-muted">No active links</div>
            ) : (
              activeLinks.map((link) => (
                <div
                  key={link.id}
                  className={`flex items-center justify-between rounded-2xl border px-3 py-3 text-xs font-bold ${
                    appearance.buttonStyle === "solid"
                      ? "border-primary/30 bg-primary/20"
                      : appearance.buttonStyle === "wire"
                        ? "border-primary/45 bg-transparent"
                        : appearance.buttonStyle === "soft"
                          ? "border-white/10 bg-white/[0.035]"
                          : "border-white/10 bg-white/[0.075]"
                  }`}
                >
                  <span className="truncate">{link.title}</span>
                  <Icon name="ArrowUpRight" className="h-3.5 w-3.5 text-primary" />
                </div>
              ))
            )}
          </div>
          {profile.latestVideo?.url && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.055] text-left">
              <img src={profile.latestVideo.thumbnail || "/assets/video-thumbnail.svg"} alt="" className="aspect-video w-full object-cover" />
              <div className="p-3">
                <p className="line-clamp-2 text-xs font-bold">{profile.latestVideo.title || "Latest YouTube Video"}</p>
              </div>
            </div>
          )}
          <p className="mt-5 text-[11px] font-semibold text-text-muted">Powered by LuminaBio</p>
        </div>
      </AdminCard>
    </div>
  );
}
