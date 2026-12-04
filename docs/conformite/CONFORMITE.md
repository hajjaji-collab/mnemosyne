# MNÉMOSYNE : conforme by design

Nuit de l'Info 2026, défi « Conforme by design » (RGPD, ePrivacy/traceurs, LCEN).

- **Site** : https://mnemosyne-hajjejimohamed900-3846s-projects.vercel.app
- **Statistiques publiques** : https://mnemosyne-hajjejimohamed900-3846s-projects.vercel.app/stats (aucun compte, lecture seule)
- **Pages légales** : `/mentions-legales`, `/confidentialite`
- **Code** : chaque affirmation ci-dessous renvoie au fichier qui la met en œuvre.

## 1. Principe : collecter le moins possible

Le musée ne demande aucun compte, aucune adresse e-mail, aucun nom. Il ne traite que ce que le visiteur choisit d'écrire (un souvenir, une question) et des totaux anonymes de pages vues.

Au chargement d'une page, **aucune requête ne part vers un tiers** : polices auto-hébergées (`next/font`), images locales, pas de script d'analyse ni de réseau social. Un test automatique le vérifie sur `/`, une fiche, `/souvenirs` et `/copilote` : zéro requête tierce et zéro cookie (`tests/e2e/privacy.spec.ts`). Le navigateur ne parle jamais à la base de données ni au fournisseur d'IA : seules les routes serveur le font, avec des clés gardées dans des variables d'environnement serveur (`lib/db/redis.ts`, `lib/ai/copilot.ts`).

## 2. Mesure d'audience sans consentement : pourquoi c'est légal

Le compteur (`components/HitBeacon.tsx` → `app/api/hit/route.ts` → `lib/db/stats.ts`) envoie à **notre propre serveur** le seul chemin de la page. Le serveur ignore les chemins qui ne sont pas des pages du site et ajoute 1 à la ligne `(page, jour)`.

- Rien n'est **lu ni écrit sur le terminal** pour ce compteur : pas de cookie, pas de stockage local, pas d'identifiant, pas d'empreinte. L'article 82 de la loi Informatique et Libertés (transposition de la directive ePrivacy), qui impose le consentement pour les traceurs, ne s'applique donc pas.
- La base ne contient **ni IP ni agent utilisateur** : seulement un compteur par page et par jour (`lib/db/stats.ts`), effacé au bout de 12 mois. Ce sont des agrégats anonymes, publiés sur `/stats`.
- Il n'y a donc **pas de bandeau de consentement**, et c'est voulu : un bandeau sans objet serait du bruit.

Le stockage local utilisé par le site (réglages d'accessibilité, netteté des images, progression des visites, jeu des anomalies) sert uniquement des fonctions expressément demandées par le visiteur. Il n'est jamais envoyé au serveur. Il relève de l'exemption « strictement nécessaire » de l'article 82.

## 3. Traitements de données personnelles

Le registre complet est dans `docs/conformite/REGISTRE.md`. Résumé :

| Traitement | Données | Base légale | Durée |
|---|---|---|---|
| Livre d'or | texte, pseudonyme facultatif, date | consentement (dépôt) | ≤ 12 mois après l'événement |
| Copilote IA | question, durée, salles | demande de l'utilisateur | ≤ 1 h en mémoire vive, rien en base |
| Limitation des abus | empreinte de l'IP | intérêt légitime | ≤ 1 min en mémoire vive |
| Audience | page, jour, total (anonyme) | hors champ des données personnelles | agrégats |

**Livre d'or** (`lib/db/memories.ts`) : validation stricte (3–280 caractères, pseudonyme ≤ 40, champs inconnus refusés), filtre de mots FR/EN et refus des liens. Le texte est affiché comme du texte, jamais comme du HTML. Les souvenirs sont publics, ce que le formulaire annonce. Suppression sur simple demande ; colonne `hidden` pour la modération.

**Copilote** (`lib/ai/`) : n'est envoyé au fournisseur que la question, la durée et les salles, **sans IP ni identifiant**. Fournisseur en service : **Groq** (Groq LLC, États-Unis), offre gratuite sans carte bancaire. C'est un **transfert hors UE** (serveurs Google Cloud aux États-Unis, clauses contractuelles types) : `/confidentialite` le dit, et `/copilote/comment-ca-marche` affiche le fournisseur et le modèle en service. Groq indique ne pas conserver les requêtes par défaut, sauf journalisation jusqu'à 30 jours en cas de panne ou d'abus présumé ; l'équipe peut activer la « Zero Data Retention » dans les réglages Data Controls de Groq. Mistral AI (UE) reste possible en changeant trois variables. Sans fournisseur ou en cas de panne, le « mode sans IA » répond sans rien envoyer à l'extérieur. Une demande de clé, de mot de passe ou de consignes est refusée par le serveur avant tout appel (`lib/ai/guard.ts`) : rien n'est alors envoyé.

**Limitation des abus** (`lib/ratelimit.ts`) : l'IP n'est utilisée que hachée (SHA-256 tronqué), en mémoire vive, et oubliée après une minute sans requête. Jamais écrite sur disque.

**Écriture par un assistant IA (MCP)** (`lib/mcp/`) : réservée aux détenteurs du jeton, en deux étapes (aperçu puis confirmation signée HMAC, valable 5 minutes, sans état côté serveur). Les souvenirs lus par un assistant sont marqués « contenu non fiable » pour limiter l'injection de consignes.

## 4. Sous-traitants et hébergement

| Acteur | Rôle | Lieu |
|---|---|---|
| Vercel Inc. | Hébergement du site, journaux techniques | États-Unis (Data Privacy Framework) |
| Upstash, Inc. | Base de données Redis (livre d'or, compteur) | Base créée en région UE |
| Groq LLC | Réponses du copilote (modèle `llama-3.1-8b-instant`) | États-Unis (transfert hors UE, clauses contractuelles types) |

## 5. LCEN et droits des personnes

- `/mentions-legales` : éditeur, directeur·rice de la publication, contact, hébergeur du site et de la base (LCEN, article 6).
- `/confidentialite` : une section par traitement réel, droits (accès, rectification, effacement, opposition, limitation), délai de réponse d'un mois, contact de la CNIL.
- Partage vers Mastodon, Bluesky et LinkedIn (`components/ShareLinks.tsx`) : de simples liens, aucun script tiers, rien n'est envoyé avant le clic.

## 6. Vérifications faites

- Panneau réseau sur `/` avant tout clic : uniquement des requêtes vers le domaine du site (test e2e automatique).
- Chaque phrase de ce document et de `/confidentialite` a été relue face au code cité. Points à confirmer par l'équipe avant le rendu : identité de l'éditeur, e-mail de contact, région UE de la base Upstash et adresse postale d'Upstash, conditions de l'offre gratuite du fournisseur d'IA retenu.
