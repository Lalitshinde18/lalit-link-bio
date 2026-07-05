import { useMemo, useState } from "react";
import { AdminCard } from "../components/AdminCard.jsx";
import { Icon } from "../components/Icon.jsx";

const plans = [
  {
    id: "free",
    name: "Foundation",
    price: "Free",
    description: "For one creator profile and MVP launch.",
    features: ["Firebase auth", "Unlimited editable links", "Basic analytics", "QR code export", "Theme presets"],
  },
  {
    id: "pro",
    name: "Professional",
    price: "Soon",
    description: "For creators who want a complete growth workspace.",
    features: ["Advanced analytics", "Custom domain ready", "Theme marketplace", "Campaign tracking", "Priority support"],
    highlighted: true,
  },
  {
    id: "elite",
    name: "Elite",
    price: "Custom",
    description: "For brands and agencies with deeper launch needs.",
    features: ["Multiple creators", "Brand kit support", "Launch consulting", "Team workflow", "Custom integrations"],
  },
];

export function SubscriptionPage({ data }) {
  const [message, setMessage] = useState("");
  const usage = useMemo(
    () => [
      { label: "Links", value: data.links.length, limit: "Unlimited" },
      { label: "Profile views", value: data.analytics.totalViews, limit: "Unlimited" },
      { label: "QR codes", value: 1, limit: "1 active profile QR" },
    ],
    [data.analytics.totalViews, data.links.length]
  );

  function showInterest(planName) {
    setMessage(`${planName} interest saved locally. Payment gateway is not connected yet.`);
  }

  return (
    <div className="grid gap-5">
      <AdminCard>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Subscription</p>
            <h2 className="mt-2 text-2xl font-black">Current plan: Foundation</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-text-muted">
              This app is running in free MVP mode. Billing buttons are intentionally disabled until a real payment provider is connected.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-bold text-primary">
            <Icon name="ShieldCheck" className="h-4 w-4" />
            No payment connected
          </span>
        </div>
      </AdminCard>

      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <AdminCard key={plan.id} className={plan.highlighted ? "border-primary/35" : ""}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <p className="mt-2 text-sm leading-6 text-text-muted">{plan.description}</p>
              </div>
              {plan.highlighted && <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">POPULAR</span>}
            </div>
            <p className="mt-6 text-4xl font-black text-primary">{plan.price}</p>
            <div className="mt-6 grid gap-3">
              {plan.features.map((feature) => (
                <div key={feature} className="flex items-center gap-3 text-sm font-semibold text-text-muted">
                  <Icon name="Check" className="h-4 w-4 text-primary" />
                  {feature}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => showInterest(plan.name)}
              className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition hover:-translate-y-0.5 ${
                plan.id === "free" ? "border border-white/10 bg-white/[0.05]" : "bg-primary text-[#210f63]"
              }`}
            >
              <Icon name={plan.id === "free" ? "Check" : "CreditCard"} className="h-4 w-4" />
              {plan.id === "free" ? "Active Plan" : "Notify Me"}
            </button>
          </AdminCard>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <AdminCard>
          <h2 className="text-xl font-bold">Usage Snapshot</h2>
          <div className="mt-5 grid gap-3">
            {usage.map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-bold text-text-muted">{item.label}</span>
                  <span className="text-lg font-black">{item.value}</span>
                </div>
                <p className="mt-2 text-xs font-semibold text-primary">{item.limit}</p>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="text-xl font-bold">Billing Status</h2>
          <div className="mt-5 grid gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
              <p className="text-sm font-bold">Payment provider</p>
              <p className="mt-1 text-sm text-text-muted">Not connected. Stripe/Razorpay can be added later when you want paid subscriptions.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
              <p className="text-sm font-bold">Invoices</p>
              <p className="mt-1 text-sm text-text-muted">No invoices because the app is currently free.</p>
            </div>
            {message && <div className="rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-semibold text-primary">{message}</div>}
            <a href="mailto:hello@example.com?subject=LuminaBio%20Subscription" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-bold">
              <Icon name="Mail" className="h-4 w-4" />
              Contact for Upgrade
            </a>
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
