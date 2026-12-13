"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useCallback, useRef, useEffect } from "react";
import Image from "next/image";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Search,
  Plus,
  Filter,
  Share2,
  Leaf,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { MarketCard, MarketBody, MarketCategory, MarketName, MarketLocation, MarketPrice, ViewButton } from "@/components/ui/market-card";
import { Topbar } from "@/components/layout/topbar";
import { Sidebar } from "@/components/layout/sidebar";

interface ListingItem {
  id: string;
  title: string;
  description?: string;
  materialType?: { name: string; category: string };
  materialGrade?: { name: string };
  quantity: number;
  unit: string;
  askingPrice?: number;
  currency?: string;
  mode: string;
  status: string;
  organization?: { name: string };
  createdAt: string;
}

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

function useDebouncedCallback(fn: () => void, wait: number) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  return useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      fn();
    }, wait);
  }, [fn, wait]);
}

const CATEGORIES: Category[] = [
  { id: "all", name: "All", icon: "Trash", color: "gray" },
  { id: "plastic", name: "Plastic", icon: "MessageCircle", color: "amber" },
  { id: "paper", name: "Paper", icon: "Layout", color: "green" },
  { id: "glass", name: "Glass", icon: "Zap", color: "purple" },
  { id: "metal", name: "Metal", icon: "HardHat", color: "orange" },
  { id: "electronics", name: "Electronics", icon: "Phone", color: "teal" },
];

