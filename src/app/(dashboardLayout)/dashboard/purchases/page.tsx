"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getMyPaymentHistory } from "@/services/payment.services";
import { CreditCard, Film, Clock, AlertCircle, CalendarDays, RefreshCcw, ArrowRight, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import type { UserPaymentHistoryRow } from "@/types/payment.types";
import { useUserAccess } from "@/hooks/useUserAccess";

export default function PurchaseHistoryPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ["payment-history"],
    queryFn: () => getMyPaymentHistory(),
  });
  const { hasActiveSubscription, purchasedMovieIds, rentedMovieIds } = useUserAccess();
  const handleRefresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["payment-history"] });
  };

  const payments: UserPaymentHistoryRow[] = data?.data || [];
  const paymentRows = payments.map((payment) => {
    const isMovie = !!payment.movie;
    const isSubscription = !!payment.subscription;
    const title = payment.movie?.title
      || (payment.subscription
        ? `${payment.subscription.plan} PASS`
        : payment.description || "Generic Payment");
    const typeLabel = isSubscription
      ? "UNLIMITED PASS"
      : payment.type === "RENTAL" || payment.description?.includes("Rent")
        ? "RENTAL"
        : "PURCHASE";
    const expiresAt = payment.type === "RENTAL"
      ? payment.expiresAt
      : payment.type === "SUBSCRIPTION"
        ? payment.subscription?.endDate
        : null;

    return {
      payment,
      isMovie,
      isSubscription,
      title,
      typeLabel,
      isSuccess: payment.status === "COMPLETED",
      canPlay: !!payment.movie
        && payment.status === "COMPLETED"
        && (
          hasActiveSubscription
          || purchasedMovieIds.has(payment.movie.id)
          || rentedMovieIds.has(payment.movie.id)
        ),
      accessDate: new Date(payment.createdAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
      expiryDate: expiresAt
        ? new Date(expiresAt).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
          })
        : payment.type === "PURCHASE"
          ? "No expiry"
          : "—",
      isExpired: expiresAt ? new Date(expiresAt) <= new Date() : false,
    };
  });

  return (
    <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex flex-col md:flex-row items-baseline justify-between gap-6 border-b border-white/10 pb-8">
        <div>
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter drop-shadow-2xl">
            Purchase <span className="text-primary italic">History</span>
          </h1>
          <p className="text-zinc-400 mt-3 font-medium text-lg">
            Manage your past billing, subscriptions, and cinematic acquisitions.
          </p>
        </div>
        <Button 
          type="button"
          variant="outline" 
          size="lg" 
          onClick={handleRefresh}
          disabled={isFetching}
          aria-busy={isFetching}
          className="rounded-2xl border-white/10 bg-white/5 hover:bg-white/10 gap-2 text-zinc-300 shadow-xl transition-all active:scale-95"
        >
          <RefreshCcw className={cn("w-4 h-4", isFetching && "animate-spin")} />
          {isFetching ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="w-full h-28 bg-white/5 animate-pulse rounded-[2rem] border border-white/5" />
          ))}
        </div>
      )}

      {/* Error Interface */}
      {isError && (
        <div className="p-12 border border-rose-500/20 bg-rose-500/5 backdrop-blur-3xl rounded-[3rem] flex flex-col items-center justify-center text-center gap-6">
          <div className="p-4 bg-rose-500/20 rounded-full">
             <AlertCircle className="w-12 h-12 text-rose-500" />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-white italic">Protocol Error</h3>
            <p className="text-zinc-400 max-w-sm">There was an issue fetching your transaction logs from the archives.</p>
          </div>
          <Button onClick={handleRefresh} size="lg" className="bg-rose-500 hover:bg-rose-600 rounded-2xl px-10">Try Again</Button>
        </div>
      )}

      {/* Empty Vault State */}
      {!isLoading && !isError && payments.length === 0 && (
        <div className="py-32 border border-dashed border-white/10 rounded-[3rem] flex flex-col items-center justify-center text-center gap-8 glass-morphism relative overflow-hidden group">
          {/* Decorative background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
          
          <div className="w-24 h-24 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-full flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-700">
            <Film className="w-12 h-12 text-primary opacity-80" />
          </div>
          <div className="space-y-3 relative z-10">
            <h3 className="text-3xl font-black text-white tracking-tight">Your Vault is Empty</h3>
            <p className="text-zinc-400 max-w-md mx-auto text-lg leading-relaxed font-medium">
              You haven't acquired any premium cinematic experience yet. Subscribe or purchase a movie to begin your collection.
            </p>
          </div>
          <Link href="/movies">
            <Button size="lg" variant="netflix" className="h-14 px-12 rounded-2xl gap-3 text-lg font-black uppercase tracking-widest shadow-2xl hover:scale-105 transition-all">
                Explore Gallery <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      )}

      {/* Main Transaction List */}
      {!isLoading && payments.length > 0 && (
        <div className="relative overflow-hidden rounded-[2.5rem] border border-border bg-zinc-950/40 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.8)] backdrop-blur-3xl dark:border-primary/40 dark:shadow-[0_0_32px_rgba(229,9,20,0.16),0_32px_64px_-12px_rgba(0,0,0,0.8)]">
          <div className="divide-y divide-border dark:divide-primary/10 2xl:hidden">
            {paymentRows.map(({ payment, isMovie, isSubscription, title, typeLabel, isSuccess, canPlay, accessDate, expiryDate, isExpired }) => (
              <article key={payment.id} className="p-4 transition-colors hover:bg-primary/[0.035] sm:p-6">
                <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                  <div className={cn(
                    "relative flex h-16 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border dark:border-white/10",
                    !payment.movie?.posterUrl && "bg-zinc-900"
                  )}>
                    {payment.movie?.posterUrl ? (
                      <Image src={payment.movie.posterUrl} alt="" fill sizes="48px" unoptimized className="object-cover" />
                    ) : isMovie ? (
                      <Film className="h-6 w-6 text-zinc-500" />
                    ) : isSubscription ? (
                      <CreditCard className="h-6 w-6 text-amber-500 opacity-70" />
                    ) : (
                      <Film className="h-6 w-6 text-zinc-500" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-heading text-base font-bold leading-tight text-white sm:text-lg">
                      {title}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] text-zinc-400">
                        ID: {payment.id.split("-")[0]}
                      </span>
                      <span className={cn(
                        "rounded border px-1.5 py-0.5 text-[9px] font-semibold tracking-wide uppercase",
                        isMovie
                          ? "border-sky-500/20 bg-sky-500/5 text-sky-500"
                          : "border-amber-500/30 bg-amber-500/5 text-amber-500"
                      )}>
                        {isMovie ? "Digital media" : "Subscription"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn(
                      "rounded-xl border px-3 py-1.5 text-[10px] font-semibold tracking-wide uppercase",
                      typeLabel === "PURCHASE"
                        ? "border-[#e50914]/20 bg-[#e50914]/10 text-[#e50914]"
                        : typeLabel === "RENTAL"
                          ? "border-sky-500/20 bg-sky-500/10 text-sky-500"
                          : "border-amber-400/20 bg-amber-400/10 text-amber-500"
                    )}>
                      {typeLabel}
                    </span>

                    <div className={cn(
                      "inline-flex items-center gap-2 rounded-xl border px-3 py-1.5",
                      isSuccess
                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                        : "border-amber-500/20 bg-amber-500/10 text-amber-500"
                    )}>
                      <span className={cn(
                        "h-2 w-2 rounded-full",
                        isSuccess ? "bg-emerald-500" : "bg-amber-500"
                      )} />
                      <span className="text-[10px] font-semibold uppercase tracking-wide">
                        {payment.status}
                      </span>
                    </div>
                  </div>

                  {canPlay && payment.movie && (
                    <Button asChild size="sm" variant="netflix" className="h-9 gap-2 rounded-xl px-4">
                      <Link href={`/movies/${payment.movie.id}?play=1`}>
                        <Play className="h-4 w-4" />
                        Play
                      </Link>
                    </Button>
                  )}
                  {isMovie && payment.type === "RENTAL" && isExpired && !canPlay && (
                    <span className="text-xs font-semibold text-rose-400">Expired</span>
                  )}
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-white/[0.03] p-3 sm:grid-cols-3 sm:p-4">
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Amount</dt>
                    <dd className="mt-1 font-heading text-sm font-bold text-white">
                      ${payment.amount?.toFixed(2) || "0.00"} <span className="font-sans text-[10px] font-medium text-zinc-400">{payment.currency || "USD"}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Access date</dt>
                    <dd className="mt-1 flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                      <CalendarDays className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                      {accessDate}
                    </dd>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Expiry date</dt>
                    <dd className={cn(
                      "mt-1 flex items-center gap-1.5 text-xs font-medium",
                      isExpired ? "text-rose-400" : "text-zinc-300"
                    )}>
                      <Clock className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                      {expiryDate}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>

          <div className="hidden 2xl:block">
            <table className="w-full table-fixed border-collapse text-left font-sans">
              <colgroup>
                <col className="w-[28%]" />
                <col className="w-[12%]" />
                <col className="w-[9%]" />
                <col className="w-[12%]" />
                <col className="w-[12%]" />
                <col className="w-[14%]" />
                <col className="w-[13%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-border bg-white/[0.03] text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:border-primary/20">
                  <th className="px-4 py-5">Cinematic Item</th>
                  <th className="px-4 py-5">Tier / Type</th>
                  <th className="px-4 py-5">Amount</th>
                  <th className="px-4 py-5">Access Date</th>
                  <th className="px-4 py-5">Expiry Date</th>
                  <th className="px-4 py-5">Status</th>
                  <th className="px-4 py-5">Play</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border dark:divide-primary/10">
                {paymentRows.map(({ payment, isMovie, isSubscription, title, typeLabel, isSuccess, canPlay, accessDate, expiryDate, isExpired }) => (
                    <tr key={payment.id} className="group transition-colors duration-200 hover:bg-primary/[0.035]">
                      {/* Item Details with Thumbnail */}
                      <td className="px-4 py-5">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className={cn(
                            "relative flex h-16 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border dark:border-white/10",
                            !payment.movie?.posterUrl && "bg-zinc-900 flex items-center justify-center"
                          )}>
                            {payment.movie?.posterUrl ? (
                              <Image src={payment.movie.posterUrl} alt="" fill sizes="48px" unoptimized className="object-cover" />
                            ) : isSubscription ? (
                              <CreditCard className="h-6 w-6 text-amber-500 opacity-60" />
                            ) : (
                              <Film className="h-6 w-6 text-zinc-500" />
                            )}
                          </div>

                          <div className="min-w-0 space-y-1">
                            <p className="line-clamp-2 font-heading text-sm font-bold leading-tight tracking-tight text-white transition-colors group-hover:text-primary">{title}</p>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[9px] text-zinc-400">ID: {payment.id.split("-")[0]}</span>
                              <span className={cn(
                                "rounded border px-1.5 py-0.5 text-[9px] font-semibold tracking-wide uppercase",
                                isMovie ? "border-sky-500/20 bg-sky-500/5 text-sky-500" : "border-amber-500/30 bg-amber-500/5 text-amber-500"
                              )}>
                                {isMovie ? "Digital media" : "Subscription"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-5">
                        <span className={cn(
                          "inline-flex max-w-full rounded-xl border px-2.5 py-1.5 text-[9px] font-semibold tracking-wide uppercase",
                          typeLabel === "PURCHASE"
                            ? "border-[#e50914]/20 bg-[#e50914]/10 text-[#e50914]"
                            : typeLabel === "RENTAL"
                              ? "border-sky-500/20 bg-sky-500/10 text-sky-500"
                              : "border-amber-400/20 bg-amber-400/10 text-amber-500"
                        )}>
                          {typeLabel}
                        </span>
                      </td>

                      <td className="px-4 py-5">
                        <div className="flex flex-col">
                          <span className="font-heading text-sm font-bold tracking-tight text-white">${payment.amount?.toFixed(2) || "0.00"}</span>
                          <span className="text-[9px] font-medium uppercase text-zinc-400">{payment.currency || "USD"}</span>
                        </div>
                      </td>

                      <td className="px-4 py-5">
                        <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                          <CalendarDays className="h-4 w-4 shrink-0 text-zinc-400" />
                          <span>{accessDate}</span>
                        </div>
                      </td>

                      <td className="px-4 py-5">
                        <div className="flex items-center gap-2 text-xs font-medium">
                          <Clock className="h-4 w-4 shrink-0 text-zinc-400" />
                          <span className={isExpired ? "text-rose-400" : "text-zinc-300"}>{expiryDate}</span>
                        </div>
                      </td>

                      <td className="px-4 py-5">
                        <div className={cn(
                          "inline-flex items-center gap-2 rounded-xl border px-2.5 py-1.5",
                          isSuccess
                            ? "border-emerald-500/20 bg-emerald-500/10"
                            : "border-amber-500/20 bg-amber-500/10"
                        )}>
                          <span className={cn("h-2 w-2 shrink-0 rounded-full", isSuccess ? "bg-emerald-500" : "bg-amber-500")} />
                          <span className={cn(
                            "text-[9px] font-semibold uppercase tracking-wide",
                            isSuccess ? "text-emerald-500" : "text-amber-500"
                          )}>
                            {payment.status}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-5">
                        {canPlay && payment.movie ? (
                          <Button asChild size="sm" variant="netflix" className="h-9 gap-1.5 rounded-xl px-3">
                            <Link href={`/movies/${payment.movie.id}?play=1`}>
                              <Play className="h-3.5 w-3.5" />
                              Play
                            </Link>
                          </Button>
                        ) : isMovie && payment.type === "RENTAL" && isExpired ? (
                          <span className="text-xs font-semibold text-rose-400">Expired</span>
                        ) : (
                          <span className="text-zinc-500">—</span>
                        )}
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>

          {isFetching && !isLoading && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 z-20 flex items-center justify-center bg-black/25 backdrop-blur-[2px] dark:bg-black/55"
            >
              <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 text-sm font-semibold text-foreground shadow-2xl">
                <RefreshCcw className="h-5 w-5 animate-spin text-primary" />
                Refreshing transactions...
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
