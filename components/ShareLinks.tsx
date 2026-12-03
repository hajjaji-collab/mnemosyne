import { shareLinks } from '@/lib/site'

/** Plain links to share intents: no SDK, nothing loads until the visitor clicks. */
export function ShareLinks({ title, url }: { title: string; url: string }) {
  return (
    <section aria-labelledby="partager" className="grid gap-2">
      <h2 id="partager" className="text-xl">
        Partager ce souvenir
      </h2>
      <ul className="flex flex-wrap gap-2">
        {shareLinks(title, url).map((s) => (
          <li key={s.network}>
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-full border-2 border-line px-4 font-bold no-underline hover:border-ink"
            >
              {s.label}
              <span className="sr-only"> (nouvelle fenêtre)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
