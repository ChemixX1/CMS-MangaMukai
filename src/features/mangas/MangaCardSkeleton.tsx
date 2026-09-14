/** Placeholder animado con las mismas proporciones que MangaCard. */
export function MangaCardSkeleton() {
  return (
    <div className="w-full animate-pulse overflow-hidden rounded-xl border border-neutral-500/20">
      <div className="aspect-[180/277] bg-neutral-700/60" />
      <div className="h-11 space-y-2 bg-neutral-700 px-[5px] pt-[6px]">
        <div className="h-2.5 w-3/4 rounded bg-neutral-500/40" />
        <div className="h-3 w-1/3 rounded bg-neutral-500/40" />
      </div>
    </div>
  )
}
