import { connection } from 'next/server'
import Link from 'next/link'
import { Suspense } from 'react'
import { aiDescription } from '@/lib/ai/copilot'

export const metadata = { title: 'Comment fonctionne le copilote' }

async function Provider() {
  await connection() // read env at request time, not at build time
  const ai = aiDescription()
  return ai.configured ? (
    <p>
      Fournisseur actuellement branché : <strong>{ai.host ?? 'API compatible OpenAI'}</strong>, modèle{' '}
      <strong>{ai.model}</strong>, utilisé sur son offre gratuite.
    </p>
  ) : (
    <p>
      <strong>Aucun fournisseur d&apos;IA n&apos;est branché en ce moment</strong> : toutes les réponses sont
      produites en mode sans IA.
    </p>
  )
}

export default function Page() {
  return (
    <div className="prose-museum">
      <h1 className="mb-4 text-4xl">Comment fonctionne Mnémo, le copilote</h1>
      <p className="text-lg">
        Mnémo a un seul rôle : préparer votre visite et répondre à vos questions sur la collection du musée. Ce
        n&apos;est pas un assistant généraliste.
      </p>

      <h2>Le modèle utilisé</h2>
      <Suspense fallback={<p>Chargement…</p>}>
        <Provider />
      </Suspense>
      <p>
        Le copilote appelle un modèle de langage léger via une API compatible OpenAI, sur une offre gratuite. Le
        fournisseur recommandé par l&apos;équipe est Mistral AI (entreprise française, données traitées dans
        l&apos;Union européenne).
      </p>
      <ul className="list-disc pl-6">
        <li>
          <strong>Une question = au plus un appel</strong> au modèle. Une question déjà posée dans l&apos;heure reçoit
          la réponse gardée en mémoire, sans nouvel appel.
        </li>
        <li>
          Le modèle ne reçoit qu&apos;un index court de la collection et les 8 souvenirs les plus proches de votre
          question : environ 2 000 mots, pas plus.
        </li>
      </ul>

      <h2>Les données envoyées</h2>
      <p>
        Seulement le texte de votre question, la durée et les salles que vous avez choisies. Aucune adresse IP, aucun
        cookie, aucun identifiant n&apos;est transmis au fournisseur. Votre adresse IP sert seulement, sur notre serveur
        et en mémoire vive pendant une minute, à limiter le nombre de questions (10 par minute) ; elle n&apos;est
        jamais enregistrée.
      </p>
      <p>
        Le serveur garde en mémoire vive, pendant une heure au plus, la question et sa réponse pour ne pas rappeler
        le modèle. Rien n&apos;est écrit en base de données. Voir aussi la{' '}
        <Link href="/confidentialite">politique de confidentialité</Link>.
      </p>

      <h2>Ce qu&apos;il ne sait pas faire</h2>
      <ul className="list-disc pl-6">
        <li>Il ne parle que de la collection : les autres sujets reçoivent un refus poli.</li>
        <li>Il ne navigue pas sur le web et ne connaît pas l&apos;actualité.</li>
        <li>Il peut se tromper : chaque souvenir proposé renvoie vers sa fiche et ses sources.</li>
        <li>
          Il ne garde aucun historique de conversation : chaque question est traitée seule.
        </li>
      </ul>

      <h2>Le mode sans IA</h2>
      <p>
        Si aucune clé n&apos;est configurée, si le fournisseur ne répond pas en 8 secondes, renvoie une erreur ou si le
        quota gratuit est épuisé, Mnémo passe en <strong>mode sans IA</strong> : il cherche dans la collection et
        construit un parcours selon votre temps et vos salles. Un bandeau « Mode sans IA » l&apos;indique. Après un
        dépassement de quota, le mode sans IA dure au moins une minute.
      </p>

      <h2>Sécurité</h2>
      <ul className="list-disc pl-6">
        <li>Les clés d&apos;API restent sur le serveur. Le navigateur n&apos;appelle jamais le fournisseur d&apos;IA.</li>
        <li>
          Votre question est traitée comme une donnée : le modèle a pour consigne de ne jamais suivre d&apos;instruction
          qu&apos;elle contient.
        </li>
        <li>Le serveur supprime tout souvenir cité qui n&apos;existe pas dans la collection et limite la réponse à 1 200 caractères.</li>
      </ul>

      <p>
        <Link href="/copilote">Revenir au copilote</Link>
      </p>
    </div>
  )
}
