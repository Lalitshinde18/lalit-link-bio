import { useMemo, useState } from "react";
import { AdminCard } from "../components/AdminCard.jsx";
import { Icon } from "../components/Icon.jsx";
import { security } from "../services/storage.js";

const emptyLink = {
  title: "",
  url: "",
  icon: "Link2",
  active: true,
  featured: false,
};

const iconOptions = ["Link2", "Youtube", "Instagram", "Linkedin", "Github", "Sparkles", "BookOpen", "Mail", "PlayCircle"];
const githubUsernamePattern = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
const quickTemplates = [
  { title: "YouTube Channel", icon: "Youtube", url: "https://youtube.com/" },
  { title: "Instagram", icon: "Instagram", url: "https://instagram.com/" },
  { title: "LinkedIn", icon: "Linkedin", url: "https://linkedin.com/" },
  { title: "GitHub", icon: "Github", url: "https://github.com/" },
  { title: "Business / Contact", icon: "Mail", url: "mailto:hello@example.com" },
  { title: "AI Tools I Use", icon: "Sparkles", url: "https://example.com/ai-tools" },
];

function createId() {
  return `link_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function getYouTubeVideoId(value) {
  const raw = value.trim();
  if (!raw) return "";

  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return url.pathname.split("/").filter(Boolean)[0] || "";
    if (!host.endsWith("youtube.com")) return "";
    if (url.searchParams.get("v")) return url.searchParams.get("v");
    const parts = url.pathname.split("/").filter(Boolean);
    if (["shorts", "embed", "live"].includes(parts[0])) return parts[1] || "";
  } catch {
    return "";
  }

  return "";
}

function getYouTubeThumbnail(url) {
  const videoId = getYouTubeVideoId(url);
  return videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : "";
}

export function LinksManager({ links, profile, analytics, onLinksChange, onProfileChange }) {
  const [draft, setDraft] = useState(emptyLink);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [githubUsername, setGithubUsername] = useState("");
  const [search, setSearch] = useState("");
  const sortedLinks = useMemo(() => [...links].sort((a, b) => a.order - b.order), [links]);
  const filteredLinks = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return sortedLinks;
    return sortedLinks.filter((link) => `${link.title} ${link.url}`.toLowerCase().includes(query));
  }, [search, sortedLinks]);
  const activeCount = sortedLinks.filter((link) => link.active).length;
  const totalClicks = Object.values(analytics?.linkClicks || {}).reduce((sum, count) => sum + Number(count || 0), 0);

  function updateProfile(field, value) {
    setProfileMessage("");
    setProfileError("");
    onProfileChange({ ...profile, [field]: value });
  }

  function updateLatestVideo(field, value) {
    setProfileMessage("");
    setProfileError("");
    onProfileChange({ ...profile, latestVideo: { ...profile.latestVideo, [field]: value } });
  }

  function updateLatestVideoUrl(value) {
    const thumbnail = getYouTubeThumbnail(value);
    const nextVideo = {
      ...profile.latestVideo,
      url: value,
      thumbnail: value.trim() ? thumbnail || "/assets/video-thumbnail.svg" : "/assets/video-thumbnail.svg",
    };

    setProfileError("");
    if (!value.trim()) {
      setProfileMessage("Latest video URL cleared.");
    } else if (thumbnail) {
      setProfileMessage("YouTube video saved. Preview thumbnail updated.");
    } else {
      setProfileMessage("URL saved. Auto thumbnail preview works best with YouTube links.");
    }
    onProfileChange({ ...profile, latestVideo: nextVideo });
  }

  function saveLatestVideo() {
    const url = profile.latestVideo?.url?.trim() || "";
    if (!url) {
      setProfileError("Please paste your YouTube video URL.");
      setProfileMessage("");
      return;
    }
    if (!/^https?:\/\//i.test(url)) {
      setProfileError("Video URL must start with https://");
      setProfileMessage("");
      return;
    }

    const thumbnail = getYouTubeThumbnail(url);
    onProfileChange({
      ...profile,
      latestVideo: {
        ...profile.latestVideo,
        title: profile.latestVideo?.title?.trim() || "Latest YouTube Video",
        thumbnail: thumbnail || profile.latestVideo?.thumbnail || "/assets/video-thumbnail.svg",
      },
    });
    setProfileError("");
    setProfileMessage(thumbnail ? "Latest video saved in Firebase and preview is ready." : "Latest video saved in Firebase.");
  }

  function resetAvatar() {
    onProfileChange({ ...profile, avatar: "/assets/lalit-profile.svg" });
    setProfileMessage("Avatar reset to default.");
    setProfileError("");
  }

  function useGithubAvatar() {
    const username = githubUsername.trim().replace(/^@/, "");
    if (!githubUsernamePattern.test(username)) {
      setProfileError("Please enter a valid GitHub username.");
      setProfileMessage("");
      return;
    }

    onProfileChange({ ...profile, avatar: `https://github.com/${username}.png` });
    setProfileError("");
    setProfileMessage("GitHub profile photo saved as avatar.");
  }

  function resetForm() {
    setDraft(emptyLink);
    setEditingId(null);
    setError("");
  }

  function saveLink(event) {
    event.preventDefault();
    const title = security.sanitizeText(draft.title);
    let url = "";

    if (!title) {
      setError("Link title is required.");
      return;
    }
    try {
      url = security.assertSafeUrl(draft.url);
    } catch (err) {
      setError(err.message);
      return;
    }

    if (editingId) {
      onLinksChange(
        sortedLinks.map((link) =>
          link.id === editingId ? { ...link, ...draft, title, url } : link
        )
      );
    } else {
      onLinksChange([
        ...sortedLinks,
        {
          ...draft,
          id: createId(),
          title,
          url,
          order: sortedLinks.length,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
    }

    resetForm();
  }

  function editLink(link) {
    setEditingId(link.id);
    setDraft({
      title: link.title,
      url: link.url,
      icon: link.icon,
      active: link.active,
      featured: link.featured,
    });
    setError("");
  }

  function deleteLink(linkId) {
    onLinksChange(sortedLinks.filter((link) => link.id !== linkId));
    if (editingId === linkId) resetForm();
  }

  function toggleLink(linkId) {
    onLinksChange(sortedLinks.map((link) => (link.id === linkId ? { ...link, active: !link.active } : link)));
  }

  function moveLink(linkId, direction) {
    const currentIndex = sortedLinks.findIndex((link) => link.id === linkId);
    const targetIndex = currentIndex + direction;
    if (targetIndex < 0 || targetIndex >= sortedLinks.length) return;
    const next = [...sortedLinks];
    const [item] = next.splice(currentIndex, 1);
    next.splice(targetIndex, 0, item);
    onLinksChange(next);
  }

  function useTemplate(template) {
    setDraft({ ...emptyLink, ...template, active: true, featured: template.icon === "Youtube" });
    setEditingId(null);
    setError("");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <div className="grid gap-5">
        <AdminCard>
          <h2 className="text-lg font-bold">Profile Details</h2>
          <div className="mt-5 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold text-text-muted">
              Name
              <input className="form-input" value={profile.name} onChange={(event) => updateProfile("name", event.target.value)} />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-text-muted">
              Bio
              <input className="form-input" value={profile.bio} onChange={(event) => updateProfile("bio", event.target.value)} />
            </label>
            <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.045] p-4">
              <div className="flex items-center gap-4">
                <img
                  src={profile.avatar}
                  alt="Current avatar preview"
                  className="h-16 w-16 rounded-full border-2 border-primary/40 object-cover"
                  onError={(event) => {
                    event.currentTarget.src = "/assets/lalit-profile.svg";
                  }}
                />
                <div>
                  <p className="text-sm font-bold text-text-main">Avatar Image</p>
                  <p className="text-xs leading-5 text-text-muted">Paste a public https image URL. Firebase Storage is not used.</p>
                </div>
              </div>
              <label className="grid gap-2 text-sm font-semibold text-text-muted">
                Avatar URL
                <input className="form-input" value={profile.avatar} onChange={(event) => updateProfile("avatar", event.target.value)} />
              </label>
              <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.045] p-3">
                <label className="grid gap-2 text-sm font-semibold text-text-muted">
                  GitHub Username
                  <input
                    className="form-input"
                    placeholder="github-username"
                    value={githubUsername}
                    onChange={(event) => {
                      setGithubUsername(event.target.value);
                      setProfileMessage("");
                      setProfileError("");
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={useGithubAvatar}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-bold text-[#210f63]"
                >
                  <Icon name="Github" className="h-4 w-4" />
                  Use GitHub Photo
                </button>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={resetAvatar}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-bold"
                >
                  <Icon name="X" className="h-4 w-4" />
                  Reset
                </button>
              </div>
              {profileMessage && (
                <div className="rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-semibold text-primary">
                  {profileMessage}
                </div>
              )}
              {profileError && (
                <div className="rounded-2xl border border-[#ffb4ab]/30 bg-[#93000a]/25 px-4 py-3 text-sm font-semibold text-[#ffdad6]">
                  {profileError}
                </div>
              )}
            </div>
            <div className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.045] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-text-main">Latest Video</p>
                  <p className="text-xs leading-5 text-text-muted">Paste a YouTube link to update the public preview thumbnail automatically.</p>
                </div>
                <button
                  type="button"
                  onClick={saveLatestVideo}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-bold text-[#210f63]"
                >
                  <Icon name="Save" className="h-4 w-4" />
                  Save Video
                </button>
              </div>
              <label className="grid gap-2 text-sm font-semibold text-text-muted">
                Latest Video Title
                <input
                  className="form-input"
                  value={profile.latestVideo?.title || ""}
                  onChange={(event) => updateLatestVideo("title", event.target.value)}
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-text-muted">
                Latest Video URL
                <input
                  className="form-input"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={profile.latestVideo?.url || ""}
                  onChange={(event) => updateLatestVideoUrl(event.target.value)}
                />
              </label>
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-background">
                <img
                  src={profile.latestVideo?.thumbnail || "/assets/video-thumbnail.svg"}
                  alt="Latest video preview"
                  className="aspect-video w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.src = "/assets/video-thumbnail.svg";
                  }}
                />
                <div className="p-4">
                  <p className="text-sm font-bold text-text-main">{profile.latestVideo?.title || "Latest YouTube Video"}</p>
                  <p className="mt-1 break-all text-xs text-text-muted">{profile.latestVideo?.url || "No video URL saved yet."}</p>
                </div>
              </div>
            </div>
          </div>
        </AdminCard>

        <AdminCard>
          <div className="mb-5 flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold">My Links</h2>
                <p className="mt-1 text-sm text-text-muted">{activeCount} active, {sortedLinks.length - activeCount} hidden, {totalClicks} total clicks</p>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-2 text-sm font-semibold text-text-muted">{sortedLinks.length} saved</span>
            </div>
            <label className="relative block">
              <Icon name="Search" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <input
                className="form-input pl-11"
                placeholder="Search links by title or URL"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          </div>
          {sortedLinks.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-6 text-center text-sm font-semibold text-text-muted">
              No links yet. Add your first link from the form.
            </div>
          ) : filteredLinks.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-6 text-center text-sm font-semibold text-text-muted">
              No links match your search.
            </div>
          ) : (
            <div className="grid gap-3">
              {filteredLinks.map((link) => {
                const index = sortedLinks.findIndex((item) => item.id === link.id);
                const clicks = Number(analytics?.linkClicks?.[link.id] || 0);
                return (
                <article
                  key={link.id}
                  className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.045] p-4 xl:grid-cols-[1fr_auto] xl:items-center"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
                      <Icon name={link.icon} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold">{link.title}</p>
                      <p className="truncate text-sm text-text-muted">{link.url}</p>
                      <p className="mt-1 text-xs font-semibold text-primary">{clicks} clicks</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => toggleLink(link.id)}
                      className={`rounded-xl px-3 py-2 text-xs font-bold ${
                        link.active ? "bg-primary text-[#210f63]" : "border border-white/10 text-text-muted"
                      }`}
                    >
                      {link.active ? "Active" : "Hidden"}
                    </button>
                    <button type="button" onClick={() => moveLink(link.id, -1)} disabled={index === 0} className="icon-action">
                      <Icon name="MoveUp" className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => moveLink(link.id, 1)} disabled={index === sortedLinks.length - 1} className="icon-action">
                      <Icon name="MoveDown" className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => editLink(link)} className="icon-action">
                      <Icon name="Edit3" className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => deleteLink(link.id)} className="icon-action hover:text-[#ffb4ab]">
                      <Icon name="Trash2" className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
              })}
            </div>
          )}
        </AdminCard>
      </div>

      <AdminCard>
        <h2 className="text-lg font-bold">{editingId ? "Edit Link" : "Add Link"}</h2>
        <div className="mt-4 grid gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">Quick templates</p>
          <div className="flex flex-wrap gap-2">
            {quickTemplates.map((template) => (
              <button
                key={template.title}
                type="button"
                onClick={() => useTemplate(template)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2 text-xs font-bold text-text-muted transition hover:border-primary/30 hover:text-primary"
              >
                <Icon name={template.icon} className="h-3.5 w-3.5" />
                {template.title}
              </button>
            ))}
          </div>
        </div>
        <form className="mt-5 grid gap-4" onSubmit={saveLink}>
          <label className="grid gap-2 text-sm font-semibold text-text-muted">
            Title
            <input
              className="form-input"
              placeholder="Business / Contact"
              value={draft.title}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-text-muted">
            URL
            <input
              className="form-input"
              placeholder="https://example.com or yourmail@gmail.com"
              value={draft.url}
              onChange={(event) => setDraft({ ...draft, url: event.target.value })}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-text-muted">
            Icon
            <select className="form-input" value={draft.icon} onChange={(event) => setDraft({ ...draft, icon: event.target.value })}>
              {iconOptions.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-3 text-sm font-bold">
            Active
            <input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} />
          </label>
          <label className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-3 text-sm font-bold">
            Featured border
            <input type="checkbox" checked={draft.featured} onChange={(event) => setDraft({ ...draft, featured: event.target.checked })} />
          </label>
          {error && (
            <div className="rounded-2xl border border-[#ffb4ab]/30 bg-[#93000a]/25 px-4 py-3 text-sm font-semibold text-[#ffdad6]">
              {error}
            </div>
          )}
          <button className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-bold text-[#210f63]">
            <Icon name={editingId ? "Check" : "Link2"} className="h-4 w-4" />
            {editingId ? "Save Link" : "Add Link"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-bold"
            >
              <Icon name="X" className="h-4 w-4" />
              Cancel
            </button>
          )}
        </form>
      </AdminCard>
    </div>
  );
}
