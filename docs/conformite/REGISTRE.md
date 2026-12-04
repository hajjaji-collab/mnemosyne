# Registre des activités de traitement (article 30 RGPD)

Responsable : [Nom de l'équipe], Nuit de l'Info 2026. Contact : [contact@exemple.fr]. Chaque ligne correspond à du code réel (colonne « Code »).

| Traitement | Finalité | Données | Personnes | Base légale | Destinataires / lieu | Durée | Code |
|---|---|---|---|---|---|---|---|
| Livre d'or | Publier les souvenirs du futur des visiteurs | Texte (3–280 car.), pseudonyme facultatif (≤ 40), date, origine web/MCP | Visiteurs qui déposent un souvenir | Consentement (acte de dépôt) | Public ; Upstash Redis (base en région UE) | Jusqu'à la fermeture, ≤ 12 mois (expiration automatique de chaque souvenir) | `lib/db/memories.ts`, `app/souvenirs/`, `app/api/memories/` |
| Copilote IA | Préparer la visite, répondre sur la collection | Question (≤ 500 car.), durée, salles choisies | Visiteurs qui posent une question | Exécution de la demande de l'utilisateur | Groq LLC (États-Unis : transfert hors UE, clauses contractuelles types) ; cache en mémoire vive du serveur ≤ 1 h | ≤ 1 h en mémoire, rien en base | `lib/ai/`, `app/api/copilot/`, `app/copilote/` |
| Mesure d'audience | Compter les pages vues | Chemin de page, jour, total | Tous les visiteurs (aucune donnée personnelle) | Intérêt légitime ; hors art. 82 (aucun accès au terminal) | Upstash Redis (UE) ; résultats publics sur `/stats` | 30 jours affichés ; agrégats effacés automatiquement après 12 mois | `lib/db/stats.ts`, `app/api/hit/`, `components/HitBeacon.tsx` |
| Limitation des abus | Empêcher les envois massifs | Empreinte (SHA-256 tronqué) de l'IP + horodatages | Visiteurs qui envoient une question ou un souvenir | Intérêt légitime (sécurité) | Mémoire vive du serveur uniquement | ≤ 1 min | `lib/ratelimit.ts` |
| Écriture via MCP | Permettre à un assistant IA autorisé de déposer un souvenir | Comme le livre d'or + jeton de confirmation signé (sans état) | Personnes utilisant un assistant connecté avec le jeton | Consentement (confirmation explicite en deux étapes) | Upstash Redis (UE) | Comme le livre d'or | `lib/mcp/`, `app/api/[transport]/` |
| Hébergement | Servir le site | Journaux techniques de connexion (IP, URL, date) | Tous les visiteurs | Intérêt légitime | Vercel Inc. (États-Unis) | Selon la politique de Vercel | Infrastructure |

Stockage local du navigateur (`mnemo:prefs`, `mnemo:integrity`, `mnemo:tours`, `mnemo:anomalies`, `mnemo:visits:*`, session `mnemo:greeted`) : jamais transmis au serveur, strictement nécessaire aux fonctions demandées par le visiteur (réglages, souvenirs qui s'effacent, reprise de visite, jeu). Exempté de consentement (art. 82, fonctionnalité expressément demandée).
