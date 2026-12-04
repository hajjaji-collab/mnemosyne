'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { ask, type AskState } from '@/app/copilote/actions'
import type { ExampleQuery } from '@/lib/ai/examples'
import type { Confidence, CopilotResponse } from '@/lib/ai/schema'
import { KindBadge } from '../KindBadge'

type Props = {
  rooms: { id: string; name: string }[]
  roomNames: Record<string, string>
  examples: readonly ExampleQuery[]
}

const durations = [5, 10, 20, 45] as const

/** The confidence levels, in words: the bars are decoration, the text carries the meaning. */
const CONFIDENCE: Record<Confidence, { bars: number; label: string; help: string }> = {
  haute: { bars: 3, label: 'élevée', help: 'Les fiches du musée répondent directement à votre question.' },
  moyenne: { bars: 2, label: 'moyenne', help: 'Les fiches répondent en partie : vérifiez les souvenirs proposés.' },
  faible: { bars: 1, label: 'faible', help: 'La collection ne dit presque rien là-dessus : prenez cette réponse comme une piste.' },
}

const MODE: Record<CopilotResponse['mode'], string> = {
  ia: 'Réponse rédigée par l’IA',
  'sans-ia': 'Mode sans IA',
  'garde-fou': 'Demande refusée par le garde-fou',
}

function calls(result: CopilotResponse): string {
  if (result.cached) return '0 (réponse déjà donnée dans l’heure, gardée en mémoire)'
  if (result.mode === 'garde-fou') return '0 (refusée avant tout appel)'
  if (result.mode === 'sans-ia') return result.aiCalls ? '1 (l’IA n’a pas répondu à temps, mode sans IA)' : '0'
  return '1'
}

/** The copilot form. A server action answers, so it works with JavaScript off. */
export function CopilotForm({ rooms, roomNames, examples }: Props) {
  const [state, action, pending] = useActionState<AskState, FormData>(ask, { question: '' })
  const result = state.result

  return (
    <div className="grid gap-6">
      <form action={action} className="copilot-form panel grid gap-5 p-4 sm:p-6" aria-describedby="copilote-perimetre">
        <div className="grid gap-2">
          <label htmlFor="question" className="text-lg font-bold">
            Votre question
          </label>
          <p id="question-aide" className="m-0 text-sm text-muted">
            Votre temps de visite, un thème, ou une question sur un souvenir. 500 caractères au maximum. Ne donnez pas
            d&apos;informations personnelles.
          </p>
          <textarea
            // A new key after each answer, so the field shows the question that was answered.
            key={state.question}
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

        <div role="group" aria-labelledby="exemples-titre" className="grid gap-2">
          <p id="exemples-titre" className="m-0 font-bold">
            Pas d&apos;idée ? Essayez une de ces questions
          </p>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {examples.map((q) => (
              <li key={q.id}>
                <button
                  type="submit"
                  name="example"
                  value={q.id}
                  formNoValidate
                  disabled={pending}
                  className="copilot-example"
                  aria-describedby={`exemple-${q.id}`}
                >
                  {q.id === 'piege' && <span aria-hidden="true">⚠ </span>}
                  {q.label}
                </button>
                <span id={`exemple-${q.id}`} className="sr-only">
                  Pose la question : « {q.question} »
                </span>
              </li>
            ))}
          </ul>
        </div>

        <fieldset className="grid gap-2">
          <legend className="mb-1 font-bold">Temps disponible (facultatif)</legend>
          <div className="flex flex-wrap gap-2">
            {durations.map((d) => (
              <label key={d} className="copilot-choice">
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
              <label key={r.id} className="copilot-choice">
                <input type="checkbox" name="interests" value={r.id} />
                {r.name}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={pending} className="btn">
            {pending ? 'Mnémo réfléchit…' : 'Demander à Mnémo'}
          </button>
          <p role="status" className="m-0 text-muted">
            {pending ? 'Mnémo cherche dans la collection…' : ''}
          </p>
        </div>
      </form>

      <section aria-labelledby="reponse-titre" aria-live="polite" aria-busy={pending} className="grid gap-4">
        {state.error && (
          <p role="alert" className="rounded-lg border-2 border-ink bg-panel p-4 font-bold">
            {state.error}
          </p>
        )}
        {result && (
          <article className="copilot-answer panel grid gap-4 p-4 sm:p-6">
            <header className="grid gap-2">
              <h2 id="reponse-titre" className="m-0 text-2xl">
                La réponse de Mnémo
              </h2>
              <p className="m-0 text-sm text-muted">
                Votre question : « {state.question} »
              </p>
              <p className="copilot-mode m-0" data-mode={result.mode}>
                <span aria-hidden="true">{result.mode === 'ia' ? '✦' : result.mode === 'sans-ia' ? '⌕' : '⛨'} </span>
                {MODE[result.mode]}
              </p>
            </header>

            {result.mode === 'sans-ia' && (
              <p className="m-0 rounded-lg border-2 border-sun p-3">
                <strong>Mode sans IA</strong> : cette réponse vient d&apos;une recherche dans la collection et d&apos;un
                calcul de parcours, sans intelligence artificielle. Le musée reste utilisable.{' '}
                <Link href="/copilote/comment-ca-marche#mode-sans-ia">Pourquoi ?</Link>
              </p>
            )}

            <div className="prose-museum">
              {result.answer.split(/\n{2,}/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {!result.outOfScope && (
              <p className="copilot-confidence m-0" data-level={result.confidence}>
                <span className="copilot-bars" aria-hidden="true">
                  {[1, 2, 3].map((n) => (
                    <span key={n} className={n <= CONFIDENCE[result.confidence].bars ? 'is-on' : ''} />
                  ))}
                </span>
                <span>
                  <strong>Fiabilité : {CONFIDENCE[result.confidence].label}.</strong> {CONFIDENCE[result.confidence].help}
                </span>
              </p>
            )}

            {result.exhibits.length > 0 && (
              <div className="grid gap-2">
                <h3 className="m-0 text-xl">Les souvenirs à voir</h3>
                <ol className="m-0 grid list-decimal gap-2 pl-6">
                  {result.exhibits.map((e) => (
                    <li key={e.slug}>
                      <Link href={`/oeuvres/${e.slug}`} className="font-bold">
                        {e.title}
                      </Link>{' '}
                      <span className="text-muted">
                        ({e.year}, {roomNames[e.room] ?? e.room})
                      </span>{' '}
                      <KindBadge kind={e.kind} size="sm" />
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className="copilot-limits grid gap-2">
              <h3 className="m-0 text-lg">Les limites de cette réponse</h3>
              <ul className="m-0 grid list-disc gap-1 pl-6">
                {result.limits.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-sm">
              <p className="m-0">
                Appels à l&apos;IA pour cette réponse : <strong>{calls(result)}</strong>
              </p>
              <p className="m-0 flex flex-wrap gap-4">
                <a href="#question">Poser une autre question</a>
                <Link href="/copilote/comment-ca-marche">Comment marche notre copilote ?</Link>
              </p>
            </footer>
          </article>
        )}
      </section>
    </div>
  )
}
