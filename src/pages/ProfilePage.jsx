import { useEffect, useMemo, useRef } from "react";
import { Footer } from "../components/Footer.jsx";
import { LatestVideoCard } from "../components/LatestVideoCard.jsx";
import { LinkButton } from "../components/LinkButton.jsx";
import { ProfileHeader } from "../components/ProfileHeader.jsx";
import { SocialIcons } from "../components/SocialIcons.jsx";

const socialPlatforms = [
  {
    key: "youtube",
    label: "YouTube",
    icon: "Youtube",
    matches: ["youtube.com", "youtu.be", "youtube"],
  },
  {
    key: "instagram",
    label: "Instagram",
    icon: "Instagram",
    matches: ["instagram.com", "instagram"],
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: "Linkedin",
    matches: ["linkedin.com", "linkedin"],
  },
  {
    key: "github",
    label: "GitHub",
    icon: "Github",
    matches: ["github.com", "github"],
  },
];

function getSocialPlatform(link) {
  const haystack = `${link.icon || ""} ${link.title || ""} ${link.url || ""}`.toLowerCase();
  return socialPlatforms.find((platform) => platform.matches.some((match) => haystack.includes(match)));
}

function buildSocialsFromLinks(activeLinks) {
  const used = new Set();
  const socials = [];

  activeLinks.forEach((link) => {
    const platform = getSocialPlatform(link);
    if (!platform || used.has(platform.key)) return;
    used.add(platform.key);
    socials.push({
      id: `${platform.key}-${link.id}`,
      label: platform.label,
      icon: platform.icon,
      url: link.url,
      link,
    });
  });

  return socials.sort(
    (a, b) =>
      socialPlatforms.findIndex((platform) => platform.label === a.label) -
      socialPlatforms.findIndex((platform) => platform.label === b.label)
  );
}

export function ProfilePage({ data, onView, onLinkClick }) {
  const { profile, links } = data;
  const viewedRef = useRef(false);
  const activeLinks = useMemo(() => links.filter((link) => link.active), [links]);
  const socialLinks = useMemo(() => buildSocialsFromLinks(activeLinks), [activeLinks]);

  useEffect(() => {
    if (!viewedRef.current) {
      viewedRef.current = true;
      onView();
    }
  }, [onView]);

  function handleLinkClick(event, link) {
    event.preventDefault();
    onLinkClick(link);
    if (/^(mailto:|tel:)/i.test(link.url)) {
      window.location.href = link.url;
      return;
    }
    window.open(link.url, "_blank", "noopener,noreferrer");
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-5 py-8 text-text-main sm:px-6 sm:py-12">
      <div className="mesh-background" aria-hidden="true" />
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[430px] flex-col justify-center">
        <section className="profile-shell animate-rise rounded-[32px] px-4 py-7 sm:px-6 sm:py-9">
          <ProfileHeader profile={profile} />
          {socialLinks.length > 0 && (
            <div className="mt-6">
              <SocialIcons socials={socialLinks} onSocialClick={handleLinkClick} />
            </div>
          )}
          <section className="mt-8 flex w-full flex-col gap-4" aria-label="Creator links">
            {activeLinks.length > 0 ? (
              activeLinks.map((link) => (
                <LinkButton key={link.id} link={link} onClick={(event) => handleLinkClick(event, link)} />
              ))
            ) : (
              <div className="glass-panel rounded-[22px] px-4 py-6 text-center text-sm font-semibold text-text-muted">
                No active links yet.
              </div>
            )}
          </section>
          {profile.latestVideo?.url && (
            <div className="mt-8">
              <LatestVideoCard video={profile.latestVideo} />
            </div>
          )}
        </section>
        <Footer footer={profile.footer} />
      </div>
    </main>
  );
}
