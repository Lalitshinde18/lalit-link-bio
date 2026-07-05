import { Icon } from "../components/Icon.jsx";
import { adminConfig } from "../config/profile.js";

export function AdminLayout({ children, path, title, subtitle, currentUser, onLogout }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-text-main">
      <div className="mesh-background" aria-hidden="true" />
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5 lg:grid lg:grid-cols-[240px_1fr] lg:px-6 lg:py-8">
        <aside className="admin-panel h-fit rounded-[28px] p-4 lg:sticky lg:top-8">
          <a href="/" className="mb-5 flex items-center gap-3 rounded-2xl px-2 py-1">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-tr from-primary-strong to-cyan font-bold text-white">
              LS
            </span>
            <span>
              <span className="block text-sm font-bold">Lalit Shinde</span>
              <span className="block text-xs text-text-muted">Creator Hub</span>
            </span>
          </a>
          <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label="Admin">
            {adminConfig.nav.map((item) => {
              const active = path === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  className={`flex min-w-max items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-primary text-[#210f63] shadow-soft-glow"
                      : "text-text-muted hover:bg-white/[0.07] hover:text-text-main"
                  }`}
                >
                  <Icon name={item.icon} className="h-4 w-4" />
                  {item.label}
                </a>
              );
            })}
          </nav>
          <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.045] p-3">
            <p className="truncate text-sm font-bold">{currentUser?.name}</p>
            <p className="truncate text-xs text-text-muted">{currentUser?.email}</p>
            <button
              type="button"
              onClick={onLogout}
              className="mt-3 w-full rounded-xl border border-white/10 px-3 py-2 text-sm font-bold text-text-muted transition hover:bg-white/[0.08] hover:text-text-main"
            >
              Logout
            </button>
          </div>
        </aside>
        <section className="min-w-0">
          <header className="mb-5 flex flex-col gap-4 rounded-[28px] border border-white/10 bg-white/[0.045] p-5 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">LuminaBio Admin</p>
              <h1 className="mt-2 text-2xl font-bold tracking-normal sm:text-3xl">{title}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-text-muted">{subtitle}</p>
            </div>
            <a
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm font-bold text-text-main transition hover:bg-white/[0.1]"
            >
              <Icon name="Eye" className="h-4 w-4" />
              Preview
            </a>
          </header>
          {children}
        </section>
      </div>
    </main>
  );
}