export default function MarketplacePage() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const {
    data,
    error,
  } = useQuery<{ data: ListingItem[]; meta: Record<string, unknown> }>({
    queryKey: ["listings", page, selectedCategory, searchQuery],
    queryFn: async () => {
      setIsLoading(true);
      const res = await api.get<{ data: ListingItem[]; meta: Record<string, unknown> }>(
        `/listings?page=${page}&limit=10${selectedCategory ? `&category=${selectedCategory.id}` : ""}${
          searchQuery ? `&q=${searchQuery}` : ""
        }`
      );
      setIsLoading(false);
      return res;
    },
  });

  const listings = data?.data ?? [];

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollHeight >=
        document.documentElement.offsetHeight
      ) {
        setPage((prev) => prev + 1);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isSearching) {
      const timeout = setTimeout(() => {
        setIsSearching(false);
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [isSearching]);

  const handleSearch = useDebouncedCallback(() => {
    setPage(1);
    setIsSearching(true);
  }, 300);

  const toggleCategory = useCallback((category: Category) => {
    setSelectedCategory(category.id === "all" ? null : category);
  }, []);

  const modeColors: Record<string, string> = {
    FIXED_PRICE: "bg-forest-100 text-forest-800",
    NEGOTIABLE: "bg-amber-100 text-amber-800",
    FREE: "bg-green-100 text-green-800",
    PURPLE: "bg-purple-100 text-purple-800",
    TEAL: "bg-teal-100 text-teal-800",
  };

  const statusColors: Record<string, string> = {
    PUBLISHED: "bg-green-100 text-green-800",
    DRAFT: "bg-gray-100 text-gray-600",
    RESERVED: "bg-yellow-100 text-yellow-800",
    SOLD: "bg-red-100 text-red-500",
    CANCELLED: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="min-h-screen">
      <Sidebar />

      <main className="main-shell">
        <Topbar
          page="Marketplace"
          showSearch
          onSearch={() => handleSearch()}
          showNotifications
          notificationCount="3"
        />

        <section className="px-4 py-6">
          <div className="max-w-7xl mx-auto">

            {/* Hero Section */}
            <section className="mb-8">
              <div className="grid lg:grid-cols-2 gap-8 items-center">
                <div>
                  <p className="text-forest-600 text-sm font-medium mb-2 uppercase tracking-wider">
                    Welcome to LoopLink Marketplace
                  </p>
                  <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
                    Discover Quality Recyclable Materials
                  </h2>
                  <p className="text-muted-foreground text-lg mb-6">
                    Connect with verified organizations and find the recyclable materials you need for your circular economy projects.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => window.location.href = "/listings/create"}
                    >
                      <Plus className="h-4 w-4" /> Create listing
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => window.location.href = "/dashboard"}
                    >
                      Browse Dashboard
                    </Button>
                  </div>
                </div>
                <div className="relative">
                  <div className="h-64 w-full rounded-2xl overflow-hidden bg-gradient-to-br from-forest-500/20 to-lime-500/20">
                    <div className="absolute -top-4 -right-4 rounded-2xl bg-forest-500/10 p-4">
                      <Filter className="h-6 w-6 text-forest-500" />
                      <span className="text-sm text-forest-500 ml-2">Filter</span>
                    </div>
                    <Image
                      src="https://images.unsplash.com/photo-1596462502270-f61094a3238e?w=800&auto=format&fit=crop"
                      alt="Recycling materials"
                      width={800}
                      height={600}
                      className="w-full h-full object-cover"
                      quality={80}
                      loading="lazy"
                    />
                  </div>
                  <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-white rounded-full p-2 shadow-lg">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-forest-500 to-lime-500 flex items-center justify-center">
                      <Leaf className="h-4 w-4 text-white" />
                    </div>
                    <span className="text-sm font-medium text-forest-600">1.2K+</span>
                    <span className="text-xs text-muted-foreground">active listings</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Categories Filter */}
            <section className="mb-6">
              <div className="flex flex-wrap gap-2 justify-center">
                {CATEGORIES.map((category) => (
                  <Button
                    key={category.id}
                    variant="outline"
                    size="sm"
                    onClick={() => toggleCategory(category)}
                    className={cn(
                      "px-4 py-2 rounded-full text-sm font-medium",
                      selectedCategory?.id === category.id
                        ? "bg-forest-100 text-forest-700 border-forest-200"
                        : "text-forest-600 border-forest-200 hover:bg-forest-50 hover:text-forest-700"
                    )}
                  >
                    {category.name}
                    <span className={cn(
                      "ml-2 h-3 w-3 rounded-full",
                      selectedCategory?.id === category.id
                        ? `bg-forest-600`
                        : "bg-transparent border-forest-500"
                    )} />
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedCategory(null);
                    setSearchQuery("");
                  }}
                  className="px-4 py-2 rounded-full text-sm font-medium text-forest-600 border-forest-200 hover:bg-forest-50"
                >
                  Clear All
                </Button>
              </div>
            </section>

            {/* Search Section */}
            <section className="mb-6">
              <div className="flex gap-2">
                <Input
                  placeholder="Search materials, organizations..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    handleSearch();
                  }}
                  className="flex-1 rounded-lg border border-border px-4 py-2 focus:ring-2 focus:ring-forest focus:outline-none"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSearch}
                  className="hidden sm:flex items-center gap-2"
                >
                  <Search className="h-4 w-4" />
                  Search
                </Button>
              </div>
            </section>

            {/* Listings Grid */}
            <section>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {isLoading && !listings.length ? (
                  <div className="col-span-full h-96 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-border border-t-forest" />
                  </div>
                ) : error ? (
                  <div className="rounded-md bg-destructive/50 p-4 text-xs text-destructive col-span-full">
                    {error.message}
                  </div>
                ) : listings.length === 0 ? (
                  <MarketCard className="col-span-full p-8 text-center">
                    <MarketBody className="text-center py-10">
                      <p className="text-2xl text-forest-400 mb-2">🔄</p>
                      <MarketName className="text-xl font-medium mb-2">No listings found</MarketName>
                      <p className="text-muted-foreground">Try adjusting your filters or create your first listing</p>
                    </MarketBody>
                  </MarketCard>
                ) : listings.map((listing) => (
                  <MarketCard key={listing.id} className="hover:shadow-lg transition-shadow">
                    <MarketImage>
                      <Image
                        src="/placeholder-recycling.jpg"
                        alt={listing.title}
                        width={800}
                        height={350}
                        className="w-full h-full object-cover"
                        quality={80}
                        loading="lazy"
                      />
                      <Badge>{listing.mode}</Badge>
                    </MarketImage>
                    <MarketBody>
                      <MarketCategory>{listing.materialType?.category ?? "Category"}</MarketCategory>
                      <MarketName>{listing.title}</MarketName>
                      {listing.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                          {listing.description}
                        </p>
                      )}
                      <MarketLocation>
                        <span>{listing.organization?.name ?? "Organization"}</span>
                        <Icon name="pin" size={12} />
                      </MarketLocation>
                      <MarketPrice>
                        <span className="text-muted-foreground">Price</span>
                        <span className="font-medium">
                          {listing.currency ?? ""} {listing.askingPrice}
                        </span>
                      </MarketPrice>
                      <ViewButton onClick={() => window.location.href = `/listings/${listing.id}`}>
                        View details
                        <Icon name="arrow" size={16} />
                      </ViewButton>
                    </MarketBody>
                  </MarketCard>
                ))}
              </div>
            </section>

            {/* Pagination */}
            {listings.length > 0 && (
              <div className="mt-6 flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => queryClient.invalidateQueries({ queryKey: ["listings"] }) }
                  className="flex items-center gap-1.5"
                >
                  <Search className="h-4 w-4" />
                  Refresh
                </Button>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}