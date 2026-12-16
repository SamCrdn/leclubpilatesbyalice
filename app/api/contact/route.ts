import { NextRequest, NextResponse } from 'next/server'
import { nouveauDefi, verifierCaptcha } from '@/lib/captcha'

export const dynamic = 'force-dynamic'

const BREVO_API_KEY = process.env.BREVO_API_KEY
const TO_EMAIL      = process.env.CONTACT_TO_EMAIL ?? 'contact@leclubpilates.com'
const TO_NAME       = 'Le Club Pilates'

function escapeHtml(str: string) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const subjectLabels: Record<string, string> = {
  abonnement: 'Question sur un abonnement',
  technique:  'Problème technique',
  programme:  'Aide pour choisir un programme',
  autre:      'Autre',
  retraite:   'Réservation Retraite Ibiza 2027',
}

/** Défi du captcha ALTCHA, demandé par le widget du formulaire. */
export async function GET(req: NextRequest) {
  return nouveauDefi(req)
}

/** Tout refus est renvoyé en erreur : le formulaire l'affiche, rien n'est perdu en silence. */
function refuser(raison: string, status = 400) {
  console.log(`[contact] message refusé : ${raison}`)
  return NextResponse.json({ error: raison }, { status })
}

export async function POST(req: NextRequest) {
  if (!BREVO_API_KEY) {
    return NextResponse.json({ error: 'Service indisponible' }, { status: 503 })
  }

  const data = await req.json().catch(() => null)
  if (!data || typeof data !== 'object') return refuser('requête invalide')
  const { name, email, subject, message, altcha } = data as Record<string, unknown>

  if (typeof name !== 'string' || typeof email !== 'string' || typeof subject !== 'string' || typeof message !== 'string'
    || !name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
    return refuser('champs manquants')
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return refuser('email invalide')
  if (!(subject in subjectLabels)) return refuser(`sujet inconnu : ${subject}`)
  if (name.length > 100 || message.length > 5000) return refuser('trop long')

  const erreurCaptcha = await verifierCaptcha(altcha)
  if (erreurCaptcha) return refuser(erreurCaptcha, 403)

  const label = subjectLabels[subject]
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': BREVO_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      sender:  { name: TO_NAME, email: TO_EMAIL },
      to:      [{ email: TO_EMAIL, name: TO_NAME }],
      replyTo: { email, name },
      subject: `[${subject === 'retraite' ? 'Retraite' : 'Contact'}] ${label}`,
      textContent: `Nom : ${name}\nEmail : ${email}\nSujet : ${label}\n\n${message}`,
      htmlContent: `
        <p><strong>Nom :</strong> ${escapeHtml(name)}</p>
        <p><strong>Email :</strong> ${escapeHtml(email)}</p>
        <p><strong>Sujet :</strong> ${escapeHtml(label)}</p>
        <hr />
        <p>${escapeHtml(message).replace(/\n/g, '<br />')}</p>
      `,
    }),
  })

  if (!res.ok) {
    console.log(`[contact] erreur Brevo ${res.status}`)
    return NextResponse.json({ error: 'Erreur envoi' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
