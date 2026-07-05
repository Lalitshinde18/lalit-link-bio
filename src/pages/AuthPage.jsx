import { useEffect, useState } from "react";
import { Icon } from "../components/Icon.jsx";
import { security } from "../services/storage.js";

export function AuthPage({ mode = "login", onSubmit, currentUser }) {
  const isSignup = mode === "signup";
  const [values, setValues] = useState({ name: "", username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser) {
      window.location.replace("/admin");
    }
  }, [currentUser]);

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const email = values.email.trim().toLowerCase();
    const password = values.password;
    const name = security.sanitizeText(values.name);
    const username = security.sanitizeText(values.username).toLowerCase();

    if (isSignup && name.length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (isSignup && !security.usernamePattern.test(username)) {
      setError("Username must be 3-24 characters and use only letters, numbers, or underscore.");
      return;
    }
    if (!security.emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (isSignup && !security.isStrongPassword(password)) {
      setError("Weak password. Use 8+ chars with uppercase, lowercase, number, and symbol.");
      return;
    }
    if (!isSignup && !password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit({ name, username, email, password });
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-background px-5 py-10 text-text-main">
      <div className="mesh-background" aria-hidden="true" />
      <section className="admin-panel relative z-10 grid w-full max-w-5xl overflow-hidden rounded-[34px] lg:grid-cols-[0.95fr_1.05fr]">
        <div className="hidden min-h-[620px] flex-col justify-between border-r border-white/10 bg-white/[0.035] p-8 lg:flex">
          <a href="/home" className="inline-flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-tr from-primary-strong to-cyan font-bold text-white">LB</span>
            <span>
              <span className="block text-xl font-black text-primary">LuminaBio</span>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-text-muted">Creator Hub</span>
            </span>
          </a>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary">Premium dashboard</p>
            <h2 className="mt-4 text-4xl font-black leading-tight">Your links, analytics, QR, and brand in one place.</h2>
            <div className="mt-8 grid gap-3">
              {["Firebase Authentication", "Real link analytics", "Glassmorphism profile", "Deploy-ready on Vercel"].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-bold">
                  <Icon name="Check" className="h-4 w-4 text-primary" />
                  {item}
                </div>
              ))}
            </div>
          </div>
          <p className="text-sm leading-6 text-text-muted">No backend server. Firebase handles auth and Firestore data while the React app stays fast and simple.</p>
        </div>

        <div className="p-6 sm:p-10">
          <a href="/home" className="mb-8 inline-flex items-center gap-3 lg:hidden">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-tr from-primary-strong to-cyan font-bold text-white">LB</span>
            <span className="font-bold">LuminaBio</span>
          </a>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary">{isSignup ? "Start your hub" : "Creator login"}</p>
          <h1 className="mt-3 text-4xl font-black">{isSignup ? "Create your link" : "Welcome Back"}</h1>
          <p className="mt-3 text-sm leading-6 text-text-muted">
            {isSignup ? "Create your Firebase admin account with a strong password." : "Login with your Firebase admin account."}
          </p>
          <form className="mt-8 grid gap-4" onSubmit={handleSubmit}>
            {isSignup && (
              <div className="grid gap-4 sm:grid-cols-2">
                <input className="form-input" placeholder="Full Name" type="text" value={values.name} onChange={(event) => updateField("name", event.target.value)} />
                <input className="form-input" placeholder="Username" type="text" value={values.username} onChange={(event) => updateField("username", event.target.value)} />
              </div>
            )}
            <input className="form-input" placeholder="Email Address" type="email" value={values.email} onChange={(event) => updateField("email", event.target.value)} />
            <input className="form-input" placeholder="Password" type="password" value={values.password} onChange={(event) => updateField("password", event.target.value)} />
            {!isSignup && <p className="text-right text-xs font-bold text-text-muted">Password reset can be added with Firebase email reset flow.</p>}
            {error && (
              <div className="rounded-2xl border border-[#ffb4ab]/30 bg-[#93000a]/25 px-4 py-3 text-sm font-semibold text-[#ffdad6]">
                {error}
              </div>
            )}
            <button disabled={isSubmitting} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-4 text-sm font-bold text-[#210f63] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60">
              <Icon name={isSignup ? "UserPlus" : "Settings"} className="h-4 w-4" />
              {isSubmitting ? "Please wait..." : isSignup ? "Create Account" : "Login"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-text-muted">
            {isSignup ? "Already have an account?" : "New here?"}{" "}
            <a href={isSignup ? "/login" : "/signup"} className="font-bold text-primary">
              {isSignup ? "Login" : "Sign up"}
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}
