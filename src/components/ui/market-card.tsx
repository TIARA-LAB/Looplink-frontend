"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";

export function MarketCard({
  children,
  className,
}: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "border rounded-xl overflow-hidden bg-white shadow-sm transition-all hover:translate-y-2 hover:shadow-md",
        className
      )}
    >
      {children}
    </div>
  );
}

export function MarketImage({
  children,
  className,
}: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "h-48 w-full overflow-hidden rounded-t-lg",
        className
      )}
    >
      {children}
    </div>
  );
}

export function MarketBody({
  children,
  className,
}: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("p-5", className)}>
      {children}
    </div>
  );
}

export function MarketPrice({
  children,
  className,
}: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mt-3", className)}>
      {children}
    </div>
  );
}

export function MarketCategory({
  children,
  className,
}: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("text-sm font-medium text-gray-600", className)}>
      {children}
    </div>
  );
}

export function MarketName({
  children,
  className,
}: { children: ReactNode; className?: string }) {
  return (
    <h2 className={cn("text-lg font-semibold line-clamp-2 mb-2", className)}>
      {children}
    </h2>
  );
}

export function MarketLocation({
  children,
  className,
}: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("text-xs text-gray-500 flex items-center gap-1", className)}>
      <Icon name="pin" size={12} /> {children}
    </span>
  );
}

export function ViewButton({
  children,
  onClick,
  className,
}: { children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full py-2.5 px-4 text-sm font-medium text-forest border-forest rounded-lg hover:bg-forest hover:text-white transition-colors",
        className
      )}
    >
      {children}
    </button>
  );
}