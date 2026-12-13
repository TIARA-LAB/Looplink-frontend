import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { AuthGuard } from "@/components/layout/auth-guard";
import { QueryProvider } from "@/components/layout/query-provider";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export const metadata: Metadata = {
  title: "LoopLink",
  description: "Circular economy marketplace and material traceability",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Navbar />
        <div className="relative">
          <Sidebar />
          <div className="main-shell">
            <Topbar
              page={children.props?.page || "Overview"}
              showSearch
              showNotifications
              notificationCount="3"
            />
            <QueryProvider>{children}</QueryProvider>
          </div>
        </div>
      </body>
    </html>
  );
}