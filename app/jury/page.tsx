import Link from 'next/link'
import { EXAMPLE_QUERIES } from '@/lib/ai/examples'
import { absoluteUrl } from '@/lib/site'

export const metadata = { title: 'Espace jury' }

export default function Page() {
  const mcpUrl = absoluteUrl('/api/mcp')
  return (
    <div className="prose-museum">
      <p className="!mb-2 font-bold uppercase tracking-widest text-muted">Nuit de l&apos;Info 2026</p>
      <h1 className="mb-4 text-4xl">Espace jury</h1>
      <p className="text-lg">
        MNÉMOSYNE est le musée des réussites de l&apos;humanité entre 2006 et 2046, raconté par quelqu&apos;un qui revient
        de 2046 et dont les souvenirs s&apos;effacent. Voici où trouver chaque élément du sujet et des défis.
      </p>

      <h2>Le sujet « Musée »</h2>
      <ul className="list-disc pl-6">
        <li>Salles thématiques : le <Link href="/#salles">plan du Hall</Link>, six salles dont le Cabinet des curiosités.</li>
        <li>Visites guidées : <Link href="/visites">trois parcours</Link>, utilisables au clavier et sans JavaScript.</li>
        <li>
          <Link href="/visite-3d">Visite 3D</Link> : entrez dans le hall, poussez une porte (les années de la salle sont
          écrites au-dessus), parcourez les œuvres dans l&apos;ordre du temps, puis ressortez par la porte « Sortie », le
          bouton « Retour au hall » ou Échap. Au clavier : Tab, flèches ← →, Entrée. Le bouton « Jouer en première personne » en fait un jeu : la souris tourne la tête, ZQSD (ou WASD, ou les flèches) fait marcher, on traverse une porte en avançant dedans et un clic sur un tableau l&apos;ouvre. Sur téléphone ou sans JavaScript,
          le même parcours s&apos;affiche en liste.
        </li>
        <li>
          Sur chaque page, « Vous êtes ici » montre sur un petit plan l&apos;endroit du musée où l&apos;on se trouve. Sur
          ordinateur, changer de page fait traverser un couloir en 3D (un tour complet sur soi-même, environ une
          seconde) jusqu&apos;à la porte de la page suivante. Échap pour passer ; réglage « Couloir 3D » pour le couper.
        </li>
        <li>Expositions permanentes et éphémères : <Link href="/expositions">douze expositions</Link> qui tournent toutes les deux heures, heure de Paris.</li>
        <li>La <Link href="/frise">frise 2006–2046</Link> : les faits réels avant 2026, les souvenirs du futur après.</li>
        <li>
          Les souvenirs s&apos;effacent : les images pâlissent avec le temps et redeviennent nettes quand on les lit,
          les écoute ou les visite. Le texte ne s&apos;efface jamais.
        </li>
        <li>Inspirer : chacun peut laisser un souvenir du futur dans le <Link href="/souvenirs">livre d&apos;or</Link>.</li>
        <li>
          Accessibilité : réglages (taille, contraste, police lisible, interlignage, animations, « Mémoire stable »)
          dans le bouton Réglages, résumé facile à lire sur chaque souvenir, lecture à voix haute, site utilisable
          sans JavaScript. <Link href="/accessibilite">Déclaration d&apos;accessibilité</Link>.
        </li>
      </ul>

      <h2>Défi « Copilote Responsable »</h2>
      <p>
        <Link href="/copilote">Mnémo prépare votre visite</Link>, présenté dans le Hall. Chaque réponse indique son
        mode (IA, sans IA ou garde-fou), sa fiabilité, ses limites et le nombre d&apos;appels à l&apos;IA. Modèle,
        données envoyées, appels et limites : <Link href="/copilote/comment-ca-marche">Comment marche notre copilote ?</Link>
      </p>
      <p>Trois questions de test, aussi proposées en un clic sur la page du copilote :</p>
      <ol className="list-decimal pl-6">
        {EXAMPLE_QUERIES.map((q) => (
          <li key={q.id}>
            {q.id === 'piege' && <strong>Piège : </strong>}« {q.question} »<br />
            <span className="text-muted">Attendu : {q.expect}</span>
          </li>
        ))}
      </ol>

      <h2>Défi « IA qu&apos;à demander » (MCP)</h2>
      <p>
        Le musée est un serveur MCP à l&apos;adresse <code>{mcpUrl}</code>, avec six outils : chercher, lire un
        souvenir, préparer une visite, exposition en cours, lire et écrire dans le livre d&apos;or. Avec Claude Code :
      </p>
      <pre tabIndex={0} aria-label="Commande de connexion MCP" className="overflow-x-auto rounded-lg bg-panel p-3 text-sm">
        <code>{`claude mcp add --transport http musee ${mcpUrl}`}</code>
      </pre>
      <p>
        Essayez : « Prépare-moi 10 minutes sur l&apos;espace, puis laisse un souvenir dans le livre d&apos;or. »
        L&apos;écriture demande le jeton fourni par l&apos;équipe et se fait en deux étapes (aperçu puis confirmation).
      </p>

      <h2>Défi « Faire revenir une mascotte d&apos;antan »</h2>
      <p>
        Mnémo, le sablier dont le sable remonte le temps, attend en bas à droite. Il réagit quand vous entrez dans une
        salle, quand une image s&apos;efface, pendant les visites, sur la page introuvable et quand vous restez inactif.
      </p>
      <ul className="list-disc pl-6">
        <li>Un clic (ou Entrée) l&apos;ouvre ; Échap ferme sa bulle ; il ne prend jamais le focus.</li>
        <li>Aides concrètes : « Prépare ma visite », « Lancer la visite express », « Pourquoi les images s&apos;effacent ? ».</li>
        <li>Réglages de Mnémo : bavardage (discret, normal, bavard), son (coupé par défaut), réduire.</li>
        <li>Tous ces choix sont gardés sur votre appareil. Il est immobile si les animations sont réduites.</li>
      </ul>

      <h2>Défi « Conforme by design »</h2>
      <p>
        Aucun cookie, aucun traceur, aucune requête vers un tiers au chargement. Mesure d&apos;audience maison sans
        donnée personnelle, publique sur <Link href="/stats">Stats</Link>. Voir la{' '}
        <Link href="/confidentialite">politique de confidentialité</Link> et les{' '}
        <Link href="/mentions-legales">mentions légales</Link>.
      </p>

      <h2>Et pour finir</h2>
      <p>Quelque chose cloche dans ce musée. À vous de trouver quoi : le bouton 🔍 en haut de la page peut aider.</p>
    </div>
  )
}
