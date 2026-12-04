# MNÉMOSYNE, le musée des souvenirs du futur
Équipe KHAOS · Nuit de l'Info 2026 · Sujet 1 « Musée » · https://mnemosyne-hajjejimohamed900-3846s-projects.vercel.app

> Quelqu'un revient de 2046 avec les souvenirs des grandes réussites de l'humanité entre 2006 et 2046. Mais ses souvenirs du futur s'effacent. MNÉMOSYNE est le musée en ligne qui les garde vivants : chaque visite, chaque lecture, chaque écoute ravive une image.

## L'idée
MNÉMOSYNE est un musée web de 36 souvenirs répartis dans 6 salles. Environ la moitié sont des **faits réels** (2006 à 2026, avec leurs sources) et l'autre moitié des **souvenirs du futur** (2026 à 2046), présentés comme des souvenirs et jamais comme des faits.

La mécanique centrale : **les images s'effacent avec le temps** (grisé, flou, grain) et reviennent nettes quand un visiteur lit la fiche jusqu'au bout, l'écoute ou la parcourt pendant une visite guidée. Le texte, lui, ne s'efface jamais. Un réglage « Mémoire stable » garde toutes les images nettes.

## Ce que le sujet demandait, et où le trouver
| Demande du sujet | Dans MNÉMOSYNE |
|---|---|
| Salles thématiques | 6 salles : Vivant & Santé, Climat & Énergie, Espace, Numérique & IA, Société, Cabinet des curiosités (`/salles/...`) |
| Visites guidées | 3 parcours : « Express 5 min », « Les hasards heureux » (10 min), « Les héros anonymes » (15 min), étape par étape, avec reprise (`/visites`) |
| Collections insolites | Le Cabinet des curiosités, et la frise du temps de 2006 à 2046 avec la ligne « Aujourd'hui » en 2026 (`/frise`) |
| Expositions permanentes et éphémères | 12 expositions éphémères qui couvrent les 24 heures de la journée (heure de Paris), avec compte à rebours dans le hall (`/expositions`) |
| Ouvert à toutes et tous | Accessibilité visée WCAG 2.2 AA, réglages d'affichage, fonctionnement sans JavaScript (`/accessibilite`) |
| Inspirer à construire le futur | Le livre d'or : chaque visiteur dépose son propre « souvenir du futur » (`/souvenirs`) |

## Le parcours du visiteur
- **Le hall** : une courte introduction, le plan du musée (un plan SVG cliquable, ou un hall en 3D sur les appareils qui le permettent), l'exposition éphémère du moment et l'entrée vers le copilote.
- **Les salles et les fiches** : chaque œuvre a une image, l'année, les personnes concernées, un résumé « En bref » en français facile (FALC), le récit complet, « Ce que ça a changé », les sources et les crédits. Un bouton « Écouter » lit la fiche à voix haute.
- **La visite 3D** (`/visite-3d`) : on entre dans un grand hall, on pousse une porte et on parcourt chaque salle en 3D, œuvres accrochées dans l'ordre du temps, avec la citation de la salle gravée sur les murs. Mode « première personne » comme dans un jeu, plein écran, et une version en liste toujours disponible en dessous.
- **Mnémo, la mascotte** : un petit sablier original dont le sable remonte. Il réagit à la visite (entrée dans une salle, souvenir qui s'efface, visite terminée...) et propose une aide concrète : préparer une visite, lancer la visite express, expliquer l'effacement. On peut le réduire, le rendre muet ou choisir son niveau de bavardage.
- **Le copilote Mnémo** (`/copilote`) : il prépare une visite selon le temps disponible et les centres d'intérêt, et répond aux questions sur la collection. Il est présenté en détail dans un document séparé.

## Accessibilité
- HTML sémantique, lien d'évitement, focus toujours visible, navigation complète au clavier.
- Toutes les pages fonctionnent **sans JavaScript** ; la 3D, la mascotte et les animations ne sont que des ajouts.
- Panneau « Réglages » : taille du texte (3 niveaux), contraste élevé, police Atkinson Hyperlegible, interligne augmenté, réduction des animations (suit le système par défaut), « Mémoire stable ».
- Chaque image a un texte alternatif (la compilation échoue sinon) ; aucune information n'est portée par la couleur seule ; affichage correct à 200 % et sur un écran de 360 px.
- Tests automatiques axe (Playwright) sur les pages principales, sans violation grave ou critique.

## Les défis relevés
| Défi | Ce que nous avons fait |
|---|---|
| Copilote Responsable | Copilote centré sur un seul besoin, honnête sur ses limites, avec un mode sans IA (`/copilote/comment-ca-marche`) |
| IA qu'à demander | Serveur MCP sur `/api/mcp` : rechercher des œuvres, préparer une visite, connaître l'exposition du moment, lire et laisser un souvenir (écriture protégée par jeton et confirmation en deux étapes) |
| Faire revenir une mascotte d'antan | Mnémo, mascotte originale, utile et entièrement contrôlable |
| Bug dans la matrice | Des anomalies volontaires cachées dans le musée, à débusquer avec la loupe « Signaler une anomalie » (la liste est dans le dépôt, pas sur le site) |
| Conforme by design | Aucun traceur, aucune requête vers un tiers au chargement, mesure d'audience interne sans cookie, pages légales et registre des traitements |

## Respect de la vie privée
- **Aucun cookie, aucun traceur, aucune police ni image externe.** Pas de bannière de consentement, parce qu'il n'y a rien à consentir.
- La fréquentation (`/stats`) compte seulement des pages vues par jour, sans cookie, sans adresse IP, sans identifiant.
- Le livre d'or ne garde que le texte et un pseudonyme facultatif, effacés automatiquement après 12 mois.
- Les réglages restent dans le navigateur du visiteur.
- Les liens de partage (Mastodon, Bluesky, LinkedIn) sont de simples liens : rien n'est chargé avant le clic.

## Sous le capot
| Élément | Choix |
|---|---|
| Application | Next.js (App Router) et TypeScript strict, pages rendues côté serveur |
| Style | Tailwind CSS v4 et variables de design |
| Contenu | Fichiers Markdown et YAML validés à la compilation (Zod) |
| Recherche | Fuse.js |
| 3D | three.js et React Three Fiber, formes simples uniquement, chargée seulement après la page |
| Base de données | Upstash Redis (région UE), appelée seulement depuis le serveur |
| IA du copilote | Groq, offre gratuite, via son API compatible OpenAI |
| Tests | Vitest (logique métier) et Playwright avec axe (parcours et accessibilité) |
| Hébergement | Vercel : chaque fusion sur `main` est mise en ligne |

Toute la logique métier est dans `lib/` : une même fonction sert plusieurs surfaces. Par exemple, la préparation de visite alimente à la fois les suggestions, le copilote sans IA et l'outil MCP `plan_visit`.

## Pour le jury
- Site : https://mnemosyne-hajjejimohamed900-3846s-projects.vercel.app
- La page `/jury` indique où se trouve chaque défi, les questions de test du copilote et comment se connecter en MCP.
- Fréquentation publique : `/stats` · Confidentialité : `/confidentialite` · Accessibilité : `/accessibilite`
