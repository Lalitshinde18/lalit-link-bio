import { useEffect, useMemo, useState } from "react";
import { AdminLayout } from "./layouts/AdminLayout.jsx";
import { AdminDashboard } from "./pages/AdminDashboard.jsx";
import { AnalyticsPage } from "./pages/AnalyticsPage.jsx";
import { AppearancePage } from "./pages/AppearancePage.jsx";
import { AuthPage } from "./pages/AuthPage.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { LinksManager } from "./pages/LinksManager.jsx";
import { ProfilePage } from "./pages/ProfilePage.jsx";
import { QrPage } from "./pages/QrPage.jsx";
import { SettingsPage } from "./pages/SettingsPage.jsx";
import { SubscriptionPage } from "./pages/SubscriptionPage.jsx";
import { profileConfig } from "./config/profile.js";
import { storage } from "./services/storage.js";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";

export default function App() {
  const { meta } = profileConfig;
  const path = window.location.pathname;
  const [data, setData] = useState(() => storage.getAppData());
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const actions = useMemo(
    () => ({
      refresh() {
        setData(storage.getAppData());
      },
      async setProfile(profile) {
        const next = { ...profile, updatedAt: new Date().toISOString() };
        setData((current) => ({ ...current, profile: next }));
        await storage.setResource("profile", next);
        setData(storage.getAppData());
      },
      async setLinks(links) {
        const next = links.map((link, index) => ({ ...link, order: index, updatedAt: new Date().toISOString() }));
        setData((current) => ({ ...current, links: next }));
        await storage.setResource("links", next);
        setData(storage.getAppData());
      },
      async setAppearance(appearance) {
        const next = { ...appearance, updatedAt: new Date().toISOString() };
        setData((current) => ({ ...current, appearance: next }));
        await storage.setResource("appearance", next);
        setData(storage.getAppData());
      },
      async setQrSettings(qrSettings) {
        const next = { ...qrSettings, updatedAt: new Date().toISOString() };
        setData((current) => ({ ...current, qrSettings: next }));
        await storage.setResource("qrSettings", next);
        setData(storage.getAppData());
      },
      async recordView() {
        await storage.recordView();
        setData(storage.getAppData());
      },
      async recordLinkClick(link) {
        await storage.recordLinkClick(link);
        setData(storage.getAppData());
      },
      async login(credentials) {
        await storage.login(credentials);
        setData(storage.getAppData());
        window.location.href = "/admin";
      },
      async signup(values) {
        await storage.signup(values);
        setData(storage.getAppData());
        window.location.href = "/admin";
      },
      async logout() {
        await storage.logout();
        setData(storage.getAppData());
        window.location.href = "/login";
      },
    }),
    []
  );

  useEffect(() => {
    document.title = meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", meta.description);
  }, [meta.description, meta.title]);

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    storage
      .initialize()
      .then((nextData) => {
        if (!mounted) return;
        setData(nextData);
        setLoadError("");
      })
      .catch((error) => {
        if (!mounted) return;
        setLoadError(error.message || "Firebase data could not be loaded.");
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const theme = data.appearance.themes[data.appearance.themeId] || data.appearance.themes.velvet;
    const root = document.documentElement;
    root.style.setProperty("--theme-primary", theme.primary);
    root.style.setProperty("--theme-primary-strong", theme.primaryStrong);
    root.style.setProperty("--theme-secondary", theme.secondary);
    root.style.setProperty("--theme-accent", theme.accent);
    root.style.setProperty("--theme-background", theme.background);
    root.style.setProperty("--card-opacity", `${data.appearance.cardOpacity / 100}`);
  }, [data.appearance]);

  if (path === "/home") return <HomePage />;
  if (path === "/login") return <AuthPage mode="login" onSubmit={actions.login} currentUser={data.currentUser} />;
  if (path === "/signup") return <AuthPage mode="signup" onSubmit={actions.signup} currentUser={data.currentUser} />;

  if (isLoading) {
    return (
      <main className="relative grid min-h-screen place-items-center bg-background px-5 text-text-main">
        <div className="mesh-background" aria-hidden="true" />
        <p className="relative z-10 text-sm font-semibold text-text-muted">Loading Firebase data...</p>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="relative grid min-h-screen place-items-center bg-background px-5 text-text-main">
        <div className="mesh-background" aria-hidden="true" />
        <div className="admin-panel relative z-10 max-w-md rounded-[28px] p-6 text-center">
          <h1 className="text-xl font-bold">Firebase connection failed</h1>
          <p className="mt-3 text-sm leading-6 text-text-muted">{loadError}</p>
        </div>
      </main>
    );
  }

  if (path.startsWith("/admin")) {
    const pages = {
      "/admin": {
        title: "Dashboard",
        subtitle: "Creator profile performance, top links, and live profile health from Firebase.",
        content: <AdminDashboard data={data} />,
      },
      "/admin/links": {
        title: "My Links",
        subtitle: "Add, edit, delete, enable, disable, and reorder links. Every change saves instantly.",
        content: <LinksManager links={data.links} profile={data.profile} analytics={data.analytics} onLinksChange={actions.setLinks} onProfileChange={actions.setProfile} />,
      },
      "/admin/analytics": {
        title: "Analytics",
        subtitle: "Real profile views and link clicks counted from the public page.",
        content: <AnalyticsPage links={data.links} analytics={data.analytics} />,
      },
      "/admin/appearance": {
        title: "Appearance",
        subtitle: "Theme settings save to Firebase and apply to the public profile.",
        content: <AppearancePage profile={data.profile} links={data.links} appearance={data.appearance} onAppearanceChange={actions.setAppearance} />,
      },
      "/admin/qr": {
        title: "QR Code",
        subtitle: "Generate a QR code for the public profile URL using saved QR settings.",
        content: <QrPage qrSettings={data.qrSettings} onQrSettingsChange={actions.setQrSettings} />,
      },
      "/admin/settings": {
        title: "Settings",
        subtitle: "Manage profile sharing, account health, and export-ready workspace data.",
        content: <SettingsPage data={data} onQrSettingsChange={actions.setQrSettings} onProfileChange={actions.setProfile} />,
      },
      "/admin/subscription": {
        title: "Subscription",
        subtitle: "View your current plan, usage, and upgrade options without connecting payments yet.",
        content: <SubscriptionPage data={data} />,
      },
    };
    const page = pages[path] || pages["/admin"];

    return (
      <ProtectedRoute currentUser={data.currentUser}>
        <AdminLayout path={path} title={page.title} subtitle={page.subtitle} currentUser={data.currentUser} onLogout={actions.logout}>
          {page.content}
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return <ProfilePage data={data} onView={actions.recordView} onLinkClick={actions.recordLinkClick} />;
}
