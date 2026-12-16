import { NextRequest, NextResponse } from 'next/server'
import { creerJeton, verifierJeton, ressembleASpam } from '@/lib/antispam'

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

/** Jeton anti-spam demandé par le formulaire à son affichage. */
export async function GET() {
  return NextResponse.json({ token: creerJeton() }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(req: NextRequest) {
  if (!BREVO_API_KEY) {
    return NextResponse.json({ error: 'Service indisponible' }, { status: 503 })
  }

  const data = await req.json().catch(() => null)
  if (!data || typeof data !== 'object') {
    return NextResponse.json({ error: 'Requête invalide' }, { status: 400 })
  }
  const { name, email, subject, message, website, token } = data as Record<string, unknown>

  if (typeof name !== 'string' || typeof email !== 'string' || typeof subject !== 'string' || typeof message !== 'string'
    || !name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
    return NextResponse.json({ error: 'Champs manquants' }, { status: 400 })
  }

  // Anti-spam : on répond « ok » au robot (pour qu'il ne s'adapte pas) sans envoyer de mail
  const refus =
    (typeof website === 'string' && website.trim() ? 'champ piège rempli' : null) ??
    verifierJeton(token) ??
    (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ? 'email invalide' : null) ??
    (!(subject in subjectLabels) ? 'sujet inconnu' : null) ??
    (name.length > 100 || message.length > 5000 ? 'trop long' : null) ??
    ressembleASpam(`${name} ${message}`)
  if (refus) {
    console.log(`[contact] message bloqué : ${refus}`)
    return NextResponse.json({ ok: true })
  }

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
      subject: `[${subject === 'retraite' ? 'Retraite' : 'Contact'}] ${subjectLabels[subject] ?? subject}`,
      textContent: `Nom : ${name}\nEmail : ${email}\nSujet : ${subjectLabels[subject] ?? subject}\n\n${message}`,
      htmlContent: `
        <p><strong>Nom :</strong> ${escapeHtml(name)}</p>
        <p><strong>Email :</strong> ${escapeHtml(email)}</p>
        <p><strong>Sujet :</strong> ${escapeHtml(subjectLabels[subject] ?? subject)}</p>
        <hr />
        <p>${escapeHtml(message).replace(/\n/g, '<br />')}</p>
      `,
    }),
  })

  if (!res.ok) {
    return NextResponse.json({ error: 'Erreur envoi' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
