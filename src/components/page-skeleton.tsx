export function PageSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div className="mx-auto w-full max-w-[84rem] px-4 py-16 sm:px-6 lg:px-8" aria-busy="true" aria-label="Cargando">
      <div className="h-3 w-24 animate-pulse rounded-full bg-sand dark:bg-ivory/10" />
      <div className="mt-5 h-12 w-2/3 max-w-lg animate-pulse rounded-field bg-sand dark:bg-ivory/10" />
      <div className="mt-4 h-4 w-full max-w-md animate-pulse rounded-full bg-sand/80 dark:bg-ivory/[0.07]" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: cards }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-card border border-line bg-paper dark:border-ivory/10 dark:bg-night-raised">
            <div className="aspect-[4/5] animate-pulse bg-sand dark:bg-ivory/10" />
            <div className="space-y-2 p-4">
              <div className="h-3 w-1/3 animate-pulse rounded-full bg-sand dark:bg-ivory/10" />
              <div className="h-4 w-3/4 animate-pulse rounded-full bg-sand dark:bg-ivory/10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
