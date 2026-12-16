import { create, CappedMap, deriveHmacKeySecret, randomInt } from 'altcha-lib/frameworks/nextjs'
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2'

/**
 * Captcha ALTCHA des formulaires (/contact, /retraite), sans compte ni service tiers.
 * Le navigateur résout un petit calcul (~1 s, lancé dès qu'on clique dans le formulaire) ;
 * le serveur vérifie la solution. Un refus est toujours affiché à la personne, jamais silencieux.
 */

const SECRET = process.env.CONTACT_FORM_SECRET ?? process.env.BREVO_API_KEY ?? 'dev'
const DUREE_MS = 2 * 60 * 60_000                       // défi valable 2 h
const dejaUtilises = new CappedMap({ maxSize: 10_000 }) // une solution ne sert qu'une fois

let altcha: Promise<{ api: ReturnType<typeof create>; keySecret: string }> | null = null

function getAltcha() {
  altcha ??= deriveHmacKeySecret(SECRET).then(keySecret => ({
    keySecret,
    api: create({
      deriveKey,
      hmacSignatureSecret: SECRET,
      hmacKeySignatureSecret: keySecret,
      createChallengeParameters: () => ({
        algorithm: 'PBKDF2/SHA-256',
        cost: 300,
        counter: randomInt(3_000, 1_000),
        expiresAt: new Date(Date.now() + DUREE_MS),
      }),
    }),
  }))
  return altcha
}

/** Réponse à GET : un nouveau défi pour le widget. */
export async function nouveauDefi(req: Request) {
  return (await getAltcha()).api.challengeHandler(req)
}

/** Vérifie la solution envoyée par le widget (signature, expiration, réutilisation). Renvoie l'erreur ou null. */
export async function verifierCaptcha(payload: unknown): Promise<string | null> {
  if (typeof payload !== 'string' || !payload) return 'captcha absent'
  try {
    const { api, keySecret } = await getAltcha()
    const { error } = await api.verify(payload, deriveKey, SECRET, keySecret, dejaUtilises)
    return error
  } catch (e) {
    return `captcha invalide (${e instanceof Error ? e.message : e})`
  }
}
