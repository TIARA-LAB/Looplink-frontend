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

interface TransactionItem {
  id: string;
  materialName: string;
  tradingPartner: string;
  totalValue: number;
  status:
    | "PENDING"
    | "CONFIRMED"
    | "COMPLETED"
    | "CANCELLED";
  createdAt: string;
}

interface PurchasedItem {
  id: number;
  name: string;
  quantity: number | string;
  price: number;
  status: "pending" | "completed" | "in progress";
}

export default function TransactionsPage() {
  const {
    data,
    isLoading,
    error,
  } = useQuery<{ data: TransactionItem[]; meta: Record<string, unknown> }>({
    queryKey: ["transactions"],
    queryFn: async () => {
      const res = await api.get<{ data: TransactionItem[]; meta: Record<string, unknown> }>(
        `/transactions?page=1&limit=20`
      );
      return res;
    },
    enabled: false,
  });

  const transactions = data?.data ?? [];
  const [purchased, setPurchased] = useState<PurchasedItem[]>([
    { id: 1, name: "OCC Cardboard", quantity: "12.5", price: 145, status: "completed" },
    { id: 2, name: "PET Plastic Flakes", quantity: "8.0", price: 380, status: "completed" },
  ]);

  const statusInfo = {
    PENDING: { label: "Pending", tone: "amber" as const },
    CONFIRMED: { label: "Confirmed", tone: "forest" as const },
    COMPLETED: { label: "Completed", tone: "lime" as const },
    CANCELLED: { label: "Cancelled", tone: "gray" as const },
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="main-shell">
        <Topbar
          page="Transactions"
          showSearch
          onSearch={() => {}}
          showNotifications
          notificationCount="3"
        />

        <section className="px-4 py-6">
          <div className="max-w-7xl mx-auto">

            {/* Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight">Transaction history</h1>
              <p className="text-muted-foreground">
                Review your transaction history and track material exchanges.
              </p>
            </div>

            {/* Stats */}
            <section className="mb-6">
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Active transactions</span>
                    <span className="stat-icon blue">
                      <Icon name="transaction" size={19} />
                    </span>
                  </div>
                  <strong className="stat-value">{transactions.length}</strong>
                  <div className="stat-bottom">
                    <span className="stat-change blue">↗ +12</span>
                    <span>vs. last month</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Purchased this month</span>
                    <span className="stat-icon green">
                      <Icon name="check" size={19} />
                    </span>
                  </div>
                  <strong className="stat-value">{purchased.length}</strong>
                  <div className="stat-bottom">
                    <span className="stat-change green">↗ +8</span>
                    <span>vs. last month</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Transaction List */}
            <section>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Transaction</th>
                      <th>Material</th>
                      <th>Trading partner</th>
                      <th>Total value</th>
                      <th>Status</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((t, i) => (
                      <tr key={t.id} onClick={() => window.alert("View transaction")}>
                        <td>
                          <strong>#{t.id}</strong>
                          <small className="block muted">Created: {t.createdAt}</small>
                        </td>
                        <td>{t.materialName}</td>
                        <td>
                          {["EcoPack Ltd.", "ReCircle Industries", "Circular Materials"][i]}
                        </td>
                        <td className="price">{t.totalValue.toLocaleString()} GBP</td>
                        <td>
                          <Badge tone={statusInfo[t.status].tone}>{statusInfo[t.status].label}</Badge>
                        </td>
                        <td>
                          <Icon name="arrow" size={16} />
                        </td>
                      </tr>
                    ))}
                    {purchased.map((p, i) => (
                      <tr key={p.id} onClick={() => window.alert("View transaction")}>
                        <td>
                          <strong>#TX-{2048 + i}</strong>
                          <small className="block muted">24 June 2025</small>
                        </td>
                        <td>{p.name}</td>
                        <td>
                          {["EcoPack Ltd.", "ReCircle Industries"][i]}
                        </td>
                        <td className="price">
                          £{(p.price * Number(p.quantity)).toLocaleString()}
                        </td>
                        <td>
                          <Badge
                            tone={
                              p.status === "completed"
                                ? "green"
                                : p.status === "in progress"
                                  ? "blue"
                                  : "amber"
                            }
                          >
                            {p.status}
                          </Badge>
                        </td>
                        <td>
                          <Icon name="arrow" size={16} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}