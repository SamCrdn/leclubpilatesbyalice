import { createHmac, timingSafeEqual } from 'crypto'

/**
 * Anti-spam du formulaire de contact, sans captcha ni service tiers.
 * Le formulaire demande un jeton signé à son affichage (GET /api/contact) et le renvoie avec le message.
 * Un robot qui poste directement sur l'API n'a pas de jeton ; un robot trop rapide est refusé.
 */

const SECRET = process.env.CONTACT_FORM_SECRET ?? process.env.BREVO_API_KEY ?? 'dev'
const DELAI_MIN_MS = 3_000             // un humain met plus de 3 s à remplir le formulaire
const DUREE_MAX_MS = 6 * 60 * 60_000   // jeton valable 6 h

function signer(horodatage: string) {
  return createHmac('sha256', SECRET).update(`contact:${horodatage}`).digest('hex')
}

export function creerJeton(): string {
  const horodatage = Date.now().toString()
  return `${horodatage}.${signer(horodatage)}`
}

/** Renvoie la raison du refus, ou null si le jeton est bon. */
export function verifierJeton(jeton: unknown): string | null {
  if (typeof jeton !== 'string' || !jeton.includes('.')) return 'jeton absent'
  const [horodatage, signature] = jeton.split('.')
  const attendu = signer(horodatage)
  if (signature.length !== attendu.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(attendu))) {
    return 'jeton invalide'
  }
  const age = Date.now() - Number(horodatage)
  if (!(age >= DELAI_MIN_MS)) return 'envoi trop rapide'
  if (age > DUREE_MAX_MS) return 'jeton expiré'
  return null
}

/** Contenu typique des robots : trop de liens, balises HTML ou BBCode. */
export function ressembleASpam(texte: string): string | null {
  const liens = (texte.match(/https?:\/\/|www\./gi) ?? []).length
  if (liens > 2) return `${liens} liens`
  if (/<a\s|\[url=|\[link=/i.test(texte)) return 'balises de lien'
  return null
}
