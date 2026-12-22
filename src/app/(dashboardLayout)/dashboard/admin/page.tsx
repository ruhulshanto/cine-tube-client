"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageSkeleton } from "@/components/shared/AppSkeletons";
import { CircleDollarSign, Film, LayoutDashboard, Plus, ShieldCheck, Sparkles } from "lucide-react";

export default function AdminDashboardHubPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (user?.role !== "ADMIN") router.replace("/");
  }, [isLoading, user?.role, router]);

  if (isLoading) {
    return <PageSkeleton variant="dashboard" className="min-h-[40vh]" />;
  }

  if (user?.role !== "ADMIN") return null;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 font-sans animate-in fade-in duration-500 sm:space-y-8">
      <div className="flex flex-col gap-2 border-b border-border pb-8 dark:border-primary/25">
        <div className="flex items-center gap-2 text-amber-500">
          <ShieldCheck className="h-4 w-4" />
          <span className="text-[10px] font-black uppercase tracking-widest">Admin dashboard</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-5xl">Command center</h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Everything under <code className="rounded bg-muted px-1.5 py-0.5 font-sans text-sm text-foreground">/dashboard/admin</code>{" "}
          — library, uploads, and moderation.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Link href="/dashboard/admin/movies">
          <Card className="dashboard-themed-card h-full transition-colors hover:border-primary/50">
            <CardHeader className="px-4 sm:px-6 lg:px-8">
              <Film className="mb-2 h-7 w-7 text-primary" />
              <CardTitle className="normal-case text-base font-semibold tracking-normal text-foreground">Movie library</CardTitle>
              <CardDescription className="text-muted-foreground">List, search, edit, and delete titles.</CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 lg:px-8">
              <span className="text-sm font-medium text-primary">Open →</span>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/admin/home-curation">
          <Card className="dashboard-themed-card h-full transition-colors hover:border-primary/50">
            <CardHeader className="px-4 sm:px-6 lg:px-8">
              <Sparkles className="mb-2 h-7 w-7 text-primary" />
              <CardTitle className="normal-case text-base font-semibold tracking-normal text-foreground">Homepage curation</CardTitle>
              <CardDescription className="text-muted-foreground">Manage Featured + Editor’s Picks.</CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 lg:px-8">
              <span className="text-sm font-medium text-primary">Open →</span>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/admin/movies/create">
          <Card className="dashboard-themed-card h-full transition-colors hover:border-primary/50">
            <CardHeader className="px-4 sm:px-6 lg:px-8">
              <Plus className="mb-2 h-7 w-7 text-amber-500" />
              <CardTitle className="normal-case text-base font-semibold tracking-normal text-foreground">Upload movie</CardTitle>
              <CardDescription className="text-muted-foreground">Add a title with Cloudinary / HTTPS URLs (Postman-style payload).</CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 lg:px-8">
              <span className="text-sm font-medium text-amber-500">Upload →</span>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/admin/payments">
          <Card className="dashboard-themed-card h-full transition-colors hover:border-primary/50">
            <CardHeader className="px-4 sm:px-6 lg:px-8">
              <CircleDollarSign className="mb-2 h-7 w-7 text-emerald-500" />
              <CardTitle className="normal-case text-base font-semibold tracking-normal text-foreground">Payments</CardTitle>
              <CardDescription className="text-muted-foreground">Transactions, revenue summary, and Stripe activity.</CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 lg:px-8">
              <span className="text-sm font-medium text-emerald-500">Open →</span>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/admin/reviews" className="sm:col-span-2 xl:col-span-2">
          <Card className="dashboard-themed-card h-full transition-colors hover:border-primary/50">
            <CardHeader className="px-4 sm:px-6 lg:px-8">
              <LayoutDashboard className="mb-2 h-7 w-7 text-sky-500" />
              <CardTitle className="normal-case text-base font-semibold tracking-normal text-foreground">Review queue</CardTitle>
              <CardDescription className="text-muted-foreground">Approve or reject pending reviews.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/movies">
          <Button variant="outline" className="rounded-xl border-border bg-card font-sans text-foreground shadow-sm dark:border-primary/20">
            View public site
          </Button>
        </Link>
      </div>
    </div>
  );
}
