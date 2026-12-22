"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getReviewsByStatus,
  patchReviewModerationStatus,
  type ReviewModerationAction,
} from "@/services/interaction.services";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  AlertCircle,
  CheckCircle2,
  Film,
  LoaderCircle,
  RefreshCcw,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { PageSkeleton } from "@/components/shared/AppSkeletons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { cn } from "@/lib/utils";
import type { Review } from "@/types/movie.types";
import { ADMIN_PENDING_REVIEW_COUNT_QUERY_KEY } from "@/hooks/useAdminPendingReviewCount";

const RATING_NUM: Record<string, number> = {
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
  SIX: 6,
  SEVEN: 7,
  EIGHT: 8,
  NINE: 9,
  TEN: 10,
};

function reviewUserName(review: { user?: unknown }): string {
  const u = review?.user as { firstName?: string; lastName?: string; name?: string } | undefined;
  if (!u || typeof u === "string") return "Member";
  const full = [u.firstName, u.lastName].filter(Boolean).join(" ").trim();
  if (full) return full;
  if (typeof u.name === "string" && u.name.trim()) return u.name.trim();
  return "Member";
}

function movieTitle(review: { movie?: unknown }): string {
  const m = review?.movie as { title?: string } | undefined;
  if (!m || typeof m === "string") return "—";
  return m.title ?? "—";
}

function movieId(review: { movie?: unknown }): string | undefined {
  const m = review?.movie as { id?: string } | undefined;
  if (!m || typeof m === "string") return undefined;
  return m.id;
}

function reviewRowId(review: { id?: string; _id?: string }): string {
  return review.id ?? review._id ?? "";
}

