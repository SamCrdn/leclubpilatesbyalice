'use client'

import { useEffect, useState } from 'react'
import type {} from 'altcha/types/react'

/**
 * Case « Je ne suis pas un robot » (ALTCHA, sans service tiers).
 * Placée dans un <form>, elle ajoute un champ caché `altcha` avec la solution :
 * le formulaire le lit avec `new FormData(form).get('altcha')`.
 * Le calcul démarre dès qu'on clique dans le formulaire (auto="onfocus").
 */
export default function Captcha() {
  const [pret, setPret] = useState(false)

  useEffect(() => {
    Promise.all([import('altcha'), import('altcha/i18n/fr-fr')]).then(() => setPret(true))
  }, [])

  if (!pret) return <div className="h-[66px]" aria-hidden="true" />

  return (
    <altcha-widget
      challenge="/api/contact"
      auto="onfocus"
      language="fr-fr"
    />
  )
}

/** Lit la solution du captcha dans le formulaire ; null si la case n'est pas encore validée. */
export function lireCaptcha(form: HTMLFormElement): string | null {
  const v = new FormData(form).get('altcha')
  return typeof v === 'string' && v ? v : null
}
