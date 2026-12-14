"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { Spinner } from "@/components/ui/spinner";

const PUBLIC_PATHS = ["/login", "/register"];

export function AuthGuard({ children }: Readonly<{ children: React.ReactNode }>) {
  const { isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.resolve(useAuthStore.persist.rehydrate()).finally(() => {
      if (active) setHydrated(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!hydrated || isLoading) return;
    if (!isAuthenticated && !PUBLIC_PATHS.includes(pathname)) router.replace("/login");
    if (isAuthenticated && pathname === "/login") router.replace("/");
  }, [hydrated, isAuthenticated, isLoading, pathname, router]);

  if (!hydrated || isLoading) {
    return <div className="flex min-h-screen items-center justify-center"><Spinner /></div>;
  }
  if (!isAuthenticated && !PUBLIC_PATHS.includes(pathname)) return null;
  return <>{children}</>;
}