export default function AdminReviewModerationPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (authLoading) return;
    if (user?.role !== "ADMIN") {
      router.replace("/");
    }
  }, [authLoading, user?.role, router]);

  const {
    data: listResponse,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["admin-reviews", "PENDING"],
    queryFn: () => getReviewsByStatus("PENDING", { page: 1, limit: 100 }),
    enabled: !authLoading && user?.role === "ADMIN",
  });

  const reviews = listResponse?.data ?? [];

  const moderateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ReviewModerationAction }) =>
      patchReviewModerationStatus(id, status),
    onSuccess: (_, variables) => {
      toast.success(
        variables.status === "APPROVED" ? "Review approved" : "Review rejected",
        { description: "The queue has been updated." }
      );
      queryClient.invalidateQueries({ queryKey: ["admin-reviews", "PENDING"] });
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      queryClient.invalidateQueries({ queryKey: ADMIN_PENDING_REVIEW_COUNT_QUERY_KEY });
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message || "Could not update review status");
    },
  });

  const busyId =
    moderateMutation.isPending && moderateMutation.variables
      ? moderateMutation.variables.id
      : null;

  const handleRefresh = async () => {
    await Promise.all([
      refetch(),
      queryClient.invalidateQueries({ queryKey: ADMIN_PENDING_REVIEW_COUNT_QUERY_KEY }),
    ]);
  };

  if (authLoading) {
    return <PageSkeleton variant="dashboard" className="min-h-[40vh]" />;
  }

  if (user?.role !== "ADMIN") {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 font-sans animate-in fade-in slide-in-from-bottom-4 duration-500 sm:space-y-8">
      <div className="flex flex-col gap-5 border-b border-border pb-6 dark:border-rose-500/30 sm:pb-8 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <div className="mb-3 flex w-fit items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5">
            <ShieldAlert className="h-3 w-3 text-amber-500" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-600 dark:text-amber-400">
              Admin · Moderation
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-5xl">
            Review Queue
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Pending submissions. Approve to publish or reject to hide from the public catalog.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleRefresh}
          disabled={isFetching}
          className="h-11 w-full shrink-0 gap-2 rounded-xl border-border bg-card font-sans text-foreground shadow-sm hover:bg-muted hover:text-foreground dark:border-rose-500/30 sm:w-auto"
        >
          <RefreshCcw className={cn("h-4 w-4", isFetching && "animate-spin")} />
          {isFetching ? "Refreshing…" : "Refresh"}
        </Button>
      </div>

      {isLoading && (
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-3xl border border-border bg-muted/40 dark:border-rose-500/20 dark:bg-white/[0.03]" />
          ))}
        </div>
      )}

      {isError && (
        <Card className="dashboard-themed-card rounded-3xl border-rose-500/25 bg-rose-500/5 dark:border-rose-500/40">
          <CardHeader className="flex flex-row items-center gap-4">
            <AlertCircle className="h-10 w-10 text-rose-500" />
            <div>
              <CardTitle className="normal-case text-lg font-semibold tracking-tight text-foreground">Could not load reviews</CardTitle>
              <CardDescription className="text-muted-foreground">
                Check your connection or try again.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="outline"
              onClick={handleRefresh}
              disabled={isFetching}
              className="rounded-xl border-border bg-card text-foreground hover:bg-muted hover:text-foreground dark:border-rose-500/30"
            >
              {isFetching && <RefreshCcw className="mr-2 h-4 w-4 animate-spin" />}
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {!isLoading && !isError && reviews.length === 0 && (
        <Card className="dashboard-themed-card rounded-3xl">
          <CardContent className="flex flex-col items-center gap-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-muted/50 dark:border-rose-500/20 dark:bg-white/[0.03]">
              <Film className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xl font-semibold text-foreground">Queue is clear</p>
              <p className="mt-2 max-w-md text-muted-foreground">
                There are no reviews waiting for moderation right now.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {!isLoading && !isError && reviews.length > 0 && (
        <div className="space-y-4">
          {reviews.map((review: Review) => {
            const rid = reviewRowId(review);
            const ratingRaw = review.rating ?? "TEN";
            const ratingNum = RATING_NUM[ratingRaw] ?? 0;
            const created = review.createdAt;
            const content = review.content ?? "";
            const isBusy = busyId === rid;

            const mid = movieId(review);

            return (
              <Card
                key={rid}
                className="dashboard-themed-card overflow-hidden rounded-3xl"
              >
                <CardHeader className="space-y-3 border-b border-border pb-4 dark:border-rose-500/20">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 space-y-1">
                      <CardTitle className="truncate text-lg font-semibold tracking-tight text-foreground md:text-xl">
                        {reviewUserName(review)}
                      </CardTitle>
                      <CardDescription className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                        {mid ? (
                          <Link
                            href={`/movies/${mid}`}
                            className="font-semibold text-sky-700 hover:text-sky-800 hover:underline dark:text-sky-400 dark:hover:text-sky-300"
                          >
                            {movieTitle(review)}
                          </Link>
                        ) : (
                          <span className="text-foreground">{movieTitle(review)}</span>
                        )}
                        <span className="text-muted-foreground">·</span>
                        <span className="text-muted-foreground">
                          {created
                            ? new Date(created).toLocaleString(undefined, {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })
                            : "—"}
                        </span>
                      </CardDescription>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                        {ratingNum}/10
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6 px-4 pt-4 sm:px-6">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90 md:text-base">
                    {content}
                  </p>
                  <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                    <Button
                      type="button"
                      className="group/approve h-11 w-full gap-2 rounded-xl border-emerald-500/30 bg-gradient-to-r from-emerald-600 to-teal-600 font-semibold text-white shadow-[0_6px_18px_rgba(16,185,129,0.2)] hover:border-emerald-400 hover:from-emerald-500 hover:to-teal-500 hover:shadow-[0_10px_24px_rgba(16,185,129,0.3)] sm:w-auto"
                      disabled={!!busyId}
                      onClick={() => moderateMutation.mutate({ id: rid, status: "APPROVED" })}
                    >
                      {isBusy && moderateMutation.variables?.status === "APPROVED" ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 transition-transform group-hover/approve:scale-110" />
                      )}
                      {isBusy && moderateMutation.variables?.status === "APPROVED" ? "Approving…" : "Approve"}
                    </Button>
                    <Button
                      type="button"
                      className="group/reject h-11 w-full gap-2 rounded-xl border-rose-500/30 bg-gradient-to-r from-rose-600 to-red-600 font-semibold text-white shadow-[0_6px_18px_rgba(244,63,94,0.2)] hover:border-rose-400 hover:from-rose-500 hover:to-red-500 hover:shadow-[0_10px_24px_rgba(244,63,94,0.3)] sm:w-auto"
                      disabled={!!busyId}
                      onClick={() => moderateMutation.mutate({ id: rid, status: "REJECTED" })}
                    >
                      {isBusy && moderateMutation.variables?.status === "REJECTED" ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                      ) : (
                        <XCircle className="h-4 w-4 transition-transform group-hover/reject:scale-110" />
                      )}
                      {isBusy && moderateMutation.variables?.status === "REJECTED" ? "Rejecting…" : "Reject"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
