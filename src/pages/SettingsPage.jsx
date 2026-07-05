import { useMemo, useState } from "react";
import { AdminCard } from "../components/AdminCard.jsx";
import { Icon } from "../components/Icon.jsx";

function downloadJson(filename, payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function SettingsPage({ data, onQrSettingsChange, onProfileChange }) {
  const [message, setMessage] = useState("");
  const [profileDraft, setProfileDraft] = useState({
    name: data.profile.name || "",
    bio: data.profile.bio || "",
    avatar: data.profile.avatar || "",
  });
  const publicUrl = data.qrSettings.profileUrl || window.location.origin;
  const activeLinks = useMemo(() => data.links.filter((link) => link.active).length, [data.links]);

  async function copyPublicUrl() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setMessage("Public profile link copied.");
    } catch {
      setMessage("Copy failed. Select and copy the URL manually.");
    }
  }

  async function sharePublicUrl() {
    if (!navigator.share) {
      copyPublicUrl();
      return;
    }

    try {
      await navigator.share({
        title: data.profile.name,
        text: data.profile.bio,
        url: publicUrl,
      });
      setMessage("Share sheet opened.");
    } catch {
      setMessage("Share cancelled.");
    }
  }

  function useCurrentDomain() {
    const nextUrl = window.location.origin;
    onQrSettingsChange({ ...data.qrSettings, profileUrl: nextUrl });
    setMessage("Public URL updated from current domain.");
  }

  function exportBackup() {
    downloadJson("lalit-link-bio-backup.json", {
      exportedAt: new Date().toISOString(),
      profile: data.profile,
      links: data.links,
      appearance: data.appearance,
      analytics: data.analytics,
      qrSettings: data.qrSettings,
    });
    setMessage("Backup downloaded.");
  }

  function saveProfileSettings() {
    onProfileChange({ ...data.profile, ...profileDraft });
    setMessage("Profile settings saved.");
  }

  const securityItems = [
    { label: "Admin pages protected", ok: Boolean(data.currentUser) },
    { label: "Firebase Auth login active", ok: Boolean(data.currentUser?.email) },
    { label: "Only safe link protocols allowed", ok: true },
    { label: "Public page shows active links only", ok: true },
  ];

  return (
    <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
      <div className="grid gap-5">
        <AdminCard>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-lg font-bold">Profile Management</h2>
              <p className="mt-2 text-sm leading-6 text-text-muted">Update the public identity shown on your link-in-bio page.</p>
            </div>
            <img src={profileDraft.avatar || "/assets/lalit-profile.svg"} alt="" className="h-20 w-20 rounded-full border-2 border-primary/35 object-cover" />
          </div>
          <div className="mt-5 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold text-text-muted">
              Display Name
              <input className="form-input" value={profileDraft.name} onChange={(event) => setProfileDraft((current) => ({ ...current, name: event.target.value }))} />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-text-muted">
              Bio
              <textarea className="form-input min-h-28" value={profileDraft.bio} onChange={(event) => setProfileDraft((current) => ({ ...current, bio: event.target.value }))} />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-text-muted">
              Avatar URL
              <input className="form-input" value={profileDraft.avatar} onChange={(event) => setProfileDraft((current) => ({ ...current, avatar: event.target.value }))} />
            </label>
            <button type="button" onClick={saveProfileSettings} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-bold text-[#210f63]">
              <Icon name="Save" className="h-4 w-4" />
              Save Profile
            </button>
          </div>
        </AdminCard>

        <AdminCard>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-lg font-bold">Account</h2>
              <p className="mt-2 text-sm leading-6 text-text-muted">Firebase account connected to this creator hub.</p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-2 text-xs font-bold text-primary">
              <Icon name="ShieldCheck" className="h-4 w-4" />
              Secure MVP
            </span>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">Name</p>
              <p className="mt-2 truncate font-bold">{data.currentUser?.name || data.profile.name}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">Email</p>
              <p className="mt-2 truncate font-bold">{data.currentUser?.email || "Not available"}</p>
            </div>
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="text-lg font-bold">Public Profile URL</h2>
          <p className="mt-2 text-sm leading-6 text-text-muted">This is the URL used by QR code, copy buttons, and public sharing.</p>
          <div className="mt-5 grid gap-3">
            <input
              className="form-input"
              value={publicUrl}
              onChange={(event) => onQrSettingsChange({ ...data.qrSettings, profileUrl: event.target.value })}
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <button type="button" onClick={copyPublicUrl} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-bold text-[#210f63]">
                <Icon name="Copy" className="h-4 w-4" />
                Copy
              </button>
              <button type="button" onClick={sharePublicUrl} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-bold">
                <Icon name="Share2" className="h-4 w-4" />
                Share
              </button>
              <button type="button" onClick={useCurrentDomain} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-bold">
                <Icon name="Link2" className="h-4 w-4" />
                Use Domain
              </button>
            </div>
          </div>
        </AdminCard>
      </div>

      <div className="grid gap-5">
        <AdminCard>
          <h2 className="text-lg font-bold">Workspace Health</h2>
          <div className="mt-5 grid gap-3">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
                <p className="text-xs text-text-muted">Links</p>
                <p className="mt-2 text-2xl font-bold">{data.links.length}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
                <p className="text-xs text-text-muted">Active</p>
                <p className="mt-2 text-2xl font-bold">{activeLinks}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
                <p className="text-xs text-text-muted">Views</p>
                <p className="mt-2 text-2xl font-bold">{data.analytics.totalViews}</p>
              </div>
            </div>
            {securityItems.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-3">
                <span className="text-sm font-semibold text-text-muted">{item.label}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${item.ok ? "bg-primary/15 text-primary" : "bg-[#93000a]/30 text-[#ffdad6]"}`}>
                  {item.ok ? "OK" : "Check"}
                </span>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold">Subscription</h2>
              <p className="mt-2 text-sm leading-6 text-text-muted">Free MVP mode is active. Billing is not connected yet.</p>
            </div>
            <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">FREE</span>
          </div>
          <button type="button" disabled className="mt-5 inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-bold text-text-muted">
            Manage Billing Coming Soon
          </button>
        </AdminCard>

        <AdminCard>
          <h2 className="text-lg font-bold">Security</h2>
          <div className="mt-5 grid gap-3">
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.045] p-4">
              <div>
                <p className="text-sm font-bold">Password</p>
                <p className="mt-1 text-xs text-text-muted">Handled by Firebase Authentication.</p>
              </div>
              <span className="text-xs font-bold text-text-muted">Reset flow next</span>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.045] p-4">
              <div>
                <p className="text-sm font-bold">Two-Factor Authentication</p>
                <p className="mt-1 text-xs text-text-muted">Not enabled in the free MVP flow.</p>
              </div>
              <span className="rounded-full bg-white/[0.06] px-3 py-1 text-xs font-bold text-text-muted">Off</span>
            </div>
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="text-lg font-bold">Data Backup</h2>
          <p className="mt-2 text-sm leading-6 text-text-muted">Export your profile, links, appearance, QR settings, and analytics as a JSON backup.</p>
          {message && <div className="mt-5 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-semibold text-primary">{message}</div>}
          <button type="button" onClick={exportBackup} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-bold">
            <Icon name="Download" className="h-4 w-4" />
            Download Backup
          </button>
        </AdminCard>
      </div>
    </div>
  );
}
