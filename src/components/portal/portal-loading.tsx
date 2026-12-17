import { Skeleton } from "@/components/ui/skeleton";

/** Shown the moment a portal link is clicked, while the next page loads its data. */
export function PortalLoading() {
  return (
    <div role="status" className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <span className="sr-only">Loading</span>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-9 w-64 max-w-full bg-sidebar/15" />
        <Skeleton className="h-4 w-96 max-w-full bg-sidebar/10" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-24 rounded-xl bg-sidebar/15" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-xl bg-sidebar/10" />
    </div>
  );
}
