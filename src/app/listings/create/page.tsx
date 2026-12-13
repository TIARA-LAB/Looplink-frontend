"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createListingSchema, type CreateListingInput } from "@/schemas/listing.schema";
import { ListingMode } from "@/constants/listing";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { List, Plus, ArrowLeft } from "lucide-react";

export default function CreateListingPage() {
  const router = useRouter();

  const form = useForm<CreateListingInput>({
    resolver: zodResolver(createListingSchema),
    defaultValues: {
      materialTypeId: "",
      materialGradeId: "",
      facilityId: "",
      title: "",
      description: "",
      mode: "NEGOTIABLE" as ListingMode,
      quantity: 1,
      unit: "KG",
      askingPrice: undefined,
      currency: "NGN",
      expiresAt: "",
    },
  });

  async function onSubmit(input: CreateListingInput) {
    try {
      await api.post("/listings", {
        ...input,
        askingPrice: input.askingPrice ?? undefined,
        currency: input.currency ?? "NGN",
        expiresAt: input.expiresAt ?? undefined,
        facilityId: input.facilityId ?? undefined,
        materialGradeId: input.materialGradeId ?? undefined,
      });
      router.push("/marketplace");
    } catch (err) {
      const e = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      form.setError("root", {
        type: "server",
        message:
          e?.response?.data?.message || e?.message || "Failed to create listing.",
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <Link
          href="/marketplace"
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to marketplace
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create Listing</h1>
          <p className="text-muted-foreground">
            List recyclable materials available for exchange.
          </p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <List className="h-4 w-4" />
            Listing details
          </CardTitle>
          <CardDescription>
            Provide accurate information so buyers can find and evaluate your
            material.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Listing title</Label>
                <Input
                  id="title"
                  placeholder="Clean sorted PET plastic bottles"
                  {...form.register("title")}
                  className={form.formState.errors.title ? "border-destructive" : undefined}
                />
                {form.formState.errors.title && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.title.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="materialTypeId">Material type</Label>
                <Input
                  id="materialTypeId"
                  placeholder="e.g. Plastic"
                  {...form.register("materialTypeId")}
                  className={form.formState.errors.materialTypeId ? "border-destructive" : undefined}
                />
                {form.formState.errors.materialTypeId && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.materialTypeId.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="materialGradeId">Material grade (optional)</Label>
                <Input
                  id="materialGradeId"
                  placeholder="e.g. Clear PET Grade A"
                  {...form.register("materialGradeId")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="facilityId">Facility (optional)</Label>
                <Input
                  id="facilityId"
                  placeholder="Select facility..."
                  {...form.register("facilityId")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="Baled, clear PET bottles with caps removed"
                  {...form.register("description")}
                  className={form.formState.errors.description ? "border-destructive" : undefined}
                />
                {form.formState.errors.description && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.description.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="mode">Listing mode</Label>
                <Input
                  id="mode"
                  list="mode-list"
                  {...form.register("mode")}
                  className={form.formState.errors.mode ? "border-destructive" : undefined}
                />
                <datalist id="mode-list">
                  {Object.entries({ FIXED_PRICE: "Fixed Price", NEGOTIABLE: "Negotiable", FREE: "Free", PURPLE: "Purple", TEAL: "Teal" }).map(
                    ([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    )
                  )}
                </datalist>
                {form.formState.errors.mode && (
                  <p className="text-xs text-destructive">{form.formState.errors.mode.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity">Available quantity</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="quantity"
                    type="number"
                    placeholder="500"
                    {...form.register("quantity")}
                    className={form.formState.errors.quantity ? "border-destructive" : undefined}
                  />
                  <Input
                    id="unit"
                    placeholder="KG"
                    {...form.register("unit")}
                    className="w-24"
                  />
                </div>
                {form.formState.errors.quantity && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.quantity.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="askingPrice">Asking price (optional)</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="askingPrice"
                    type="number"
                    placeholder="450"
                    {...form.register("askingPrice")}
                  />
                  <Input
                    id="currency"
                    placeholder="NGN"
                    {...form.register("currency")}
                    className="w-24"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="expiresAt">Expires at (optional)</Label>
                <Input
                  id="expiresAt"
                  type="datetime-local"
                  {...form.register("expiresAt")}
                />
              </div>
            </div>

            {form.formState.errors.root && (
              <div className="rounded-md bg-destructive/50 p-3 text-xs text-destructive">
                {form.formState.errors.root.message}
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                <Plus className="h-4 w-4 mr-2" />
                Publish listing
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}