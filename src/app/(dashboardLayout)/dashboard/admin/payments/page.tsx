"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { getAdminPayments } from "@/services/payment.services";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { EmptyState } from "@/components/shared/EmptyState";
import { adminSelectClass } from "@/lib/adminFormStyles";
import { cn } from "@/lib/utils";
import type { AdminPaymentRow, PaymentStatus } from "@/types/payment.types";
import {
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  RefreshCcw,
  TriangleAlert,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PageSkeleton } from "@/components/shared/AppSkeletons";

function formatUser(p: AdminPaymentRow["user"]) {
  const name = [p.firstName, p.lastName].filter(Boolean).join(" ").trim();
  return name || p.username;
}

function typeLabel(t: AdminPaymentRow["type"]) {
  if (t === "PURCHASE") return "Buy";
  if (t === "RENTAL") return "Rent";
  return "Subscription";
}

function statusBadge(status: PaymentStatus) {
  const map: Record<PaymentStatus, string> = {
    COMPLETED: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300",
    PENDING: "bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-300",
    FAILED: "bg-rose-500/10 text-rose-700 ring-rose-500/25 dark:text-rose-300",
    REFUNDED: "bg-muted text-muted-foreground ring-border",
  };
  return map[status] ?? map.PENDING;
}

const PAGE_SIZE = 15;

