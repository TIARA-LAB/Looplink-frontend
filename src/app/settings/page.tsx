"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Topbar } from "@/components/layout/topbar";
import { Sidebar } from "@/components/layout/sidebar";

export default function SettingsPage() {
  const router = useRouter();
  const org = useAuthStore((state) => state.organizations.find((item) => item.id === state.organizationId)?.name ?? "");

  const [orgName, setOrgName] = useState(org || "");

  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="main-shell">
        <Topbar
          page="Settings"
          showSearch
          onSearch={() => {}}
          showNotifications
          notificationCount="3"
        />

        <section className="px-4 py-6">
          <div className="max-w-850 mx-auto">

            {/* Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight">Organisation profile</h1>
              <p className="text-muted-foreground">
                Keep your organisation details up to date.
              </p>
            </div>

            {/* Form */}
            <form className="space-y-6">
              <div className="form-grid">
                <div>
                  <label>Organisation name</label>
                  <input
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label>Business email</label>
                  <input type="email" required defaultValue="hello@greencycle.co.uk" readOnly />
                </div>
                <div>
                  <label>Registration number</label>
                  <input defaultValue="GB12845923" readOnly />
                </div>
                <div>
                  <label>Phone number</label>
                  <input type="tel" defaultValue="+44 161 555 0198" readOnly />
                </div>
              </div>

              {/* Full-width fields */}
              <div className="form-grid">
                <label className="full">
                  Organisation description
                  <textarea
                    defaultValue="Giving valuable materials a second life. GreenCycle connects businesses with sustainable recycling solutions across the UK."
                    rows={3}
                  />
                </label>
              </div>

              {/* Action button */}
              <div className="mt-6">
                <Button type="submit" onClick={() => router.push("/dashboard")}>
                  Save changes
                </Button>
              </div>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}