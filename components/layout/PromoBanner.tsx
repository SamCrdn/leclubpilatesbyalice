'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { LIENS_PAIEMENT } from '@/lib/offres'
import { trackBanniere } from '@/lib/analytics'

// Depuis le 1er décembre 2026 : coaching privé de 30 min offert avec l'abonnement annuel
// (après les 7 jours d'essai, conditions dans les CGV). Pas de date de fin.
const STORAGE_KEY = 'promo-coaching-prive'

export default function PromoBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!sessionStorage.getItem(STORAGE_KEY)) setVisible(true)
  }, [])

  function dismiss() {
    sessionStorage.setItem(STORAGE_KEY, '1')
    setVisible(false)
  }

  if (!visible) return null

  const lien = (position: string, className: string, texte: string) => (
    <a
      href={LIENS_PAIEMENT.annuel}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackBanniere('coaching-prive', position)}
      className={className}
    >
      {texte}
    </a>
  )

  return (
    <div className="relative bg-cocoa text-cream py-2.5 px-10">

      {/* ── Mobile ── */}
      <div className="flex md:hidden items-center justify-center gap-3">
        <div className="flex flex-col items-center leading-tight text-center">
          <span className="text-xs font-medium tracking-wide">🎁 30 min de coaching privé offertes</span>
          <span className="text-2xs text-cream/70 tracking-wide">avec l’abonnement annuel, en visio avec Alice</span>
        </div>
        {lien(
          'mobile',
          'shrink-0 bg-cream text-cocoa text-2xs tracking-widest uppercase px-3 py-1.5 rounded-pill font-light hover:bg-cream/90 transition-colors',
          'J’en profite',
        )}
      </div>

      {/* ── Desktop ── */}
      <div className="hidden md:flex items-center justify-center gap-4">
        <p className="text-xs tracking-wide text-cream/90">
          <span className="font-medium uppercase tracking-widest mr-2 text-cream">🎁 Offert</span>
          <span className="font-semibold text-cream">30 min de coaching privé</span> en visio avec Alice avec l’abonnement annuel, après tes 7 jours d’essai gratuits.
        </p>
        {lien(
          'desktop',
          'shrink-0 bg-cream text-cocoa text-2xs tracking-widest uppercase px-4 py-1.5 rounded-pill font-light hover:bg-cream/90 transition-colors whitespace-nowrap',
          'J’en profite →',
        )}
      </div>

      {/* Fermer */}
      <button
        onClick={dismiss}
        aria-label="Fermer la bannière"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-cream/40 hover:text-cream transition-colors"
      >
        <X size={13} />
      </button>
    </div>
  )
}