export default function AdminPaymentsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<"" | PaymentStatus>("");

  useEffect(() => {
    if (authLoading) return;
    if (user?.role !== "ADMIN") router.replace("/");
  }, [authLoading, user?.role, router]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter]);

  const { data, isLoading, isFetching, refetch, isError } = useQuery({
    queryKey: ["admin-payments", page, statusFilter],
    queryFn: () =>
      getAdminPayments({
        page: String(page),
        limit: String(PAGE_SIZE),
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
    enabled: !authLoading && user?.role === "ADMIN",
  });

  const rows = (data?.data ?? []) as AdminPaymentRow[];
  const meta = data?.meta;
  const summary = meta?.summary;

  const totalPages = meta?.totalPages ?? 0;

  if (authLoading) {
    return <PageSkeleton variant="dashboard" className="min-h-[40vh]" />;
  }

  if (user?.role !== "ADMIN") return null;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 font-sans animate-in fade-in duration-500 sm:space-y-8">
      <div className="flex flex-col gap-5 border-b border-border pb-6 dark:border-rose-500/30 sm:pb-8 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-600 dark:text-amber-400">Admin · Revenue</p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-5xl">
            Payment Dashboard
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Stripe checkout transactions: buy, rent, and subscriptions. Filter by status; totals reflect your database.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="w-full rounded-xl border-border bg-card font-sans text-foreground shadow-sm hover:bg-muted hover:text-foreground dark:border-rose-500/30 sm:w-auto"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          <RefreshCcw className={cn("mr-2 h-4 w-4", isFetching && "animate-spin")} />
          {isFetching ? "Refreshing…" : "Refresh"}
        </Button>
      </div>

      {/* Revenue summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="dashboard-themed-card rounded-2xl border-emerald-500/20 bg-gradient-to-br from-emerald-500/[0.08] to-card">
          <CardHeader className="px-5 pb-2 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              <TrendingUp className="h-4 w-4" />
              Total revenue (completed)
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 sm:px-6">
            {isLoading ? (
              <Skeleton className="h-10 w-32 bg-muted" />
            ) : (
              <p className="text-2xl font-semibold tabular-nums tracking-tight text-foreground sm:text-3xl">
                ${(summary?.revenueCompleted ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            )}
            <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Sum of completed payments</p>
          </CardContent>
        </Card>

        <Card className="dashboard-themed-card rounded-2xl">
          <CardHeader className="px-5 pb-2 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Wallet className="h-4 w-4 text-emerald-400" />
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 sm:px-6">
            {isLoading ? (
              <Skeleton className="h-10 w-16 bg-muted" />
            ) : (
              <p className="text-3xl font-semibold tabular-nums tracking-tight text-foreground">{summary?.countCompleted ?? 0}</p>
            )}
          </CardContent>
        </Card>

        <Card className="dashboard-themed-card rounded-2xl">
          <CardHeader className="px-5 pb-2 sm:px-6">
            <CardTitle className="text-sm font-semibold text-amber-700 dark:text-amber-300">Pending</CardTitle>
          </CardHeader>
          <CardContent className="px-5 sm:px-6">
            {isLoading ? (
              <Skeleton className="h-10 w-16 bg-muted" />
            ) : (
              <p className="text-3xl font-semibold tabular-nums tracking-tight text-foreground">{summary?.countPending ?? 0}</p>
            )}
          </CardContent>
        </Card>

        <Card className="dashboard-themed-card rounded-2xl">
          <CardHeader className="px-5 pb-2 sm:px-6">
            <CardTitle className="text-sm font-semibold text-rose-700 dark:text-rose-300">Failed</CardTitle>
          </CardHeader>
          <CardContent className="px-5 sm:px-6">
            {isLoading ? (
              <Skeleton className="h-10 w-16 bg-muted" />
            ) : (
              <p className="text-3xl font-semibold tabular-nums tracking-tight text-foreground">{summary?.countFailed ?? 0}</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="dashboard-themed-card flex flex-col gap-4 rounded-2xl p-4 dark:border-rose-500/30 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex items-center gap-2 text-foreground">
            <CircleDollarSign className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold">Filter transactions</span>
          </div>
          <label className="sr-only" htmlFor="payment-status-filter">Filter by payment status</label>
          <select
            id="payment-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "" | PaymentStatus)}
            className={cn(adminSelectClass, "w-full sm:w-48 dark:border-rose-500/35 dark:focus:border-rose-400")}
          >
            <option value="">All statuses</option>
            <option value="COMPLETED">Completed</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
        <p className="text-xs text-muted-foreground">
          Showing {rows.length} row{rows.length === 1 ? "" : "s"} · Page {page}
          {totalPages > 0 ? ` of ${totalPages}` : ""}
        </p>
      </div>

      {/* Table */}
      <Card className="dashboard-themed-card overflow-hidden rounded-3xl py-0">
        {isError && (
          <div className="p-6">
            <Alert className="rounded-2xl border border-rose-500/25 bg-rose-500/10 text-rose-900 dark:text-rose-100">
              <TriangleAlert className="h-4 w-4" />
              <AlertTitle>Couldn’t load payments</AlertTitle>
              <AlertDescription>
                {(data as any)?.message ||
                  "Please try again. If the issue persists, check your backend logs / Stripe webhook setup."}
              </AlertDescription>
              <AlertAction>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-9 rounded-xl border-border bg-card text-foreground hover:bg-muted hover:text-foreground dark:border-rose-500/30"
                  onClick={() => refetch()}
                  disabled={isFetching}
                >
                  Retry
                </Button>
              </AlertAction>
            </Alert>
          </div>
        )}

        {!isLoading && !isError && rows.length === 0 && (
          <div className="p-4 sm:p-6">
            <EmptyState
              icon={CircleDollarSign}
              title="No transactions yet"
              description="Once users buy, rent, or subscribe, transactions will appear here."
            />
          </div>
        )}
        {isLoading && (
          <div className="space-y-3 p-4 sm:p-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl bg-muted/70 dark:bg-white/[0.04]" />
            ))}
          </div>
        )}
        {!isLoading && !isError && rows.length > 0 && (
          <>
            <div className="grid gap-3 p-4 lg:hidden">
              {rows.map((p) => {
                const movieOrPlan = p.movie
                  ? p.movie.title
                  : p.subscription
                    ? `${p.subscription.plan} pass`
                    : "—";
                return (
                  <article
                    key={p.id}
                    className="rounded-2xl border border-border bg-background/70 p-4 shadow-sm dark:border-rose-500/20 dark:bg-white/[0.02]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{formatUser(p.user)}</p>
                        <p className="truncate text-xs text-muted-foreground">{p.user.email}</p>
                      </div>
                      <span className="shrink-0 text-right font-semibold tabular-nums text-foreground">
                        ${p.amount.toFixed(2)}{" "}
                        <span className="text-[10px] font-medium uppercase text-muted-foreground">{p.currency}</span>
                      </span>
                    </div>
                    <div className="mt-4 border-t border-border pt-3 dark:border-rose-500/15">
                      <p className="truncate text-sm font-medium text-foreground" title={movieOrPlan}>
                        {movieOrPlan}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-border bg-muted/50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground dark:border-white/10 dark:bg-white/[0.03]">
                          {typeLabel(p.type)}
                        </span>
                        <span className={cn("inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ring-1", statusBadge(p.status))}>
                          {p.status}
                        </span>
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground">{new Date(p.createdAt).toLocaleString()}</p>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full table-fixed text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground dark:border-rose-500/20 dark:bg-white/[0.035]">
                    <th className="w-[22%] px-4 py-4">User</th>
                    <th className="w-[22%] px-4 py-4">Movie / plan</th>
                    <th className="w-[16%] px-4 py-4">Amount</th>
                    <th className="w-[12%] px-4 py-4">Type</th>
                    <th className="w-[13%] px-4 py-4">Status</th>
                    <th className="w-[15%] px-4 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/80 dark:divide-rose-500/10">
                  {rows.map((p) => {
                    const movieOrPlan = p.movie
                      ? p.movie.title
                      : p.subscription
                        ? `${p.subscription.plan} pass`
                        : "—";
                    return (
                      <tr key={p.id} className="transition-colors hover:bg-primary/[0.025] dark:hover:bg-rose-500/[0.035]">
                        <td className="px-4 py-3.5">
                          <p className="truncate font-semibold text-foreground">{formatUser(p.user)}</p>
                          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{p.user.email}</p>
                        </td>
                        <td className="truncate px-4 py-3.5 font-medium text-foreground" title={movieOrPlan}>
                          {movieOrPlan}
                        </td>
                        <td className="px-4 py-3.5 font-semibold tabular-nums text-foreground">
                          ${p.amount.toFixed(2)}{" "}
                          <span className="text-[10px] font-medium uppercase text-muted-foreground">{p.currency}</span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="rounded-full border border-border bg-muted/50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground dark:border-white/10 dark:bg-white/[0.03]">
                            {typeLabel(p.type)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={cn("inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ring-1", statusBadge(p.status))}>
                            {p.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                          {new Date(p.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pb-8">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-xl border-border bg-card text-foreground hover:bg-muted hover:text-foreground dark:border-rose-500/30"
            disabled={page <= 1 || isFetching}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            Previous
          </Button>
          <span className="text-sm font-medium text-muted-foreground">
            {page} / {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-xl border-border bg-card text-foreground hover:bg-muted hover:text-foreground dark:border-rose-500/30"
            disabled={page >= totalPages || isFetching}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
