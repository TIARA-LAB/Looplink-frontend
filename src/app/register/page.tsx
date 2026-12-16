"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RegisterInput, registerSchema } from "@/schemas/auth.schema";
import { authApi } from "@/services/looplinkService";
import { useAuthStore } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Lock, Key } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      firstName: "",
      lastName: "",
      phone: "",
      organizationName: "",
    },
  });

  async function onSubmit(input: RegisterInput) {
    try {
      const res = await authApi.register({
        ...input,
        organizationName: input.organizationName?.trim() || `${input.firstName}'s Workspace`,
      });
      useAuthStore.getState().setAuth(
        res.user,
        { accessToken: res.accessToken, refreshToken: res.refreshToken },
        res.organization ? [{ id: res.organization.id, name: res.organization.name, role: "OWNER" }] : []
      );
      useAuthStore.getState().setOrganization(res.organization?.id ?? null);
      router.replace("/");
    } catch (err) {
      const e = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      form.setError("root", {
        type: "server",
        message:
          e?.response?.data?.message || e?.message || "Registration failed. Please try again.",
      });
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-muted/50 px-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-1 text-center">
          <div className="flex flex-col items-center gap-2">
            <Key className="h-8 w-8 text-primary mx-auto" />
            <h2 className="text-2xl font-bold tracking-tight">LoopLink</h2>
          </div>
          <CardTitle>Create an account</CardTitle>
          <CardDescription>
            Register your profile and create your first organization.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First name</Label>
                  <Input
                    id="firstName"
                    placeholder="John"
                    {...form.register("firstName")}
                    className={form.formState.errors.firstName ? "border-destructive" : undefined}
                  />
                  {form.formState.errors.firstName && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.firstName.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last name</Label>
                  <Input
                    id="lastName"
                    placeholder="Doe"
                    {...form.register("lastName")}
                    className={form.formState.errors.lastName ? "border-destructive" : undefined}
                  />
                  {form.formState.errors.lastName && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <Label htmlFor="email">Email</Label>
                </div>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  {...form.register("email")}
                  className={form.formState.errors.email ? "border-destructive" : undefined}
                />
                {form.formState.errors.email && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-muted-foreground" />
                  <Label htmlFor="password">Password</Label>
                </div>
                <Input
                  id="password"
                  type="password"
                  {...form.register("password")}
                  className={form.formState.errors.password ? "border-destructive" : undefined}
                />
                {form.formState.errors.password && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.password.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="organizationName">Organization name</Label>
                <Input
                  id="organizationName"
                  placeholder="EcoRecycle Lagos"
                  {...form.register("organizationName")}
                />
              </div>
            </div>

            {form.formState.errors.root && (
              <div className="rounded-md bg-destructive/50 p-3 text-xs text-destructive">
                {form.formState.errors.root.message}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              Create account
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 sm:flex-row sm:justify-between">
          <p className="text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
