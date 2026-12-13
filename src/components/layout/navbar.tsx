"use client";

import Link from "next/link";
import { useAuthStore } from "@/store/auth";
import { authService } from "@/services/authService";
import { Menu, LogOut, Building2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { user, organizationId, setOrganization } = useAuthStore();

  const handleLogout = async () => {
    await authService.logout();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-input bg-background/80 backdrop-blur-backdrop">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-8">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 font-bold tracking-tight text-primary"
          >
            <Share2 className="h-6 w-6" />
            <span>LoopLink</span>
          </Link>
          <nav className="flex items-center gap-6 hidden md:flex text-sm text-muted-foreground">
            <Link href="/dashboard" className="hover:text-foreground">
              Dashboard
            </Link>
            <Link href="/marketplace" className="hover:text-foreground">
              Marketplace
            </Link>
            <Link href="/transactions" className="hover:text-foreground">
              Transactions
            </Link>
            <Link href="/collections" className="hover:text-foreground">
              Collections
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          {!organizationId && user ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setOrganization(user.id)}
              className="hidden sm:flex items-center gap-2"
            >
              <Building2 className="h-4 w-4" />
              Select organization
            </Button>
          ) : null}
          <div className="flex items-center gap-3 px-3 py-1 rounded-lg border border-input bg-secondary text-secondary-foreground text-xs">
            <Building2 className="h-4 w-4 mr-1" />
            {organizationId ?? user?.email ?? "—"}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="hidden sm:flex items-center gap-2 text-destructive"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            aria-label="Sign out"
            className="sm:hidden text-destructive"
          >
            <LogOut className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open menu"
            className="md:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
