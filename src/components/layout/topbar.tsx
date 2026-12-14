"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function Topbar({
  page,
  showSearch = true,
  onSearch,
  showNotifications = true,
  notificationCount,
}: {
  page: string;
  showSearch?: boolean;
  onSearch?: () => void;
  showNotifications?: boolean;
  notificationCount?: string;
}) {
  const [mobileNav, setMobileNav] = useState(false);

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <button
          className="icon-button mobile-menu"
          onClick={() => setMobileNav(true)}
          aria-label="Open navigation"
        >
          <Icon name="menu" />
        </button>
        <span>Workspace</span>
        <span className="breadcrumb-slash">/</span>
        <strong>{page}</strong>
      </div>

      <div className="header-right">
        {showSearch && (
          <label className="global-search">
            <Icon name="search" size={17} />
            <input
              placeholder="Search anything..."
              onChange={(e) => onSearch?.(e.target.value)}
            />
            <kbd>⌘ K</kbd>
          </label>
        )}

        {showNotifications && (
          <div className="notification-wrap">
            <button
              className="icon-button notification-button"
              aria-label="Notifications"
            >
              <Icon name="bell" />
              <i />
            </button>
            {notificationCount && (
              <div className="notification-panel">
                <h3>
                  Notifications <Badge> {notificationCount}</Badge> </h3>
                {["EcoPack has made an offer on OCC Cardboard.", "Your collection is scheduled for today at 14:00.", "Your organisation is now verified."].map((n, i) => (
                  <div key={n}>
                    <span className="notification-dot" />
                    <p>{n} <small>{i ? "1 hour ago" : "12 minutes ago"}</small></p>
                  </div>
                ))}
                <button onClick={() => setMobileNav(false)}>Mark all as read</button>
              </div>
            )}
          </div>
        )}

        <span className="header-divider" />

        <button
          className="avatar header-avatar"
          onClick={() => setMobileNav(false)}
          aria-label="Your profile"
        >
          AM
        </button>
      </div>
    </header>
  );
}

function notify(text: string) {
  console.log(text);
}