interface PlaceholderPageProps {
  title: string
}

/** Página provisional para las secciones aún no diseñadas. */
export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <div className="px-[39px] pt-[42px]">
      <h1 className="font-display text-5xl leading-none text-white uppercase">{title}</h1>
      <p className="mt-6 text-sm text-zinc-400">Sección en construcción.</p>
    </div>
  )
}
