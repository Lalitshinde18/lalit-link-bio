import { Icon } from "../components/Icon.jsx";

const features = [
  { title: "Deep Analytics", text: "Track views, clicks, CTR, recent activity, and top content from Firebase.", icon: "BarChart3" },
  { title: "Link Control", text: "Create, edit, hide, reorder, and template links from one creator dashboard.", icon: "Link2" },
  { title: "Appearance Engine", text: "Tune themes, button geometry, glass opacity, and live profile previews.", icon: "Palette" },
  { title: "QR Studio", text: "Generate branded QR codes with color presets, size controls, copy, share, and download.", icon: "QrCode" },
];

const plans = [
  { name: "Foundation", price: "Free", items: ["Creator profile", "Unlimited links", "Basic analytics", "QR code"] },
  { name: "Professional", price: "Soon", items: ["Advanced insights", "Custom domains", "Theme marketplace", "Priority support"], highlighted: true },
  { name: "Elite", price: "Custom", items: ["Team support", "Brand kit", "Campaign pages", "Launch consulting"] },
];

export function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-text-main">
      <div className="mesh-background" aria-hidden="true" />
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 py-5 sm:px-8">
        <header className="flex items-center justify-between gap-4 rounded-[24px] border border-white/10 bg-white/[0.045] px-4 py-3 backdrop-blur-xl">
          <a href="/home" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-tr from-primary-strong to-cyan font-bold text-white">LB</span>
            <span className="text-lg font-bold text-primary">LuminaBio</span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-text-muted md:flex">
            <a href="#platform" className="transition hover:text-primary">Platform</a>
            <a href="#creators" className="transition hover:text-primary">Creators</a>
            <a href="#pricing" className="transition hover:text-primary">Pricing</a>
          </nav>
          <div className="flex items-center gap-3">
            <a href="/login" className="hidden text-sm font-bold text-text-muted transition hover:text-primary sm:inline">Log In</a>
            <a href="/signup" className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-[#210f63] transition hover:-translate-y-0.5">Get Started</a>
          </div>
        </header>

        <section className="grid flex-1 items-center gap-10 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">Creator operating system</p>
            <h1 className="mt-5 max-w-3xl text-5xl font-black leading-tight tracking-normal sm:text-6xl lg:text-7xl">
              Premium link-in-bio for creators who want control.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-text-muted">
              Build a polished public profile, manage your creator links, track real analytics, and share your brand with a QR code.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="/signup" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 text-sm font-bold text-[#210f63] transition hover:-translate-y-0.5">
                Start Free <Icon name="ArrowUpRight" className="h-4 w-4" />
              </a>
              <a href="#platform" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-7 py-4 text-sm font-bold transition hover:border-primary/30 hover:text-primary">
                Explore Features <Icon name="ChevronRight" className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div id="creators" className="profile-shell mx-auto w-full max-w-[420px] rounded-[34px] p-6 text-center">
            <img src="/assets/lalit-profile.svg" alt="Creator profile preview" className="mx-auto h-28 w-28 rounded-full border-4 border-primary/40 object-cover" />
            <h2 className="mt-5 text-2xl font-bold">Lalit Shinde</h2>
            <p className="mt-2 text-sm font-semibold text-primary">AI Creator | YouTube Tutorials</p>
            <div className="mt-6 grid gap-3">
              {["Latest YouTube Video", "AI Tools I Use", "Business / Contact"].map((item, index) => (
                <div key={item} className={`flex items-center justify-between rounded-2xl border px-4 py-4 text-sm font-bold ${index === 0 ? "border-primary/40 bg-primary/10" : "border-white/10 bg-white/[0.055]"}`}>
                  <span>{item}</span>
                  <Icon name="ArrowUpRight" className="h-4 w-4 text-primary" />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="platform" className="py-12">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-black sm:text-4xl">Precision tools for creator growth</h2>
            <p className="mt-4 text-sm leading-6 text-text-muted">Everything stays simple, fast, and deploy-ready while your brand feels premium.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {features.map((feature) => (
              <article key={feature.title} className="admin-panel pro-card rounded-[24px] p-5">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/15 text-primary">
                  <Icon name={feature.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-lg font-bold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-text-muted">{feature.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="pricing" className="py-12">
          <div className="grid gap-4 lg:grid-cols-3">
            {plans.map((plan) => (
              <article key={plan.name} className={`rounded-[24px] border p-6 ${plan.highlighted ? "border-primary/40 bg-primary/10" : "border-white/10 bg-white/[0.045]"}`}>
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <p className="mt-3 text-3xl font-black text-primary">{plan.price}</p>
                <div className="mt-5 grid gap-3 text-sm font-semibold text-text-muted">
                  {plan.items.map((item) => (
                    <span key={item} className="flex items-center gap-2"><Icon name="Check" className="h-4 w-4 text-primary" />{item}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
