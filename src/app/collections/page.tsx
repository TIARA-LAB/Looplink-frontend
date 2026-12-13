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

interface CollectionItem {
  id: string;
  transactionId: string;
  collectionLocation: string;
  destination: string;
  expectedQuantity: number;
  status:
    | "REQUESTED"
    | "AWAITING_ASSIGNMENT"
    | "ASSIGNED"
    | "ACCEPTED"
    | "SCHEDULED"
    | "PICKED_UP"
    | "IN_TRANSIT"
    | "DELIVERED"
    | "FAILED"
    | "CANCELLED";
  createdAt: string;
}

export default function CollectionsPage() {
  const {
    data,
    isLoading,
    error,
  } = useQuery<{ data: CollectionItem[]; meta: Record<string, unknown> }>({
    queryKey: ["collections"],
    queryFn: async () => {
      const res = await api.get<{ data: CollectionItem[]; meta: Record<string, unknown> }>(
        `/collections?page=1&limit=20`
      );
      return res;
    },
    enabled: false,
  });

  const collections = data?.data ?? [];

  const statusInfo = {
    REQUESTED: { label: "Pending", tone: "amber" as const },
    AWAITING_ASSIGNMENT: { label: "Awaiting assignment", tone: "amber" as const },
    ASSIGNED: { label: "Assigned", tone: "blue" as const },
    ACCEPTED: { label: "Accepted", tone: "green" as const },
    SCHEDULED: { label: "Scheduled", tone: "purple" as const },
    PICKED_UP: { label: "Picked up", tone: "lime" as const },
    IN_TRANSIT: { label: "In transit", tone: "blue" as const },
    DELIVERED: { label: "Delivered", tone: "green" as const },
    FAILED: { label: "Failed", tone: "gray" as const },
    CANCELLED: { label: "Cancelled", tone: "gray" as const },
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="main-shell">
        <Topbar
          page="Collections"
          showSearch
          onSearch={() => {}}
          showNotifications
          notificationCount="3"
        />

        <section className="px-4 py-6">
          <div className="max-w-7xl mx-auto">

            {/* Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight">Collections</h1>
              <p className="text-muted-foreground">
                Track collection requests and material movements.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.alert("Request collection flow")}
              >
                <Icon name="truck" className="h-4 w-4 mr-2" /> Request collection
              </Button>
            </div>

            {/* Collection Stats */}
            <section className="mb-6">
              <div className="stats-grid">
                {["REQUESTED", "IN_TRANSIT", "DELIVERED"].map((status) => (
                  <div key={status} className="stat-card">
                    <div className="stat-top">
                      <span>{statusInfo[status].label}</span>
                      <span className={statInfo[status].tone === "amber" ? "stat-icon amber" : statInfo[status].tone === "blue" ? "stat-icon blue" : statInfo[status].tone === "green" ? "stat-icon green" : "stat-icon purple"}>
                        <Icon name={["truck", "map-pin", "scale"][["REQUESTED", "IN_TRANSIT", "DELIVERED"].indexOf(status)]} size={19} />
                      </span>
                    </div>
                    <strong className="stat-value">
                      {collections.filter((c) => c.status === status).length}
                    </strong>
                    <div className="stat-bottom">
                      <span>{statusInfo[status].description}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Collection Grid */}
            <section>
              <div className="collection-grid">
                {collections.map((collection) => (
                  <section key={collection.id} className="panel collection-card">
                    <div className="panel-heading">
                      <span className="material-category">COLLECTION #{collection.id.split("-")[1]}</span>
                      <Badge tone={statusInfo[collection.status].tone}>{statusInfo[collection.status].label}</Badge>
                    </div>
                    <h2>{collection.materialName || "Material"}</h2>
                    <p>{collection.expectedQuantity} tonnes · GreenHaul Logistics</p>
                    <div className="route">
                      <div>
                        <Icon name="pin" size={16} />
                        <span>
                          <small>PICKUP</small>
                          <strong>{collection.collectionLocation}</strong>
                        </span>
                      </div>
                      <div>
                        <Icon name="pin" size={16} />
                        <span>
                          <small>DELIVERY</small>
                          <strong>{collection.destination}</strong>
                        </span>
                      </div>
                    </div>
                    <div className="collection-time">
                      <Icon name="calendar" size={17} />
                      Today, {["14:00 – 16:00", "10:00 – 12:00", "16:00 – 18:00"][Math.floor(Math.random() * 3)]}
                    </div>
                    <Button
                      variant={statusInfo[collection.status].tone === "green" ? "secondary" : "primary"}
                      onClick={() => window.alert("Collection action")}
                    >
                      {statusInfo[collection.status].label === "Scheduled"
                        ? "Accept & start collection"
                        : statusInfo[collection.status].label === "In transit"
                          ? "Confirm delivery"
                          : "View collection record"}
                      <Icon name={statusInfo[collection.status].tone === "green" ? "check" : "arrow"} size={16} />
                    </Button>
                  </section>
                ))}
              </div>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}