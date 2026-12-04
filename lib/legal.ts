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
  ai: {
    recommended: 'Mistral AI, 15 rue des Halles, 75001 Paris, France (données traitées dans l’Union européenne)',
  },
  guestbookRetention: 'jusqu’à la fermeture du musée, et au plus 12 mois : chaque souvenir s’efface automatiquement de la base 12 mois après son dépôt',
} as const
