"use client";

import Header from "./Header";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore(
    (state: { user: { id: string; email: string; firstName: string } | null }) => ({
      user: state.user,
    })
  );

  return (
    <div className="min-h-screen">
      <nav className="sidebar">
        <div className="brand">
          <span>looplink</span>
        </div>
      </nav>
      <main className="main-shell">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back{user ? `, ${user.firstName}` : ""}. Manage your materials and track recoveries here.
        </p>
        <div className="flex gap-2 mt-3">
          <Button variant="outline" size="sm" onClick={() => router.push("/marketplace")}>
            Browse Marketplace
          </Button>
        </div>
        <section className="px-4 py-6">
          <div className="max-w-7xl mx-auto">
            {/* Stats */}
            <section className="mb-6">
              <h2 className="text-xl font-bold tracking-tight mb-4">Stats</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Active Listings</span>
                    <span className="stat-icon green">
                      <span>📦</span>
                    </span>
                  </div>
                  <strong className="stat-value">24</strong>
                  <div className="stat-bottom">
                    <span className="stat-change green">↗ +4</span>
                    <span>vs. last month</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Transactions</span>
                    <span className="stat-icon blue">
                      <span>💰</span>
                    </span>
                  </div>
                  <strong className="stat-value">12</strong>
                  <div className="stat-bottom">
                    <span className="stat-change blue">+16.8%</span>
                    <span>vs. last month</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Quick Actions */}
            <section className="mb-6">
              <h2 className="text-xl font-bold tracking-tight mb-4">Quick actions</h2>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" size="lg" onClick={() => router.push("/listings/create")}>
                  Create a material listing
                </Button>
                <Button variant="outline" size="lg" onClick={() => router.push("/transactions")}>
                  View transactions
                </Button>
                <Button variant="outline" size="lg" onClick={() => router.push("/collections")}>
                  Manage collections
                </Button>
                <Button variant="outline" size="lg" onClick={() => router.push("/reports")}>
                  View reports
                </Button>
              </div>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}