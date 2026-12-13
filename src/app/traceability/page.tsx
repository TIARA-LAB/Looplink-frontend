"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Topbar } from "@/components/layout/topbar";
import { Sidebar } from "@/components/layout/sidebar";

interface MaterialItem {
  id: number;
  name: string;
  category: string;
  quantity: string;
  price: number;
  location: string;
  status: string;
  image: string;
}

export default function TraceabilityPage() {
  const {
    data,
    isLoading,
    error,
  } = useQuery<{ data: MaterialItem[]; meta: Record<string, unknown> }>({
    queryKey: ["traceability-materials"],
    queryFn: async () => {
      const res = await api.get<{ data: MaterialItem[]; meta: Record<string, unknown> }>(
        `/materials?page=1&limit=10&traceability=1`
      );
      return res;
    },
    enabled: false,
  });

  const materials = data?.data ?? [];

  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="main-shell">
        <Topbar
          page="Traceability"
          showSearch
          onSearch={() => {}}
          showNotifications
          notificationCount="3"
        />

        <section className="px-4 py-6">
          <div className="max-w-7xl mx-auto">

            {/* Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight">Traceability</h1>
              <p className="text-muted-foreground">
                Explore the origin, movement, and custody of every material batch.
              </p>
            </div>

            {/* Materials List */}
            <section>
              <div className="panel">
                {materials.map((material) => (
                  <div key={material.id} className="trace-row">
                    <div className="material-name">
                      <span className="stat-icon green">
                        <Icon name="trace" />
                      </span>
                      <div>
                        <strong>Batch #BT-00{184 + material.id}</strong>
                        <span>{material.name} · {material.quantity} tonnes</span>
                      </div>
                    </div>
                    <div className="trace-steps">
                      <span>
                        <i />
                        Generated
                      </span>
                      <b />
                      <span>
                        <i />
                        Collected
                      </span>
                      <b />
                      <span>
                        <i />
                        Processing
                      </span>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => window.alert("View journey")}
                    >
                      View journey <Icon name="arrow" size={16} />
                    </Button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}