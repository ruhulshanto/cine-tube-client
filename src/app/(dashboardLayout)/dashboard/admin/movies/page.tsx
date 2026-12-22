"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { getMovies, deleteMovie } from "@/services/movie.services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { GENRE_OPTIONS } from "@/lib/adminMovie.schemas";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { PageSkeleton } from "@/components/shared/AppSkeletons";
import { Film, Pencil, Plus, RefreshCcw, Search, Trash2 } from "lucide-react";
import type { Movie } from "@/types/movie.types";

const ITEMS_PER_PAGE = 10;

function pricingBadgeClass(pricingType: Movie["pricingType"]) {
  return cn(
    "inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide",
    pricingType === "FREE" && "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    pricingType === "PREMIUM" && "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    pricingType === "RENTAL" && "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300"
  );
}

export default function AdminMoviesPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [genreFilter, setGenreFilter] = useState("");
  const [pricingFilter, setPricingFilter] = useState<"" | "FREE" | "PREMIUM" | "RENTAL">("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (authLoading) return;
    if (user?.role !== "ADMIN") router.replace("/");
  }, [authLoading, user?.role, router]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setCurrentPage(1);
    }, 400);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const { data, isLoading, isFetching, refetch, isError } = useQuery({
    queryKey: ["admin-movies", debouncedSearch, genreFilter],
    queryFn: () =>
      getMovies({
        page: "1",
        limit: "100",
        sortBy: "createdAt",
        sortOrder: "desc",
        ...(debouncedSearch.trim() && { searchTerm: debouncedSearch.trim() }),
        ...(genreFilter && { genre: genreFilter }),
      }),
    enabled: !authLoading && user?.role === "ADMIN",
  });

  const movies = useMemo(() => {
    const raw = data?.data ?? [];
    if (!pricingFilter) return raw;
    return raw.filter((m: Movie) => m.pricingType === pricingFilter);
  }, [data?.data, pricingFilter]);

  const totalPages = Math.ceil(movies.length / ITEMS_PER_PAGE);
  const safeCurrentPage = totalPages > 0 ? Math.min(currentPage, totalPages) : 1;
  const start = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const paginatedMovies = movies.slice(start, start + ITEMS_PER_PAGE);
  const end = Math.min(start + ITEMS_PER_PAGE, movies.length);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteMovie(id),
    onSuccess: () => {
      toast.success("Movie deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-movies"] });
      queryClient.invalidateQueries({ queryKey: ["movie"] });
      setDeleteId(null);
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message || "Delete failed");
    },
  });

  const deleteTarget = deleteId ? (data?.data ?? []).find((m: Movie) => m.id === deleteId) : null;

  if (authLoading) {
    return <PageSkeleton variant="dashboard" className="min-h-[40vh]" />;
  }

  if (user?.role !== "ADMIN") return null;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 font-sans animate-in fade-in duration-500 sm:space-y-8">
      <div className="flex flex-col gap-5 border-b border-border pb-6 dark:border-primary/25 sm:pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <Film className="h-4 w-4" />
            <p className="text-[10px] font-bold uppercase tracking-[0.18em]">Admin · Library</p>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-5xl">
            Movie Management
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Create, edit, and organize titles in your catalog.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button
            type="button"
            variant="outline"
            className="w-full rounded-xl border-border bg-card font-sans text-foreground shadow-sm hover:bg-muted hover:text-foreground dark:border-primary/20 sm:w-auto"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCcw className={cn("mr-2 h-4 w-4", isFetching && "animate-spin")} />
            {isFetching ? "Refreshing…" : "Refresh"}
          </Button>
          <Link href="/dashboard/admin/movies/create" className="w-full sm:w-auto">
            <Button variant="netflix" className="w-full rounded-xl font-sans font-semibold normal-case sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Add a title
            </Button>
          </Link>
        </div>
      </div>

      <Card className="dashboard-themed-card rounded-3xl">
        <CardHeader className="space-y-4 border-b border-border px-4 pb-5 dark:border-primary/20 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="normal-case text-lg font-semibold tracking-tight text-foreground">Catalog</CardTitle>
            <span className="w-fit rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground dark:border-primary/20 dark:bg-white/[0.03]">
              {movies.length} {movies.length === 1 ? "title" : "titles"}
            </span>
          </div>
          <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(10rem,0.35fr)_minmax(10rem,0.35fr)]">
            <label className="min-w-0 space-y-1.5 sm:col-span-2 lg:col-span-1">
              <span className="text-xs font-medium text-muted-foreground">Search</span>
              <span className="relative block">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search title, synopsis, director…"
                  aria-label="Search movies"
                  className="h-11 rounded-xl border-border bg-background pl-10 text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:ring-primary/30"
                />
              </span>
            </label>
            <label className="min-w-0 space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">Genre</span>
              <select
                value={genreFilter}
                onChange={(e) => {
                  setGenreFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground shadow-sm focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">All genres</option>
                {GENRE_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
            <label className="min-w-0 space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">Pricing</span>
              <select
                value={pricingFilter}
                onChange={(e) => {
                  setPricingFilter(e.target.value as typeof pricingFilter);
                  setCurrentPage(1);
                }}
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground shadow-sm focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">All pricing</option>
                <option value="FREE">Free</option>
                <option value="PREMIUM">Premium</option>
                <option value="RENTAL">Rental</option>
              </select>
            </label>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-4 sm:p-6">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
              <Film className="h-10 w-10 text-rose-500" />
              <p className="text-sm font-medium text-foreground">We couldn’t load the catalog.</p>
              <p className="text-sm text-muted-foreground">Check your connection and try again.</p>
              <Button
                type="button"
                variant="outline"
                className="mt-1 rounded-xl border-border bg-card text-foreground hover:bg-muted hover:text-foreground dark:border-primary/20"
                onClick={() => refetch()}
              >
                Try again
              </Button>
            </div>
          ) : movies.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-4 py-14 text-center sm:py-20">
              <div className="grid h-14 w-14 place-items-center rounded-2xl border border-border bg-muted/50 text-muted-foreground dark:border-primary/20 dark:bg-white/[0.03]">
                <Film className="h-6 w-6" />
              </div>
              <p className="font-medium text-foreground">No titles found</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Try adjusting your search or filters to find a movie.
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-3 p-4 sm:p-6 lg:hidden">
                {paginatedMovies.map((m: Movie) => (
                  <article key={m.id} className="rounded-2xl border border-border bg-background/70 p-3 shadow-sm dark:border-primary/20 dark:bg-white/[0.02]">
                    <div className="flex min-w-0 items-start gap-3">
                      <img
                        src={
                          m.posterUrl ||
                          "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=2000"
                        }
                        alt={m.title}
                        className="h-20 w-14 shrink-0 rounded-lg border border-border bg-muted object-cover dark:border-primary/20"
                        loading="lazy"
                      />
                      <div className="min-w-0 flex-1">
                        <h2 className="line-clamp-2 font-semibold leading-snug text-foreground">{m.title}</h2>
                        <p className="mt-1 text-sm text-muted-foreground">{m.releaseYear}</p>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {m.genres?.join(", ") || "No genres listed"}
                        </p>
                        <span className={cn("mt-2", pricingBadgeClass(m.pricingType))}>
                          {m.pricingType}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex gap-2 border-t border-border pt-3 dark:border-primary/15">
                      <Link href={`/dashboard/admin/movies/${m.id}/edit`} className="flex-1">
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full rounded-xl border-border bg-card text-foreground hover:bg-muted hover:text-foreground dark:border-primary/20"
                        >
                          <Pencil className="mr-2 h-4 w-4" />
                          Edit
                        </Button>
                      </Link>
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1 rounded-xl border-rose-500/30 bg-rose-500/5 text-rose-600 hover:bg-rose-500/10 hover:text-rose-600 dark:text-rose-300 dark:hover:text-rose-300"
                        onClick={() => setDeleteId(m.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </Button>
                    </div>
                  </article>
                ))}
              </div>

              <div className="hidden lg:block">
                <div className="mx-4 mb-2 overflow-hidden rounded-2xl border border-border bg-background/40 shadow-sm dark:border-rose-500/25 dark:bg-black/20 sm:mx-6">
                  <table className="w-full table-fixed text-left text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/50 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground dark:border-rose-500/20 dark:bg-white/[0.035]">
                        <th className="w-[30%] px-5 py-4">Title</th>
                        <th className="w-[10%] px-3 py-4">Year</th>
                        <th className="w-[25%] px-3 py-4">Genres</th>
                        <th className="w-[14%] px-3 py-4">Pricing</th>
                        <th className="w-[21%] px-5 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/80 dark:divide-rose-500/10">
                      {paginatedMovies.map((m: Movie) => (
                        <tr
                          key={m.id}
                          className="transition-colors hover:bg-primary/[0.025] dark:hover:bg-rose-500/[0.035]"
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex min-w-0 items-center gap-3">
                              <img
                                src={
                                  m.posterUrl ||
                                  "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=2000"
                                }
                                alt={m.title}
                                className="h-12 w-9 shrink-0 rounded-lg border border-border bg-muted object-cover shadow-sm dark:border-rose-500/20"
                                loading="lazy"
                              />
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-foreground" title={m.title}>
                                  {m.title}
                                </p>
                                <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                                  {m.mediaType === "SERIES" ? "Series" : "Movie"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3.5 font-medium tabular-nums text-muted-foreground">
                            {m.releaseYear}
                          </td>
                          <td className="px-3 py-3.5">
                            {m.genres?.length ? (
                              <div className="flex flex-wrap gap-1.5">
                                {m.genres.slice(0, 2).map((genre) => (
                                  <span
                                    key={genre}
                                    className="max-w-[7rem] truncate rounded-md border border-border bg-muted/40 px-2 py-1 text-[10px] font-medium text-muted-foreground dark:border-white/10 dark:bg-white/[0.03]"
                                  >
                                    {genre}
                                  </span>
                                ))}
                                {m.genres.length > 2 && (
                                  <span className="rounded-md bg-muted/40 px-2 py-1 text-[10px] font-medium text-muted-foreground dark:bg-white/[0.03]">
                                    +{m.genres.length - 2}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </td>
                          <td className="px-3 py-3.5">
                            <span className={pricingBadgeClass(m.pricingType)}>{m.pricingType}</span>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex justify-end gap-2">
                              <Link href={`/dashboard/admin/movies/${m.id}/edit`}>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon"
                                  aria-label={`Edit ${m.title}`}
                                  title="Edit movie"
                                  className="h-9 w-9 rounded-xl border-border bg-card text-foreground shadow-sm hover:border-primary/30 hover:bg-muted hover:text-foreground dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-rose-500/30"
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                              </Link>
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                aria-label={`Delete ${m.title}`}
                                title="Delete movie"
                                className="h-9 w-9 rounded-xl border-rose-500/25 bg-rose-500/[0.04] text-rose-600 shadow-sm hover:bg-rose-500/10 hover:text-rose-600 dark:border-rose-500/25 dark:text-rose-300 dark:hover:text-rose-300"
                                onClick={() => setDeleteId(m.id)}
                                disabled={deleteMutation.isPending}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-border px-4 py-4 dark:border-primary/20 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p className="text-xs text-muted-foreground">
                  Showing{" "}
                  <span className="font-medium text-foreground">
                    {start + 1}–{end}
                  </span>{" "}
                  of{" "}
                  <span className="font-medium text-foreground">{movies.length}</span> titles
                </p>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-xl border-border bg-card text-foreground hover:bg-muted hover:text-foreground dark:border-primary/20"
                    disabled={safeCurrentPage === 1}
                    onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  >
                    Previous
                  </Button>
                  <span className="whitespace-nowrap text-xs font-medium text-muted-foreground">
                    Page {safeCurrentPage} of {totalPages}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-xl border-border bg-card text-foreground hover:bg-muted hover:text-foreground dark:border-primary/20"
                    disabled={safeCurrentPage === totalPages}
                    onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete this movie?"
        description={
          deleteTarget
            ? `"${deleteTarget.title}" will be removed from the catalog. This may affect reviews and watchlists.`
            : ""
        }
        confirmLabel="Delete"
        tone="danger"
        isLoading={deleteMutation.isPending}
        onCancel={() => !deleteMutation.isPending && setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
      />
    </div>
  );
}
