import Link from 'next/link'

/** Placeholder for pages that later slices fill in, so header and footer links never 404. */
export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="prose-museum">
      <h1 className="mb-4 text-4xl">{title}</h1>
      <p>Cette aile du musée est encore en travaux. Les souvenirs arrivent.</p>
      <p>
        <Link href="/">Retour au hall</Link>
      </p>
    </div>
  )
}
