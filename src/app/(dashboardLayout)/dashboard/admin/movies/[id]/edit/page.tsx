"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Film } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getMovieDetails } from "@/services/movie.services";
import { MovieForm } from "@/components/admin/MovieForm";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageSkeleton } from "@/components/shared/AppSkeletons";

export default function AdminEditMoviePage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (authLoading) return;
    if (user?.role !== "ADMIN") router.replace("/");
  }, [authLoading, user?.role, router]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["movie-admin", id],
    queryFn: () => getMovieDetails(id as string),
    enabled: !!id && id !== "undefined" && !authLoading && user?.role === "ADMIN",
  });

  const movie = data?.data;

  if (authLoading) {
    return <PageSkeleton variant="dashboard" className="min-h-[40vh]" />;
  }

  if (user?.role !== "ADMIN") return null;

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <Skeleton className="h-9 w-36 rounded-xl" />
        <Skeleton className="h-32 w-full rounded-3xl" />
        <Skeleton className="h-[480px] w-full rounded-3xl" />
      </div>
    );
  }

  if (isError || !movie) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 rounded-3xl border border-border bg-card px-6 py-14 text-center shadow-sm dark:border-primary/25 dark:bg-zinc-950/60">
        <div className="grid h-14 w-14 place-items-center rounded-2xl border border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-300">
          <Film className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h1 className="text-lg font-semibold text-foreground">Couldn’t load this title</h1>
          <p className="text-sm text-muted-foreground">
            The movie may have been removed, or there was a problem loading its details.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            className="rounded-xl border-border bg-card text-foreground hover:bg-muted hover:text-foreground dark:border-primary/20"
            onClick={() => refetch()}
          >
            Try again
          </Button>
          <Button asChild variant="netflix" className="rounded-xl font-semibold normal-case">
            <Link href="/dashboard/admin/movies">Back to movie library</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 font-sans animate-in fade-in duration-500 sm:space-y-8">
      <Link
        href="/dashboard/admin/movies"
        className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to movie library
      </Link>

      <header className="flex flex-col gap-5 border-b border-border pb-6 dark:border-primary/25 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <Film className="h-4 w-4" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em]">Admin · Catalog</p>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-4xl">
            Edit title
          </h1>
          <p className="mt-2 max-w-2xl break-words text-sm leading-relaxed text-muted-foreground sm:text-base">
            Update the details, availability, and media links for this catalog title.
          </p>
        </div>
        <div className="flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm dark:border-primary/20 dark:bg-white/[0.03]">
          <span className="max-w-[16rem] truncate text-foreground">{movie.title}</span>
          <span aria-hidden="true" className="text-border">·</span>
          <span>{movie.mediaType === "SERIES" ? "Series" : "Movie"}</span>
        </div>
      </header>

      <section className="dashboard-themed-card overflow-hidden rounded-3xl">
        <div className="border-b border-border px-4 py-4 dark:border-primary/20 sm:px-6 lg:px-8">
          <h2 className="text-base font-semibold text-foreground">Title information</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Required fields are validated before changes are saved.
          </p>
        </div>
        <div className="p-4 sm:p-6 lg:p-8">
          <MovieForm mode="edit" movieId={movie.id} initialMovie={movie} />
        </div>
      </section>
    </div>
  );
}
