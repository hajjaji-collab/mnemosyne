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
  database: {
    name: 'Supabase Inc.',
    address: '970 Toa Payoh North #07-04, Singapour 318992',
    site: 'https://supabase.com',
    region: 'Union européenne (région choisie à la création du projet)',
  },
  ai: {
    recommended: 'Mistral AI, 15 rue des Halles, 75001 Paris, France (données traitées dans l’Union européenne)',
  },
  guestbookRetention: 'jusqu’à la fermeture du musée, et au plus 12 mois après la Nuit de l’Info 2026',
} as const
