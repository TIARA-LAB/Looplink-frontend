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
  grade: string;
  quantity: string;
  price: number;
  location: string;
  status: string;
  image: string;
  color: string;
}

export default function ReportsPage() {
  const {
    data,
    isLoading,
    error,
  } = useQuery<{ data: MaterialItem[]; meta: Record<string, unknown> }>({
    queryKey: ["report-materials"],
    queryFn: async () => {
      const res = await api.get<{ data: MaterialItem[]; meta: Record<string, unknown> }>(
        `/materials?page=1&limit=20`
      );
      return res;
    },
    enabled: false,
  });

  const materials = data?.data ?? [];
  const purchased = [
    { id: 1, name: "OCC Cardboard", quantity: "12.5", price: 145, status: "completed" },
    { id: 2, name: "PET Plastic Flakes", quantity: "8.0", price: 380, status: "completed" },
  ];

  const statusColors: Record<string, string> = {
    Active: "bg-green-100 text-green-800",
    Pending: "bg-amber-100 text-amber-800",
    Completed: "bg-green-100 text-green-800",
    Sold: "bg-red-100 text-red-800",
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="main-shell">
        <Topbar
          page="Reports"
          showSearch
          onSearch={() => {}}
          showNotifications
          notificationCount="3"
        />

        <section className="px-4 py-6">
          <div className="max-w-7xl mx-auto">

            {/* Report Banner */}
            <section className="mb-6">
              <div className="report-banner">
                <Icon name="leaf" size={48} />
                <div>
                  <h2>Every tonne tells a better story.</h2>
                  <p>You've kept 128.6 tonnes of valuable resources in circulation this month.</p>
                </div>
                <Button variant="secondary" onClick={() => window.alert("Download report")}>
                  <Icon name="download" size={17} /> Download report
                </Button>
              </div>
            </section>

            {/* Stats Grid */}
            <section className="mb-6">
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Materials recovered</span>
                    <span className="stat-icon green">
                      <Icon name="box" size={19} />
                    </span>
                  </div>
                  <strong className="stat-value">128.6</strong>
                  <div className="stat-bottom">
                    <span className="stat-change green">↗ Up from last month</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-top">
                    <span>CO₂ emissions avoided</span>
                    <span className="stat-icon green">
                      <Icon name="leaf" size={19} />
                    </span>
                  </div>
                  <strong className="stat-value">42.8</strong>
                  <div className="stat-bottom">
                    <span className="stat-change green">↗ 18.6%</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total transaction value</span>
                    <span className="stat-icon blue">
                      <Icon name="chart" size={19} />
                    </span>
                  </div>
                  <strong className="stat-value">£24,850</strong>
                  <div className="stat-bottom">
                    <span className="stat-change blue">↗ 12.5%</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Collection success rate</span>
                    <span className="stat-icon purple">
                      <Icon name="truck" size={19} />
                    </span>
                  </div>
                  <strong className="stat-value">98.2%</strong>
                  <div className="stat-bottom">
                    <span className="stat-change purple">↗ Up from last month</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Material Table */}
            <section>
              <div className="panel">
                <div className="panel-heading">
                  <h2>Material recovery report</h2>
                  <Button variant="secondary" onClick={() => window.alert("Export CSV")}>
                    Export CSV <Icon name="download" size={15} />
                  </Button>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>Material</th>
                      <th>Quantity (tonnes)</th>
                      <th>Price / tonne</th>
                      <th>Status</th>
                      <th>Location</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {materials.map((m) => (
                      <tr key={m.id} onClick={() => window.alert("View material")}>
                        <td>
                          <div className="material-name">
                            <img src={m.image} alt={m.name} />
                            <div>
                              <strong>{m.name}</strong>
                              <span>{m.category} · {m.grade}</span>
                            </div>
                          </div>
                        </td>
                        <td>{m.quantity} tonnes</td>
                        <td className="price">£{m.price.toLocaleString()}</td>
                        <td>
                          <Badge tone={m.status === "Active" || m.status === "Completed" ? "lime" : m.status === "Pending" ? "amber" : "gray"}>
                            {m.status}
                          </Badge>
                        </td>
                        <td>{m.location}</td>
                        <td>
                          <Icon name="search" size={16} />
                        </td>
                      </tr>
                    ))}
                    {purchased.map((p) => (
                      <tr key={p.id} onClick={() => window.alert("View transaction")}>
                        <td>{p.name}</td>
                        <td>{p.quantity} tonnes</td>
                        <td className="price">£{p.price.toLocaleString()}</td>
                        <td>
                          <Badge tone="green">Completed</Badge>
                        </td>
                        <td>Verified facility</td>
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