"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Topbar } from "@/components/layout/topbar";
import { Sidebar } from "@/components/layout/sidebar";

export default function HomePage() {
  const router = useRouter();
  const [showLogin, setShowLogin] = useState(false);

  const handleLogin = () => {
    setShowLogin(false);
    router.push("/login");
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="main-shell">
        <Topbar
          page="Overview"
          showSearch
          onSearch={() => {}}
          showNotifications
          notificationCount="3"
        />

        <section className="px-4 py-6">
          <div className="max-w-7xl mx-auto">

            {/* Welcome Banner */}
            <section className="mb-8">
              <div className="grid lg:grid-cols-2 gap-8 items-center">
                <div>
                  <p className="text-forest-600 text-sm font-medium mb-2 uppercase tracking-wider">
                    Welcome to LoopLink
                  </p>
                  <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
                    Your circular economy workspace
                  </h2>
                  <p className="text-muted-foreground text-lg mb-6">
                    Connect with verified organizations and find the recyclable materials you need for your circular economy projects.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => router.push("/listings/create")}
                    >
                      <Icon name="plus" className="h-4 w-4" /> Create listing
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => router.push("/dashboard")}
                    >
                      Browse Dashboard
                    </Button>
                  </div>
                </div>
                <div className="relative">
                  <div className="h-64 w-full rounded-2xl overflow-hidden bg-gradient-to-br from-forest-500/20 to-lime-500/20">
                    <div className="absolute -top-4 -right-4 rounded-2xl bg-forest-500/10 p-4">
                      <Icon name="leaf" className="h-6 w-6 text-forest-500" />
                      <span className="text-sm text-forest-500 ml-2">Filter</span>
                    </div>
                    <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-white rounded-full p-2 shadow-lg">
                      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-forest-500 to-lime-500 flex items-center justify-center">
                        <Icon name="leaf" className="h-4 w-4 text-white" />
                      </div>
                      <span className="text-sm font-medium text-forest-600">1.2K+</span>
                      <span className="text-xs text-muted-foreground">active listings</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Stats Grid */}
            <section className="mb-8">
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Active listings</span>
                    <span className="stat-icon green">
                      <Icon name="box" size={19} />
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
                    <span>Pending offers</span>
                    <span className="stat-icon amber">
                      <Icon name="offer" size={19} />
                    </span>
                  </div>
                  <strong className="stat-value">08</strong>
                  <div className="stat-bottom">
                    <span className="stat-change amber">3 new</span>
                    <span>awaiting your response</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Active transactions</span>
                    <span className="stat-icon blue">
                      <Icon name="transaction" size={19} />
                    </span>
                  </div>
                  <strong className="stat-value">12</strong>
                  <div className="stat-bottom">
                    <span className="stat-change blue">+16.8%</span>
                    <span>vs. last month</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Pending collections</span>
                    <span className="stat-icon purple">
                      <Icon name="truck" size={19} />
                    </span>
                  </div>
                  <strong className="stat-value">05</strong>
                  <div className="stat-bottom">
                    <span className="stat-change purple">2 today</span>
                    <span>pickups scheduled</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Analytics Grid */}
            <section className="mb-8">
              <div className="analytics-grid">
                <section className="panel chart-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Material overview</h2>
                      <p>A little progress, making a bigger difference.</p>
                    </div>
                    <select aria-label="Chart period">
                      <option>This month</option>
                      <option>Last month</option>
                      <option>This year</option>
                    </select>
                  </div>
                  <div className="chart-top">
                    <div className="chart-tabs">
                      <button className="active">Material volume</button>
                      <button>Transaction value</button>
                    </div>
                    <div className="chart-legend">
                      <i /> Material traded
                    </div>
                  </div>
                  <div className="chart-summary">
                    <strong>128.6</strong>
                    <small>tonnes</small>
                    <span>↗ 18.6% <span>vs. previous period</span></span>
                  </div>
                  <div className="chart">
                    <div className="chart-y">
                      <span>150</span>
                      <span>100</span>
                      <span>50</span>
                      <span>0</span>
                    </div>
                    <svg viewBox="0 0 660 130" preserveAspectRatio="none" role="img" aria-label="Material traded volume rising across the month">
                      <defs>
                        <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                          <stop stopColor="#9cbb87" stopOpacity=".35" />
                          <stop offset="1" stopColor="#d9e9cf" stopOpacity=".12" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0 115Q40 110 70 95T140 100T210 75T280 85T350 58T420 60T490 30T560 45T660 13V130H0Z"
                        fill="url(#area)"
                      />
                      <path
                        d="M0 111C20 111 22 120 42 116S67 94 91 97 111 112 137 103 158 71 182 76 207 91 231 81 256 52 280 59 300 80 326 70 344 54 370 57 396 77 419 58 439 29 460 35 484 51 508 39 531 15 555 25 578 45 602 27 628 14 660 8"
                        stroke="#4d7b46"
                        strokeWidth="2.5"
                        fill="none"
                      />
                    </svg>
                    <div className="chart-x">
                      <span>01 Jun</span>
                      <span>05 Jun</span>
                      <span>10 Jun</span>
                      <span>15 Jun</span>
                      <span>20 Jun</span>
                      <span>25 Jun</span>
                      <span>30 Jun</span>
                    </div>
                  </div>
                </section>

                <section className="panel impact-panel">
                  <div className="panel-heading">
                    <h2>Your positive impact</h2>
                    <span className="impact-leaf">
                      <Icon name="leaf" size={19} />
                    </span>
                  </div>
                  <p>Good for your business. Better for the planet.</p>
                  <div className="impact-main">
                    <span className="impact-orbit">
                      <Icon name="leaf" size={30} />
                    </span>
                    <div>
                      <strong>42.8</strong>
                      <small>tonnes</small>
                    </div>
                  </div>
                  <div className="impact-divider" />
                  <div className="impact-mini">
                    <span className="mini-impact-icon">
                      <Icon name="box" size={20} />
                    </span>
                    <div>
                      <strong>128.6</strong>
                      <small>tonnes</small>
                    </div>
                    <span className="impact-trend">↗ 18.6%</span>
                  </div>
                  <div className="impact-progress">
                    <span />
                  </div>
                  <div className="impact-goal">
                    <span>Monthly recovery goal</span>
                    <strong>86%</strong>
                  </div>
                  <button className="text-link" onClick={() => router.push("Reports")}>
                    View impact report <Icon name="arrow" size={15} />
                  </button>
                </section>
              </div>
            </section>

            {/* Bottom Grid */}
            <section>
              <div className="bottom-grid">
                <section className="panel listings-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>
                        Your active listings <span className="sub-count">24</span>
                      </h2>
                      <p>Valuable materials, ready for their next chapter.</p>
                    </div>
                    <Button variant="secondary" onClick={() => router.push("My Listings")}>
                      View all listings <Icon name="arrow" size={15} />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    No materials found. Try adjusting your filters or create your first listing.
                  </p>
                </section>

                <section className="panel activity-panel">
                  <div className="panel-heading">
                    <h2>Recent activity</h2>
                    <Button
                      className="icon-button"
                      aria-label="View notifications"
                      onClick={() => setShowLogin(true)}
                    >
                      <Icon name="more" size={18} />
                    </Button>
                  </div>
                  <div className="activity-list">
                    <Button className="activity-item" onClick={() => router.push("Offers")}>
                      <span className="activity-icon green">
                        <Icon name="offer" size={16} />
                      </span>
                      <span>
                        <strong>A new offer is in</strong>
                        <p>
                          EcoPack Ltd. has made an offer on OCC Cardboard.
                        </p>
                        <small>12 minutes ago</small>
                      </span>
                    </Button>
                    <Button className="activity-item" onClick={() => router.push("Collections")}>
                      <span className="activity-icon blue">
                        <Icon name="truck" size={16} />
                      </span>
                      <span>
                        <strong>Collection confirmed</strong>
                        <p>
                          Your pickup is set for today at 14:00.
                        </p>
                        <small>45 minutes ago</small>
                      </span>
                    </Button>
                    <Button className="activity-item" onClick={() => router.push("Transactions")}>
                      <span className="activity-icon purple">
                        <Icon name="check" size={16} />
                      </span>
                      <span>
                        <strong>Another loop closed</strong>
                        <p>
                          Transaction #TX-2048 is complete.
                        </p>
                        <small>2 hours ago</small>
                      </span>
                    </Button>
                  </div>
                </section>
              </div>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}