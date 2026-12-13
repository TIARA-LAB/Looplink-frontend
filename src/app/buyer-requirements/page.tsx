"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface MaterialItem {
  id: number;
  name: string;
  category: string;
  quantity: string;
  price: number;
  location: string;
  status: string;
  image: string;
}

export default function BuyerRequirementsPage() {
  const {
    data,
    isLoading,
    error,
  } = useQuery<{ data: MaterialItem[]; meta: Record<string, unknown> }>({
    queryKey: ["buyer-requirements"],
    queryFn: async () => {
      const res = await api.get<{ data: MaterialItem[]; meta: Record<string, unknown> }>(
        `/requirements?page=1&limit=10`
      );
      return res;
    },
    enabled: false,
  });

  const materials = data?.data ?? [];

  return (
    <div className="min-h-screen">
      <h1>Buyer Requirements</h1>
      <p>Connect with verified sellers for your material needs.</p>
      <p>Required quantity: <strong>20 tonnes / month</strong></p>
      <p>Budget range: <strong>£120 – £150 / tonne</strong></p>
      <p>Location: <strong>City, UK</strong></p>
    </div>
  );
}