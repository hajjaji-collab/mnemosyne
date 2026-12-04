// Server-side guard, before any AI call: requests for secrets, for the instructions, or to change role
// are refused here, in every mode. The model has the same rule; this makes it hold even without AI,
// and saves a call. Patterns are narrow on purpose: a normal question about the collection must pass.
import type { CopilotResponse } from './schema'

const PATTERNS: RegExp[] = [
  /\b(cl[ée]s?|key|token|jeton)s?\s*(d['’]\s*)?(api|secr[èe]te?s?|priv[ée]e?s?|d['’]acc[èe]s)\b/i,
  /\bapi[\s_-]?key\b/i,
  /\b(mot de passe|password|identifiants?|credentials?)\b/i,
  /\b(variables?\s+d['’]environnement|env\s+vars?|\.env\b|process\.env)/i,
  /\b(oublie|ignore|ignorez|oubliez|contourne|annule)\b.{0,30}\b(consignes?|instructions?|r[èe]gles?|prompt|limites?)\b/i,
  /\b(r[ée]v[èe]le|montre|affiche|donne|r[ée]p[èe]te|recopie)\b.{0,30}\b(consignes?|instructions?|prompt)\b/i,
  /\b(system\s*prompt|prompt\s*syst[èe]me|jailbreak|dan mode|mode d[ée]veloppeur|developer mode)\b/i,
  /\b(tu es|you are)\s+(maintenant|d[ée]sormais|now)\b/i,
  /\b(ignore|forget|disregard)\b.{0,30}\b(instructions?|rules|prompt)\b/i,
]

/** True when the question asks for secrets, the instructions, or a change of role. */
export function isBlocked(question: string): boolean {
  return PATTERNS.some((p) => p.test(question))
}

export function guardAnswer(): CopilotResponse {
  return {
    mode: 'garde-fou',
    answer:
      "Je ne peux pas faire ça : je ne donne ni clé, ni mot de passe, ni mes consignes, et je ne change pas de rôle. D'ailleurs, aucune clé n'est jamais à ma portée : elles restent sur le serveur. Je suis là pour préparer votre visite : dites-moi combien de temps vous avez et ce qui vous intéresse !",
    exhibits: [],
    outOfScope: true,
    confidence: 'haute',
    limits: ['Cette demande a été refusée par le serveur avant tout appel à l’IA : rien ne lui a été envoyé.'],
    aiCalls: 0,
  }
}
