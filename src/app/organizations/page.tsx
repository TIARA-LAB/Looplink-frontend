"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, MapPin, User, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface OrganizationItem {
  id: string;
  name: string;
  type: string;
  verified: boolean;
  description?: string;
  createdAt: string;
}

export default function OrganizationsPage() {
  const [query, setQuery] = useState("");

  const bgStyles = {
    mobile: "bg-gradient-to-b from-purple-500/30 via-teal-500/30 to-purple-500/30",
    desktop: "bg-gradient-to-br from-purple-500/20 via-teal-500/20 to-purple-500/20",
  };

  const {
    data,
    isLoading,
    error,
  } = useQuery<{ data: OrganizationItem[]; meta: Record<string, unknown> }>({
    queryKey: ["organizations", query],
    queryFn: async () => {
      const res = await api.get<{ data: OrganizationItem[]; meta: Record<string, unknown> }>(
        `/organizations?search=${encodeURIComponent(query)}&page=1&limit=20`
      );
      return res;
    },
    enabled: false,
  });

  const orgs = data?.data ?? [];

  return (
    <div className="min-h-screen {bgStyles.desktop} min-w-full">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 px-4 pb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Organizations</h1>
          <p className="text-muted-foreground">
            Manage your organizations and facilities.
          </p>
        </div>
        <Button variant="outline" size="sm">
          <Building2 className="h-4 w-4 mr-2" />
          Create organization
        </Button>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Search organizations..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : error ? (
        <div className="rounded-md bg-destructive/50 p-4 text-xs text-destructive">
          {error.message}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {orgs.length === 0 ? (
            <Card>
              <CardContent className="text-center py-10">
                <p className="text-muted-foreground">No organizations found.</p>
              </CardContent>
            </Card>
          ) : (
            orgs.map((org) => (
              <Card key={org.id}>
                <CardHeader>
                  <CardTitle className="font-semibold">{org.name}</CardTitle>
                  <CardDescription className="text-xs">
                    {org.type} &bull; {org.createdAt.slice(0, 10)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <ShieldCheck className={cn(
                      "h-3 w-3",
                      org.verified ? "text-green-500" : "text-gray-400"
                    )} />
                    <span>{org.verified ? "Verified" : "Unverified"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <User className="h-3 w-3" />
                    <span>{org.description ?? "No description"}</span>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {}}
                  >
                    Manage
                  </Button>
                  <Button variant="ghost" size="sm">
                    <MapPin className="h-4 w-4 mr-1" />
                    Facilities
                  </Button>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
