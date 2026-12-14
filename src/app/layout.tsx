import type { Metadata } from "next";
import "./globals.css";
import "./looplink-workspace.css";
import { AuthGuard } from "@/components/layout/auth-guard";
import { QueryProvider } from "@/components/layout/query-provider";

export const metadata: Metadata = {
  title: "LoopLink — Your circular economy workspace",
  description: "Connect recyclable materials with buyers, coordinate collections and track material recovery.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <QueryProvider>
          <AuthGuard>{children}</AuthGuard>
        </QueryProvider>
      </body>
    </html>
  );
}
