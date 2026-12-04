import Link from 'next/link'

export const metadata = { title: 'Accessibilité' }

export default function Page() {
  return (
    <div className="prose-museum">
      <h1 className="mb-4 text-4xl">Accessibilité</h1>
      <p>
        MNÉMOSYNE veut être ouvert à toutes et tous. Ce site vise la conformité au niveau <strong>AA</strong> des{' '}
        <abbr title="Web Content Accessibility Guidelines">WCAG</abbr> 2.2. Il a été construit en une nuit, pendant la
        Nuit de l&apos;Info 2026 : il n&apos;a pas fait l&apos;objet d&apos;un audit externe. Cette page dit
        honnêtement ce qui a été fait, testé, et ce qui reste imparfait.
      </p>

      <h2>État de conformité</h2>
      <p>
        Partiellement conforme (auto-évaluation). Aucun audit indépendant n&apos;a été réalisé.
      </p>

      <h2>Ce que nous avons fait</h2>
      <ul className="list-disc pl-6">
        <li>Un lien « Aller au contenu » en début de page, des repères (en-tête, navigation, contenu, pied de page).</li>
        <li>Un contour de focus visible et épais sur tout élément interactif.</li>
        <li>Chaque image a un texte alternatif. La compilation du site échoue si un texte manque.</li>
        <li>Les informations ne passent jamais par la couleur seule : chaque badge a une icône et un texte.</li>
        <li>Chaque souvenir a un résumé en français facile à lire et à comprendre (« En bref »).</li>
        <li>Un bouton « Écouter » lit les souvenirs à voix haute, avec la synthèse vocale de votre navigateur.</li>
        <li>Le site fonctionne sans JavaScript, à 200 % de zoom et sur un écran de 360 pixels de large.</li>
        <li>Le texte ne s&apos;efface jamais : seules les images « oublient ».</li>
        <li>
          La visite 3D est un ajout : tout ce qu&apos;elle montre existe aussi en HTML (listes de portes et d&apos;œuvres,
          titres, fiches), se parcourt au clavier (Tab, flèches, Entrée, Échap) et reste disponible en liste.
        </li>
        <li>
          Le couloir 3D entre les pages dure environ une seconde, se passe avec Échap ou un clic, ne se lance jamais si
          les animations sont réduites, et se coupe dans les Réglages (« Couloir 3D entre les pages »).
        </li>
      </ul>

      <h2 id="reglages">Réglages d&apos;affichage</h2>
      <p>Le bouton « Réglages », en haut de chaque page, permet de choisir :</p>
      <ul className="list-disc pl-6">
        <li>la taille du texte (3 niveaux) ;</li>
        <li>un contraste élevé ;</li>
        <li>la police Atkinson Hyperlegible, conçue pour la basse vision ;</li>
        <li>un interlignage augmenté ;</li>
        <li>la réduction des animations (par défaut, le site suit le réglage de votre appareil) ;</li>
        <li>la « Mémoire stable », qui empêche les images de s&apos;effacer.</li>
      </ul>
      <p>
        Ces choix restent sur votre appareil (stockage local du navigateur) et ne sont jamais envoyés. Ce panneau
        a besoin de JavaScript. Sans JavaScript, le zoom de votre navigateur (Ctrl et +) et le mode « contraste
        élevé » de votre système fonctionnent normalement.
      </p>

      <h2>Comment nous avons testé</h2>
      <ul className="list-disc pl-6">
        <li>
          Tests automatiques avec axe-core sur le hall, une salle, un souvenir, la frise et une visite guidée. Ils
          bloquent la mise en ligne en cas d&apos;erreur grave.
        </li>
        <li>Parcours complet au clavier seul : hall, salle, souvenir, réglages.</li>
        <li>Navigation avec JavaScript désactivé, et à 360 pixels de large.</li>
      </ul>

      <h2>Limites connues</h2>
      <ul className="list-disc pl-6">
        <li>La lecture à voix haute dépend des voix installées sur votre appareil ; elle peut être absente.</li>
        <li>
          La vue 3D elle-même demande un ordinateur (écran d&apos;au moins 1 024 pixels, souris ou pavé tactile, WebGL).
          Ailleurs, le même parcours est proposé en liste.
        </li>
        <li>Les tests avec lecteur d&apos;écran ont été courts et faits sur un seul couple navigateur et lecteur.</li>
        <li>
          Le jeu « Signaler une anomalie » demande JavaScript. Certaines anomalies sont du texte simple : au clavier
          seul, seules celles placées sur des liens peuvent être signalées. Le jeu est facultatif et ne cache aucun
          contenu.
        </li>
        <li>
          Le copilote Mnémo et le livre d&apos;or ont besoin du réseau ; s&apos;ils ne répondent pas, un message le
          dit.
        </li>
      </ul>

      <h2>Nous contacter</h2>
      <p>
        Un problème pour accéder à un contenu ? Écrivez à l&apos;équipe à l&apos;adresse indiquée dans les{' '}
        <Link href="/mentions-legales">mentions légales</Link>. Nous vous répondrons et vous fournirons le contenu sous
        une autre forme.
      </p>
      <p>
        Si vous n&apos;obtenez pas de réponse, vous pouvez saisir le{' '}
        <a href="https://formulaire.defenseurdesdroits.fr/" rel="noopener noreferrer">
          Défenseur des droits
        </a>
        .
      </p>
    </div>
  )
}
