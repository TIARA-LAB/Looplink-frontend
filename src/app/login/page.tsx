"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/services/looplinkService";
import { useAuthStore } from "@/store/auth";

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const setOrganization = useAuthStore((state) => state.setOrganization);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    try {
      if (mode === "login") {
        const result = await authApi.login({ email, password });
        setAuth(result.user, { accessToken: result.accessToken, refreshToken: result.refreshToken }, result.organizations ?? []);
        setOrganization(result.organizations?.[0]?.id ?? null);
      } else {
        const result = await authApi.register({
          email, password,
          firstName: String(form.get("firstName") ?? "").trim(),
          lastName: String(form.get("lastName") ?? "").trim(),
          organizationName: String(form.get("organizationName") ?? "").trim(),
        });
        setAuth(result.user, { accessToken: result.accessToken, refreshToken: result.refreshToken }, result.organization ? [{ id: result.organization.id, name: result.organization.name, role: "OWNER" }] : []);
        setOrganization(result.organization?.id ?? null);
      }
      await useAuthStore.persist.rehydrate();
      router.replace("/");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Authentication failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="ll-auth-page">
      <section className="ll-auth-card">
        <a className="ll-brand ll-auth-brand" href="/"><span className="ll-mark">↻</span><span>looplink<span>.</span></span></a>
        <small className="ll-eyebrow">CIRCULAR ECONOMY WORKSPACE</small>
        <h1>{mode === "login" ? "Welcome back" : "Create your LoopLink account"}</h1>
        <p className="ll-auth-intro">{mode === "login" ? "Sign in to manage your materials, trades and collections." : "Create your account and organisation workspace."}</p>
        <div className="ll-auth-tabs">
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); }}>Log in</button>
          <button type="button" className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError(""); }}>Register</button>
        </div>
        <form className="ll-auth-form" onSubmit={submit}>
          {mode === "register" && <div className="ll-auth-names"><label>First name<input name="firstName" autoComplete="given-name" required /></label><label>Last name<input name="lastName" autoComplete="family-name" required /></label><label className="ll-full">Organisation name<input name="organizationName" required /></label></div>}
          <label>Work email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Password<input name="password" type="password" minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} required /></label>
          {error && <p className="ll-auth-error" role="alert">{error}</p>}
          <button className="ll-btn ll-primary ll-auth-submit" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Log in to your workspace" : "Create account"} →</button>
        </form>
        <p className="ll-auth-foot">Use your organisation account to access your workspace. Email verification and password recovery are not currently exposed in the backend authentication API.</p>
      </section>
    </main>
  );
}
