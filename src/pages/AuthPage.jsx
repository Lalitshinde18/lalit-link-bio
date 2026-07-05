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
      <section className="admin-panel relative z-10 w-full max-w-md rounded-[32px] p-6 sm:p-8">
        <a href="/" className="mb-8 inline-flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-tr from-primary-strong to-cyan font-bold text-white">
            LS
          </span>
          <span className="font-bold">Lalit Bio Hub</span>
        </a>
        <h1 className="text-3xl font-bold">{isSignup ? "Create Account" : "Welcome Back"}</h1>
        <p className="mt-2 text-sm leading-6 text-text-muted">
          {isSignup ? "Create your Firebase admin account." : "Login with your Firebase admin account."}
        </p>
        <form className="mt-7 grid gap-4" onSubmit={handleSubmit}>
          {isSignup && (
            <>
            <input
              className="form-input"
              placeholder="Name"
              type="text"
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
            />
            <input
              className="form-input"
              placeholder="Username"
              type="text"
              value={values.username}
              onChange={(event) => updateField("username", event.target.value)}
            />
            </>
          )}
          <input
            className="form-input"
            placeholder="Email"
            type="email"
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
          />
          <input
            className="form-input"
            placeholder="Password"
            type="password"
            value={values.password}
            onChange={(event) => updateField("password", event.target.value)}
          />
          {error && (
            <div className="rounded-2xl border border-[#ffb4ab]/30 bg-[#93000a]/25 px-4 py-3 text-sm font-semibold text-[#ffdad6]">
              {error}
            </div>
          )}
          <button
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-[#210f63] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Icon name={isSignup ? "UserPlus" : "Settings"} className="h-4 w-4" />
            {isSubmitting ? "Please wait..." : isSignup ? "Sign Up" : "Login"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-text-muted">
          {isSignup ? "Already have an account?" : "New here?"}{" "}
          <a href={isSignup ? "/login" : "/signup"} className="font-bold text-primary">
            {isSignup ? "Login" : "Sign up"}
          </a>
        </p>
      </section>
    </main>
  );
}
