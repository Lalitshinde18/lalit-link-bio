export const profileConfig = {
  meta: {
    title: "Lalit Shinde | AI Creator Link Hub",
    description:
      "AI creator, YouTube tutorials, tech content, creator resources, and contact links from Lalit Shinde.",
  },
  profile: {
    name: "Lalit Shinde",
    verified: true,
    bio: "AI Creator | YouTube Tutorials | Tech Content",
    avatar: "/assets/lalit-profile.svg",
  },
  socials: [
    { label: "YouTube", icon: "Youtube", url: "https://youtube.com/" },
    { label: "Instagram", icon: "Instagram", url: "https://instagram.com/" },
    { label: "LinkedIn", icon: "Linkedin", url: "https://linkedin.com/" },
    { label: "GitHub", icon: "Github", url: "https://github.com/" },
  ],
  links: [
    {
      title: "YouTube Channel",
      icon: "Youtube",
      url: "https://youtube.com/",
      featured: true,
    },
    {
      title: "Latest YouTube Video",
      icon: "PlayCircle",
      url: "https://youtube.com/watch?v=placeholder",
    },
    {
      title: "Instagram",
      icon: "Instagram",
      url: "https://instagram.com/",
    },
    {
      title: "LinkedIn",
      icon: "Linkedin",
      url: "https://linkedin.com/",
    },
    {
      title: "GitHub",
      icon: "Github",
      url: "https://github.com/",
    },
    {
      title: "AI Tools I Use",
      icon: "Sparkles",
      url: "https://example.com/ai-tools",
    },
    {
      title: "Free AI Resources",
      icon: "BookOpen",
      url: "https://example.com/free-ai-resources",
    },
    {
      title: "Business / Contact",
      icon: "Mail",
      url: "mailto:hello@example.com",
    },
  ],
  latestVideo: {
    eyebrow: "Latest Video",
    title: "Build Better AI Workflows: Tools, Prompts, and Creator Systems",
    thumbnail: "/assets/video-thumbnail.svg",
    url: "https://youtube.com/watch?v=placeholder",
  },
  footer: {
    copyright: "© 2026 Lalit Shinde. All rights reserved.",
  },
};

export const adminConfig = {
  nav: [
    { label: "Dashboard", icon: "LayoutDashboard", path: "/admin" },
    { label: "My Links", icon: "Link2", path: "/admin/links" },
    { label: "Analytics", icon: "BarChart3", path: "/admin/analytics" },
    { label: "Appearance", icon: "Palette", path: "/admin/appearance" },
    { label: "QR Code", icon: "QrCode", path: "/admin/qr" },
    { label: "Subscription", icon: "CreditCard", path: "/admin/subscription" },
    { label: "Settings", icon: "Settings", path: "/admin/settings" },
  ],
};

export const adminEditStructure = {
  editableFile: "src/config/profile.js",
  fields: [
    "profile.name",
    "profile.bio",
    "profile.avatar",
    "socials[].url",
    "links[].title",
    "links[].url",
    "links[].icon",
    "latestVideo.title",
    "latestVideo.thumbnail",
    "latestVideo.url",
  ],
};
