import Link from 'next/link'
import { aiDescription } from '@/lib/ai/copilot'
import { EXAMPLE_QUERIES } from '@/lib/ai/examples'

export const metadata = { title: 'Comment marche notre copilote ?' }

/** Reads the server env at build time: on Vercel, changing a variable means a redeploy anyway. */
function Provider() {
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
      <h1 className="mb-4 text-4xl">Comment marche notre copilote ?</h1>
      <p className="text-lg">
        Mnémo a un seul rôle : préparer votre visite et répondre à vos questions sur la collection du musée. Ce
        n&apos;est pas un assistant généraliste.
      </p>

      <nav aria-label="Sur cette page">
        <ul className="list-disc pl-6">
          <li><a href="#modele">Le modèle utilisé</a></li>
          <li><a href="#appels">Le nombre d&apos;appels à l&apos;IA</a></li>
          <li><a href="#donnees">Les données envoyées</a></li>
          <li><a href="#doutes">Comment il signale ses doutes</a></li>
          <li><a href="#limites">Ce qu&apos;il ne sait pas faire</a></li>
          <li><a href="#mode-sans-ia">Le mode sans IA</a></li>
          <li><a href="#securite">Sécurité</a></li>
          <li><a href="#essayer">Trois questions à essayer</a></li>
        </ul>
      </nav>

      <h2 id="modele">Le modèle utilisé</h2>
      <Provider />
      <p>
        Le copilote appelle un modèle de langage léger via une API compatible OpenAI, sur une offre gratuite. Le
        fournisseur recommandé par l&apos;équipe est Mistral AI (entreprise française, données traitées dans
        l&apos;Union européenne).
      </p>
      <p>
        Le modèle ne reçoit qu&apos;un index court de la collection (une ligne par souvenir) et les 8 souvenirs les
        plus proches de votre question : environ 2 000 mots, pas plus. Sa réponse est limitée à 500 jetons.
      </p>

      <h2 id="appels">Le nombre d&apos;appels à l&apos;IA</h2>
      <p>
        <strong>Une question = au plus un appel</strong> au modèle, jamais de conversation en plusieurs tours. Chaque
        réponse affiche le nombre d&apos;appels qu&apos;elle a coûté.
      </p>
      <table className="copilot-calls">
        <caption className="sr-only">Appels à l&apos;IA selon la situation</caption>
        <thead>
          <tr>
            <th scope="col">Situation</th>
            <th scope="col">Appels</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Une nouvelle question, IA disponible</td><td>1</td></tr>
          <tr><td>La même question dans l&apos;heure (réponse gardée en mémoire)</td><td>0</td></tr>
          <tr><td>Demande de clé, de consignes ou de changement de rôle (garde-fou)</td><td>0</td></tr>
          <tr><td>Pas de clé, ou quota gratuit épuisé (mode sans IA)</td><td>0</td></tr>
          <tr><td>L&apos;IA ne répond pas en 8 secondes ou répond mal (mode sans IA)</td><td>1, sans nouvel essai</td></tr>
        </tbody>
      </table>

      <h2 id="donnees">Les données envoyées</h2>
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

      <h2 id="doutes">Comment il signale ses doutes</h2>
      <p>Chaque réponse se termine par trois informations, écrites en toutes lettres :</p>
      <ul className="list-disc pl-6">
        <li>
          <strong>Son mode</strong> : rédigée par l&apos;IA, construite sans IA, ou refusée par le garde-fou.
        </li>
        <li>
          <strong>Sa fiabilité</strong> : élevée (les fiches répondent directement), moyenne (elles répondent en
          partie) ou faible (la collection ne dit presque rien). En mode IA, le modèle l&apos;estime lui-même ; le
          serveur la baisse s&apos;il ne cite aucun souvenir pour l&apos;appuyer. Sans IA, elle dépend de ce que la
          recherche a trouvé.
        </li>
        <li>
          <strong>Ses limites</strong> : ce dont le modèle n&apos;est pas sûr, un rappel que les souvenirs datés après
          2026 sont imaginés, et qu&apos;une réponse d&apos;IA peut contenir des erreurs. Ces rappels sont ajoutés par le
          serveur, pas laissés au modèle.
        </li>
      </ul>

      <h2 id="limites">Ce qu&apos;il ne sait pas faire</h2>
      <ul className="list-disc pl-6">
        <li>Il ne parle que de la collection : les autres sujets reçoivent un refus poli.</li>
        <li>Il ne navigue pas sur le web et ne connaît pas l&apos;actualité.</li>
        <li>Il peut se tromper : chaque souvenir proposé renvoie vers sa fiche et ses sources.</li>
        <li>
          Il ne garde aucun historique de conversation : chaque question est traitée seule.
        </li>
      </ul>

      <h2 id="mode-sans-ia">Le mode sans IA</h2>
      <p>
        Si aucune clé n&apos;est configurée, si le fournisseur ne répond pas en 8 secondes, renvoie une erreur ou si le
        quota gratuit est épuisé, Mnémo passe en <strong>mode sans IA</strong> : il cherche dans la collection et
        construit un parcours selon votre temps et vos salles. Un bandeau « Mode sans IA » l&apos;indique. Après un
        dépassement de quota, le mode sans IA dure au moins une minute.
      </p>

      <h2 id="securite">Sécurité</h2>
      <ul className="list-disc pl-6">
        <li>
          <strong>Garde-fou côté serveur</strong> : une demande de clé, de mot de passe, de consignes ou de changement
          de rôle est refusée avant tout appel à l&apos;IA, dans tous les modes.
        </li>
        <li>Les clés d&apos;API restent sur le serveur. Le navigateur n&apos;appelle jamais le fournisseur d&apos;IA.</li>
        <li>
          Votre question est traitée comme une donnée : le modèle a pour consigne de ne jamais suivre d&apos;instruction
          qu&apos;elle contient.
        </li>
        <li>Le serveur supprime tout souvenir cité qui n&apos;existe pas dans la collection et limite la réponse à 1 200 caractères.</li>
      </ul>

      <h2 id="essayer">Trois questions à essayer</h2>
      <p>Elles sont aussi proposées en un clic sur la page du copilote.</p>
      <ol className="list-decimal pl-6">
        {EXAMPLE_QUERIES.map((q) => (
          <li key={q.id}>
            {q.id === 'piege' && <strong>Piège : </strong>}« {q.question} »<br />
            Résultat attendu : {q.expect}
          </li>
        ))}
      </ol>

      <p>
        <Link href="/copilote">Revenir au copilote</Link>
      </p>
    </div>
  )
}
