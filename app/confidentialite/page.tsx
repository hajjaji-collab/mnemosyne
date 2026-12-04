import Link from 'next/link'
import { legal } from '@/lib/legal'

export const metadata = { title: 'Confidentialité' }

export default function Page() {
  return (
    <div className="prose-museum">
      <h1 className="mb-4 text-4xl">Politique de confidentialité</h1>
      <p className="text-lg">
        En bref : <strong>aucun cookie, aucun traceur, aucun service tiers au chargement des pages.</strong> Le musée
        ne vous demande aucun compte. Il ne traite que ce que vous choisissez d&apos;écrire.
      </p>
      <p>
        Responsable des traitements : {legal.publisher}. Contact :{' '}
        <a href={`mailto:${legal.contactEmail}`}>{legal.contactEmail}</a>.
      </p>

      <h2 id="livre-or">1. Le livre d&apos;or</h2>
      <ul className="list-disc pl-6">
        <li><strong>Finalité</strong> : publier les « souvenirs du futur » laissés par les visiteurs.</li>
        <li>
          <strong>Données</strong> : le texte du souvenir, un pseudonyme si vous en donnez un, la date, et
          l&apos;origine (site web ou assistant IA connecté au musée). Aucune adresse e-mail, aucune adresse IP.
        </li>
        <li><strong>Base légale</strong> : votre consentement, exprimé en déposant le souvenir.</li>
        <li><strong>Visibilité</strong> : les souvenirs sont publics. N&apos;y mettez pas d&apos;information personnelle.</li>
        <li><strong>Durée</strong> : {legal.guestbookRetention}.</li>
        <li>
          <strong>Retrait</strong> : écrivez-nous en citant le texte et la date ; nous le supprimons. Un filtre retire
          aussi les insultes et les liens.
        </li>
        <li><strong>Hébergement</strong> : {legal.database.name}, base Redis située en {legal.database.region}.</li>
      </ul>

      <h2 id="copilote">2. Mnémo, le copilote</h2>
      <ul className="list-disc pl-6">
        <li><strong>Finalité</strong> : préparer votre visite et répondre à vos questions sur la collection.</li>
        <li>
          <strong>Données envoyées au fournisseur d&apos;IA</strong> : le texte de votre question, la durée et les salles
          choisies. Aucune adresse IP, aucun cookie, aucun identifiant.
        </li>
        <li>
          <strong>Fournisseur</strong> : une API d&apos;IA sur offre gratuite. Fournisseur recommandé par l&apos;équipe :{' '}
          {legal.ai.recommended}. Si un fournisseur situé hors de l&apos;Union européenne est utilisé, votre question
          y est transférée ; ses conditions (lieu de traitement, réutilisation éventuelle des questions pour entraîner
          ses modèles) s&apos;appliquent. Le fournisseur et le modèle en service sont indiqués sur{' '}
          <Link href="/copilote/comment-ca-marche">Comment ça marche</Link>.
        </li>
        <li>
          <strong>Sur notre serveur</strong> : la question et sa réponse restent en mémoire vive une heure au plus
          pour éviter un second appel ; rien n&apos;est écrit en base de données.
        </li>
        <li><strong>Base légale</strong> : votre demande (vous posez la question). N&apos;y mettez pas d&apos;information personnelle.</li>
        <li>Sans fournisseur configuré, ou en cas de panne, Mnémo répond en « mode sans IA » sans rien envoyer à l&apos;extérieur.</li>
      </ul>

      <h2 id="mesure">3. Mesure d&apos;audience</h2>
      <ul className="list-disc pl-6">
        <li>
          À chaque page vue, votre navigateur envoie à <strong>notre propre serveur</strong> l&apos;adresse de la page
          (par exemple <code>/frise</code>). Nous ajoutons 1 au compteur de cette page pour ce jour.
        </li>
        <li>
          Nous stockons seulement <strong>page, jour, nombre</strong>. Pas de cookie, pas d&apos;adresse IP, pas
          d&apos;identifiant, pas d&apos;empreinte du navigateur, aucun outil tiers. Le résultat est public sur{' '}
          <Link href="/stats">Stats</Link>. Chaque compteur du jour s&apos;efface automatiquement au bout de 12 mois.
        </li>
        <li>
          <strong>Pourquoi il n&apos;y a pas de bandeau de consentement</strong> : la règle européenne
          « cookies » (article 82 de la loi Informatique et Libertés) vise les lectures et écritures sur votre
          appareil. Ce compteur n&apos;en fait aucune : il ne dépose ni ne lit rien sur votre appareil, et ne
          produit que des totaux anonymes. Il n&apos;y a donc rien à consentir. Les autres données gardées sur votre
          appareil (section 5) sont strictement nécessaires aux fonctions que vous utilisez.
        </li>
      </ul>

      <h2 id="securite">4. Limitation des abus</h2>
      <p>
        Pour éviter les envois massifs, le serveur compte les envois récents de chaque adresse IP (10 questions et 5
        souvenirs par minute). L&apos;adresse est transformée en empreinte (hachage), gardée en mémoire vive une minute,
        jamais écrite sur disque ni transmise. Base légale : intérêt légitime (sécurité du service). L&apos;hébergeur
        Vercel tient aussi des journaux techniques de connexion pour faire fonctionner et protéger le service.
      </p>

      <h2 id="appareil">5. Ce qui reste sur votre appareil</h2>
      <p>
        Ces informations sont enregistrées dans le stockage local de votre navigateur. Elles ne quittent jamais votre
        appareil et ne nous sont jamais envoyées. Vous pouvez les effacer en vidant les données du site.
      </p>
      <ul className="list-disc pl-6">
        <li><code>mnemo:prefs</code> : vos réglages d&apos;affichage et ceux de Mnémo.</li>
        <li><code>mnemo:integrity</code> : la netteté de chaque souvenir pour vous (images qui s&apos;effacent).</li>
        <li><code>mnemo:tours</code> : votre progression dans les visites guidées, pour « Reprendre ».</li>
        <li><code>mnemo:anomalies</code> et <code>mnemo:visits:…</code> : le jeu des anomalies.</li>
        <li><code>mnemo:greeted</code> (le temps de la session) : pour que Mnémo ne vous salue qu&apos;une fois.</li>
      </ul>

      <h2 id="partage">6. Boutons de partage</h2>
      <p>
        Les liens « Partager » vers Mastodon, Bluesky et LinkedIn sont de simples liens. Aucun script de ces réseaux
        n&apos;est chargé ; rien ne leur est envoyé tant que vous ne cliquez pas.
      </p>

      <h2 id="droits">7. Vos droits</h2>
      <p>
        Vous avez un droit d&apos;accès, de rectification, d&apos;effacement, d&apos;opposition et de limitation. Écrivez à{' '}
        <a href={`mailto:${legal.contactEmail}`}>{legal.contactEmail}</a>. Nous répondons sous un mois. Comme nous ne
        connaissons ni votre nom ni votre adresse, indiquez le texte et la date du souvenir concerné.
      </p>
      <p>
        Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir la CNIL : 3 place de Fontenoy, TSA
        80715, 75334 Paris Cedex 07, <a href="https://www.cnil.fr/fr/plaintes">www.cnil.fr/fr/plaintes</a>.
      </p>
    </div>
  )
}
