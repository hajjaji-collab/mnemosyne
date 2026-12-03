'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { ask, type AskState } from '@/app/copilote/actions'

type Props = { rooms: { id: string; name: string }[]; roomNames: Record<string, string> }

const durations = [5, 10, 20, 45] as const

/** The copilot form. A server action answers, so it works with JavaScript off. */
export function CopilotForm({ rooms, roomNames }: Props) {
  const [state, action, pending] = useActionState<AskState, FormData>(ask, { question: '' })
  const result = state.result

  return (
    <div className="grid gap-6">
      <form action={action} className="grid gap-5 rounded-lg border border-line bg-panel p-4 sm:p-6">
        <div className="grid gap-2">
          <label htmlFor="question" className="text-lg font-bold">
            Votre question
          </label>
          <p id="question-aide" className="text-sm text-muted">
            Par exemple : « J&apos;ai 10 minutes et j&apos;adore l&apos;espace, qu&apos;est-ce que je vois ? » (500 caractères au
            maximum)
          </p>
          <textarea
            id="question"
            name="question"
            required
            maxLength={500}
            rows={3}
            defaultValue={state.question}
            aria-describedby="question-aide"
            className="w-full rounded-lg border-2 border-line bg-bg p-3 text-ink"
          />
        </div>

        <fieldset className="grid gap-2">
          <legend className="mb-1 font-bold">Temps disponible (facultatif)</legend>
          <div className="flex flex-wrap gap-2">
            {durations.map((d) => (
              <label key={d} className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-line px-3">
                <input type="radio" name="minutes" value={d} />
                {d} min
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="grid gap-2">
          <legend className="mb-1 font-bold">Salles qui vous intéressent (facultatif)</legend>
          <div className="flex flex-wrap gap-2">
            {rooms.map((r) => (
              <label key={r.id} className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-line px-3">
                <input type="checkbox" name="interests" value={r.id} />
                {r.name}
              </label>
            ))}
          </div>
        </fieldset>

        <p>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-11 items-center rounded-full bg-night px-5 font-bold text-white disabled:opacity-70"
          >
            {pending ? 'Mnémo réfléchit…' : 'Demander à Mnémo'}
          </button>
        </p>
      </form>

      <section aria-labelledby="reponse-titre" aria-live="polite" className="grid gap-3">
        {state.error && (
          <p role="alert" className="rounded-lg border-2 border-ink bg-panel p-4 font-bold">
            {state.error}
          </p>
        )}
        {result && (
          <>
            <h2 id="reponse-titre" className="text-2xl">
              La réponse de Mnémo
            </h2>
            {result.mode === 'sans-ia' && (
              <p className="rounded-lg border-2 border-sun bg-panel p-3">
                <strong>Mode sans IA</strong> : cette réponse vient d&apos;une recherche dans la collection, sans
                intelligence artificielle. <Link href="/copilote/comment-ca-marche">Pourquoi ?</Link>
              </p>
            )}
            <div className="prose-museum">
              {result.answer.split(/\n{2,}/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {result.exhibits.length > 0 && (
              <>
                <h3 className="text-xl">Les souvenirs à voir</h3>
                <ol className="grid list-decimal gap-2 pl-6">
                  {result.exhibits.map((e) => (
                    <li key={e.slug}>
                      <Link href={`/oeuvres/${e.slug}`} className="font-bold">
                        {e.title}
                      </Link>{' '}
                      <span className="text-muted">({roomNames[e.room] ?? e.room})</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </>
        )}
      </section>
    </div>
  )
}
