"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { User } from "@/lib/types";
import { logIn } from "@/lib/store";
import { safeNext } from "@/lib/redirect";

type Step = "code" | "code-verify" | "login" | "signup" | "verify" | "admin-code" | "forgot" | "reset";
type LoginResult = { token?: string; user?: User; otp_required?: boolean; password_required?: boolean };

export function LoginView() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [step, setStep] = useState<Step>("code");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // A small sideways shake says "that didn't work" without moving focus or clearing what was typed.
  function shake() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    panelRef.current?.animate(
      [
        { translate: "0" },
        { translate: "-8px" },
        { translate: "6px" },
        { translate: "-4px" },
        { translate: "2px" },
        { translate: "0" },
      ],
      { duration: 360, easing: "ease-out" },
    );
  }

  // Only allow going back to pages on this site.
  const destination = typeof window === "undefined" ? "/account/" : safeNext(next, window.location.origin);

  function go(s: Step, message: string | null = null) {
    setStep(s);
    setError(null);
    setInfo(message);
    setCode("");
  }

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      const e = err as ApiError;
      if (e.status === 403 && e.data.needs_verification) {
        go("verify", "Your email isn't verified yet. We sent you a new code.");
      } else {
        setError(e.message);
        shake();
      }
    } finally {
      setBusy(false);
    }
  }

  function finish(res: LoginResult) {
    if (res.token && res.user) {
      logIn(res.token, res.user);
      router.push(destination);
    }
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === "code")
      run(async () => {
        const res = await api<LoginResult>("/auth/email-code", { method: "POST", body: { email } });
        if (res.password_required) go("login", "This account logs in with a password.");
        else go("code-verify", `We sent a 6-digit code to ${email}.`);
      });
    if (step === "code-verify")
      run(async () => finish(await api<LoginResult>("/auth/email-code/verify", { method: "POST", body: { email, code } })));
    if (step === "login")
      run(async () => {
        const res = await api<LoginResult>("/auth/login", { method: "POST", body: { email, password } });
        if (res.otp_required) go("admin-code", "We sent a login code to your email.");
        else finish(res);
      });
    if (step === "signup")
      run(async () => {
        await api("/auth/signup", { method: "POST", body: { email, password, name } });
        go("verify", `We sent a 6-digit code to ${email}.`);
      });
    if (step === "verify")
      run(async () => finish(await api<LoginResult>("/auth/verify-email", { method: "POST", body: { email, code } })));
    if (step === "admin-code")
      run(async () => finish(await api<LoginResult>("/auth/admin/verify-login", { method: "POST", body: { email, code } })));
    if (step === "forgot")
      run(async () => {
        await api("/auth/forgot-password", { method: "POST", body: { email } });
        go("reset", `If ${email} has an account, we sent it a code.`);
      });
    if (step === "reset")
      run(async () => {
        await api("/auth/reset-password", { method: "POST", body: { email, code, password } });
        setPassword("");
        go("login", "Password changed. Log in with your new password.");
      });
  };

  const resend = (purpose: string) =>
    run(async () => {
      await api("/auth/resend-otp", { method: "POST", body: { email, purpose } });
      setInfo("A new code is on its way. Check your inbox and spam folder.");
    });

  const codeStep = step === "code-verify" || step === "verify" || step === "admin-code" || step === "reset";
  const titles: Record<Step, string> = {
    code: "Log in or sign up",
    "code-verify": "Enter your code",
    login: "Welcome back",
    signup: "Create your account",
    verify: "Verify your email",
    "admin-code": "Enter your login code",
    forgot: "Forgot password",
    reset: "Set a new password",
  };
  const buttons: Record<Step, string> = {
    code: "Email me a code",
    "code-verify": "Log in",
    login: "Log in",
    signup: "Create account",
    verify: "Verify",
    "admin-code": "Log in",
    forgot: "Send code",
    reset: "Change password",
  };

  return (
    <div className="auth-box">
      <div className="panel" ref={panelRef}>
        {(step === "login" || step === "signup") && (
          <div className="tabs" role="tablist">
            <button type="button" role="tab" aria-selected={step === "login"} onClick={() => go("login")}>
              Log in
            </button>
            <button type="button" role="tab" aria-selected={step === "signup"} onClick={() => go("signup")}>
              Sign up
            </button>
          </div>
        )}
        <div className="auth-head">
          <h1 className="auth-title">{titles[step]}</h1>
          {step === "code" && (
            <p className="muted">Enter your email and we&apos;ll send you a 6-digit code. No password to remember.</p>
          )}
          {step === "login" && <p className="muted">Log in to see your orders and use your saved address.</p>}
          {step === "signup" && <p className="muted">Takes a minute. We email you a code to confirm it&apos;s you.</p>}
          {step === "forgot" && (
            <p className="muted">Enter your email and we&apos;ll send you a code to set a new password.</p>
          )}
        </div>
        {info && <p className="notice notice-ok">{info}</p>}

        <form className="form" onSubmit={submit}>
          {(step === "code" || step === "login" || step === "signup" || step === "forgot") && (
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          )}
          {step === "signup" && (
            <div className="field">
              <label htmlFor="name">Your name</label>
              <input
                id="name"
                autoComplete="name"
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}
          {codeStep && (
            <div className="field">
              <label htmlFor="code">6-digit code sent to {email}</label>
              <input
                id="code"
                className="otp-input"
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              />
            </div>
          )}
          {(step === "login" || step === "signup" || step === "reset") && (
            <div className="field">
              <div className="label-row">
                <label htmlFor="password">{step === "reset" ? "New password" : "Password"}</label>
                {step === "login" && (
                  <button type="button" className="link-btn label-link" onClick={() => go("forgot")}>
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="password-wrap">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={step === "login" ? 1 : 8}
                  autoComplete={step === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                    {showPassword && <path d="M4 4l16 16" />}
                  </svg>
                </button>
              </div>
              {step !== "login" && <span className="hint">At least 8 characters.</span>}
            </div>
          )}

          {error && (
            <p className="notice" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? "Please wait…" : buttons[step]}
          </button>
        </form>

        <div className="auth-links">
          {codeStep && (
            <button
              type="button"
              className="link-btn"
              disabled={busy}
              onClick={() =>
                resend(
                  step === "code-verify"
                    ? "EMAIL_LOGIN"
                    : step === "verify"
                      ? "VERIFY_EMAIL"
                      : step === "reset"
                        ? "RESET_PASSWORD"
                        : "ADMIN_LOGIN",
                )
              }
            >
              Send a new code
            </button>
          )}
          {step === "code" && (
            <button type="button" className="link-btn" onClick={() => go("login")}>
              Use a password instead
            </button>
          )}
          {(step === "login" || step === "signup") && (
            <button type="button" className="link-btn" onClick={() => go("code")}>
              Log in with an email code instead
            </button>
          )}
          {step === "code-verify" && (
            <button type="button" className="link-btn" onClick={() => go("code")}>
              Use a different email
            </button>
          )}
          {step !== "code" && step !== "code-verify" && step !== "login" && step !== "signup" && (
            <button type="button" className="link-btn" onClick={() => go("login")}>
              Back to log in
            </button>
          )}
        </div>
        <div className="auth-or" aria-hidden="true">
          <span>or</span>
        </div>
        <Link href="/shop/" className="btn btn-block">
          Continue without an account
        </Link>
      </div>
      <aside className="auth-aside" aria-labelledby="auth-why">
        <div className="eyebrow">Your account</div>
        <h2 id="auth-why">Shopping is quicker with an account</h2>
        <ul className="auth-perks">
          <li>
            <b>Saved address.</b> Checkout fills itself in next time.
          </li>
          <li>
            <b>Your orders in one place.</b> See what you ordered and its status.
          </li>
          <li>
            <b>No account needed to order.</b> We confirm every order on call or WhatsApp either way.
          </li>
        </ul>
      </aside>
    </div>
  );
}
