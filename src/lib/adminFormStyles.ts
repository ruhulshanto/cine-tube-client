/** Shared theme-aware admin form controls. */
export const adminInputClass =
  "rounded-xl border border-border bg-background text-foreground shadow-sm placeholder:text-muted-foreground " +
  "focus-visible:border-primary/50 focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:outline-none dark:border-zinc-700/70 dark:bg-zinc-900/50 dark:shadow-inner";

export const adminSelectClass =
  "h-11 w-full cursor-pointer appearance-none rounded-xl border border-border bg-background px-3 pr-10 text-sm font-medium text-foreground shadow-sm " +
  "focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/25 dark:border-zinc-700/70 dark:bg-zinc-900 dark:shadow-inner " +
  "[background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23a1a1aa' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")] " +
  "[background-position:right_0.65rem_center] [background-repeat:no-repeat]";

export const adminOptionClass = "bg-background text-foreground dark:bg-zinc-900 dark:text-zinc-100";
