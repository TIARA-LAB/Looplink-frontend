"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Topbar } from "@/components/layout/topbar";
import { Sidebar } from "@/components/layout/sidebar";

export default function LoginPage() {
  const router = useRouter();
  const [authTab, setAuthTab] = useState("Log in");
  const [showRegister, setShowRegister] = useState(false);

  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="main-shell">
        <Topbar
          page="Login"
          showSearch={false}
          showNotifications={false}
        />

        <section className="px-4 py-6">
          <div className="max-w-md mx-auto">

            {/* Auth Tabs */}
            <div className="auth-tabs">
              <button
                className={authTab === "Log in" ? "active" : ""}
                onClick={() => setAuthTab("Log in")}
              >
                Log in
              </button>
              <button
                className={authTab === "Register" ? "active" : ""}
                onClick={() => setAuthTab("Register")}
              >
                Register
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (authTab === "Register") {
                  setShowRegister(true);
                } else {
                  setTimeout(() => {
                    notify("Welcome back! You are exploring the LoopLink prototype.");
                    router.push("/dashboard");
                  }, 1000);
                }
              }}
            >
              {authTab === "Register" && (
                <div className="mb-4">
                  <label className="full">
                    Your name
                    <input required placeholder="Full name" />
                  </label>
                </div>
              )}

              <div className="mb-4">
                <label className="full">
                  Work email
                  <input type="email" required placeholder="you@company.com" />
                </label>
              </div>

              <div className="mb-4">
                <label className="full">
                  Password
                  <input type="password" minLength={8} required placeholder="At least 8 characters" />
                </label>
              </div>

              <div className="mb-4">
                <p className="text-sm text-muted-foreground prototype-note">
                  Interactive prototype — no real account or credentials are stored.
                </p>
              </div>

              <Button className="full-button" type="submit">
                {authTab === "Log in" ? "Log in to your workspace" : "Create account"}
                <Icon name="arrow" size={17} />
              </Button>
            </form>

            {!showRegister && (
              <p className="text-center text-sm text-muted-foreground mt-4 prototype-note">
                Forgot password? <a href="#" className="underline underline-offset-2 hover:text-forest-600">Reset link</a>
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function notify(text: string) {
  console.log(text);
}