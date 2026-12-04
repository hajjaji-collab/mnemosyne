// Legal identity of the site, used by /mentions-legales, /confidentialite and docs/conformite.
// TEAM: fill in the placeholders before submitting, and check the hosts' addresses on their sites.
export const legal = {
  publisher: '[Nom de l’équipe], équipe participant à la Nuit de l’Info 2026',
  publisherStatus: 'Groupe d’étudiantes et d’étudiants, projet non commercial',
  director: '[Prénom Nom], membre de l’équipe',
  contactEmail: '[contact@exemple.fr]',
  host: {
    name: 'Vercel Inc.',
    address: '440 N Barranca Ave #4133, Covina, CA 91723, États-Unis',
    site: 'https://vercel.com',
  },
  // Upstash's own site names the company and its state only ("Upstash, Inc. Based in California"):
  // TEAM: add the postal address once confirmed (support@upstash.com), and pick an EU region when creating the database.
  database: {
    name: 'Upstash, Inc.',
    address: 'Californie, États-Unis',
    site: 'https://upstash.com',
    region: 'Union européenne (région choisie à la création de la base, par exemple Francfort)',
  },
  // The AI provider in service (set on Vercel: AI_BASE_URL, AI_MODEL, AI_API_KEY). Facts from Groq's own
  // pages (console.groq.com/docs/your-data, groq.com/privacy-policy), read on 4 December 2026.
  ai: {
    provider: 'Groq LLC, P.O. Box 1778, Mountain View, CA 94042, États-Unis',
    location: 'aux États-Unis (serveurs Google Cloud situés aux États-Unis) : c’est un transfert hors de l’Union européenne, encadré par les clauses contractuelles types',
    retention:
      'Groq indique ne pas conserver par défaut les requêtes envoyées à ses modèles ; elles peuvent être journalisées jusqu’à 30 jours, seulement pour corriger une panne ou enquêter sur un abus présumé',
  },
  guestbookRetention: 'jusqu’à la fermeture du musée, et au plus 12 mois : chaque souvenir s’efface automatiquement de la base 12 mois après son dépôt',
} as const
