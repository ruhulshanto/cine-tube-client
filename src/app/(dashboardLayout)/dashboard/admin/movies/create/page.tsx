"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Film, UploadCloud } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { MovieForm } from "@/components/admin/MovieForm";
import { PageSkeleton } from "@/components/shared/AppSkeletons";

export default function AdminCreateMoviePage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (authLoading) return;
    if (user?.role !== "ADMIN") router.replace("/");
  }, [authLoading, user?.role, router]);

  if (authLoading) {
    return <PageSkeleton variant="dashboard" className="min-h-[40vh]" />;
  }

  if (user?.role !== "ADMIN") return null;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 font-sans animate-in fade-in duration-500 sm:space-y-8">
      <Link
        href="/dashboard/admin/movies"
        className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to movie library
      </Link>

      <header className="flex flex-col gap-5 border-b border-border pb-6 dark:border-rose-500/30 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
        <div className="min-w-0">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-primary dark:border-rose-500/25 dark:bg-rose-500/10">
            <Film className="h-3.5 w-3.5" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">Admin · Catalog</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-4xl">
            Upload a movie or series
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Create a new catalog entry with its details, availability, and media links.
          </p>
        </div>
        <div className="flex w-fit items-center gap-2 rounded-xl border border-border bg-card/70 px-3 py-2 text-xs font-medium text-muted-foreground shadow-sm dark:border-rose-500/20 dark:bg-white/[0.03]">
          <UploadCloud className="h-4 w-4 text-primary" />
          Admin upload
        </div>
      </header>

      <section className="dashboard-themed-card overflow-hidden rounded-3xl border border-rose-500/10 ring-1 ring-rose-500/10 shadow-[0_12px_32px_rgba(15,23,42,0.06)] dark:border-rose-500/30 dark:ring-rose-400/20 dark:shadow-[0_0_28px_rgba(229,9,20,0.16),0_24px_48px_rgba(0,0,0,0.35)]">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 dark:border-rose-500/20 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-primary/15 bg-primary/5 text-primary dark:border-rose-500/25 dark:bg-rose-500/10">
              <Film className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">New catalog entry</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Add the title information and choose how it is presented.
              </p>
            </div>
          </div>
          <span className="w-fit rounded-full border border-border bg-background/70 px-3 py-1 text-xs text-muted-foreground dark:border-rose-500/20 dark:bg-white/[0.03]">
            Required fields are validated
          </span>
        </div>
        <div className="p-4 sm:p-6 lg:p-8">
          <MovieForm mode="create" />
        </div>
      </section>
    </div>
  );
}
