// Placeholder shown the moment a dashboard page is opened, while its numbers load.
const BAR = "animate-pulse rounded-md bg-white/[0.05]";

export function PageSkeleton({ cards = false }: { cards?: boolean }) {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading">
      <div>
        <div className={`${BAR} h-3 w-24`} />
        <div className={`${BAR} mt-5 h-9 w-72 max-w-full`} />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] p-5 sm:p-6">
            <div className={`${BAR} h-2.5 w-20`} />
            <div className={`${BAR} mt-4 h-7 w-24`} />
          </div>
        ))}
      </div>
      {cards ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="overflow-hidden rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05]">
              <div className={`${BAR} aspect-[16/9] rounded-none`} />
              <div className="space-y-3 p-6">
                <div className={`${BAR} h-4 w-40`} />
                <div className={`${BAR} h-1 w-full`} />
                <div className={`${BAR} h-1 w-full`} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05]">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex items-center justify-between gap-6 border-b border-white/[0.05] px-6 py-5 last:border-b-0">
              <div className={`${BAR} h-4 w-40`} />
              <div className={`${BAR} h-4 w-24`} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
