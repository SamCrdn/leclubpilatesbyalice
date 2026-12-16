# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## À lire au démarrage de chaque session

**Lire ces fichiers dans l'ordre pour comprendre l'état du projet :**

1. `CLAUDE.md` ← ce fichier (architecture, stack, env vars)
2. `TODO.md` — tâches en cours et backlog (code uniquement, hors SEO)
3. `SEO_AUDIT_COMPLET.md` — TODO SEO en tête du fichier + stratégie complète

**Référence complémentaire :**
- `GUIDE-ALICE.md` — guide non-technique pour Alice (Infomaniak, Sanity, Vercel, Anthropic)
- `SEO_AUDIT_CHANGELOG.md` — historique des corrections SEO déjà faites

## Règle de mise à jour

**À chaque tâche terminée :** cocher la case correspondante dans `TODO.md` ou `SEO_AUDIT_COMPLET.md` (section TODO SEO) immédiatement, sans attendre que l'utilisateur le demande.

**À chaque nouvelle page ou fonctionnalité ajoutée :** mettre à jour la section "Pages" et "What's done" de ce fichier.

---

## Commands

```bash
npm run dev      # Dev server at http://localhost:3000
npm run build    # Production build
npm run lint     # ESLint (Next.js config)
npm start        # Run production server (after build)
```

No test suite is configured yet.

## Lancement du serveur de développement

Avant de lancer `npm run dev`, toujours tuer le processus existant sur le port 3000 pour éviter les conflits :

```powershell
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue).OwningProcess -Force -ErrorAction SilentlyContinue
npm run dev
```

> **Note SSL locale** : le script `dev` inclut `cross-env NODE_OPTIONS=--use-system-ca` (via `package.json`) pour contourner l'erreur `UNABLE_TO_VERIFY_LEAF_SIGNATURE` due au proxy/antivirus Windows qui intercepte le HTTPS. Sans cette option, les appels Sanity échouent silencieusement en local et les sections blog restent vides.
> Pour `npm install`, si le même problème survient : `$env:NODE_OPTIONS='--use-system-ca'; npm install ...`

Après chaque modification de composant ou de page, ouvrir automatiquement http://localhost:3000 pour vérifier le rendu.

---

## Architecture

**Next.js 15 / React 19 App Router** marketing site for an online Pilates studio. Most pages are statically generated (SSG). API routes handle contact form, newsletter, and AI article generation.

### Key patterns

- `app/` — pages using Next.js App Router. Each page composes section components.
- `app/api/` — API routes: `contact` (Brevo SMTP), `newsletter` (Brevo contacts), `generate-article` (Anthropic → Sanity).
- `components/sections/` — full-page sections (Hero, Benefits, Classes, etc.) used by pages.
- `components/ui/` — small reusable components (CTAButton, NewsletterForm, ScrollReveal, CookieBanner).
- `components/layout/` — Header and Footer, included in `app/layout.tsx`.
- `lib/sanity.ts` + `lib/sanity.queries.ts` — Sanity client and GROQ queries.
- `lib/blog/` — AI article generation pipeline (topics picker, Markdown→PortableText converter, Claude pipeline).
- `sanity-studio/` — standalone Sanity Studio (deployed separately at leclubpilates.sanity.studio).

### Pages

- `/` — Homepage
- `/about` — About (Alice)
- `/profs` — Team
- `/cours-de-pilates/` — Hub (redirected from `/classes`), vise « séance de Pilates en ligne » (l'accueil garde « cours de Pilates en ligne ») : 7 cours, guide de choix, prix, FAQ
- `/cours-de-pilates/debutant` `/dos` `/prenatal` `/wall` `/full-body` `/reformer` — Specialty landing pages
- `/retraite` — Retraite Ibiza, du 2 au 6 juin 2027 (contenu dans le code, pas de fiche Sanity ; sans limite de participants affichée)
- `/livre` — Livre "Mon cahier Pilates au mur" (éditions Solar, avril 2025) — galerie, FAQ, maillage vers /cours-de-pilates/wall
- `/essai` — Page lien en bio Instagram (noindex, sans Header/Footer via `HideOnEssai`), CTA direct vers le paiement Uscreen + événement GA `commencer_essai`
- `/merci-depart` — Page après résiliation (noindex, hors sitemap, sans Header/Footer), lit `?raison=` (temps, prix, pause, contenu, autre) et envoie l'événement GA `raison_depart`
- `/blog/` — Blog listing (Sanity ISR)
- `/blog/[slug]` — Blog article (Sanity ISR)
- `/contact` — Contact form
- `/legal/mentions-legales` `/cgv` `/confidentialite` — Legal pages (noindex)

### Styling

Tailwind CSS with a custom brand palette defined in `tailwind.config.js`: `cream`, `sand`, `cocoa`, `mink`, `chalk`. Custom fonts: **Cormorant Garamond** (display/headings), **DM Sans** (body), **DM Mono**. Component-layer classes (`.btn-primary`, `.input-base`, etc.) are defined in `app/globals.css`.

### Animations

Scroll-reveal animations use `[data-animate]` attributes on elements — the `ScrollReveal` component in `app/layout.tsx` attaches an `IntersectionObserver` that adds `data-visible` when elements enter the viewport. Framer Motion is installed but used minimally.

### Forms

- Formulaires de contact (`app/contact/ContactForm.tsx`) et de la retraite (`app/retraite/ReservationForm.tsx`) → `POST /api/contact` → **Brevo** SMTP. Captcha **ALTCHA** sans compte ni service tiers (`components/ui/Captcha.tsx`, `lib/captcha.ts`) : case « Je ne suis pas un robot » cochée toute seule dès qu’on clique dans le formulaire (petit calcul ~1 s), défi via `GET /api/contact`. Tout refus (captcha, sujet inconnu, email…) renvoie une erreur affichée à la personne : jamais de blocage silencieux. Motif dans les logs Vercel (`[contact] message refusé`). Nouveau sujet = l’jouter à `subjectLabels` dans la route
- Newsletter form (`components/ui/NewsletterForm.tsx`) → `POST /api/newsletter` → **Brevo** contacts list

### Blog (Sanity CMS)

- Sanity project ID: `71c7c0vz` (account: alice.pilates.paris@gmail.com)
- Studio deployed at: https://leclubpilates.sanity.studio (Alice reviews and publishes drafts here)
- AI pipeline: Claude (opus-4-6 planner + sonnet-4-6 writer) generates drafts 3×/week via **GitHub Actions** (`.github/workflows/generate-article.yml`, lun/mer/ven 7h Paris) → script `scripts/generate-article.ts` → `lib/blog/generate.ts` → Sanity draft. (cron-job.org → `/api/generate-article` désactivé le 15/11/2026.)
- `lib/blog/topics.ts` — 90 sujets traités **dans l'ordre de la liste** (calendrier éditorial, dernier sujet prévu le 13/02/2027). `pickTopic()` lève une erreur quand il n'y a plus de sujet libre (jamais de réutilisation : cause des doublons de sept.–nov. 2026). Ajouter des sujets avant épuisement.
- `lib/blog/coursPourArticle.ts` — associe un article à sa page cours (titre + `topicSubject`). Utilisé par l'encadré `ArticleCoursCTA` (milieu d'article, position GA `blog-milieu`) et le bloc `ArticlesLies` (« À lire » sur les pages cours).
- `lib/blog/liensApp.ts` — remplace les liens vers `app.leclubpilates.com/programs|categories` par les pages cours (les articles ne doivent jamais lier ces pages de l'app).
- Blog pages use ISR; Sanity webhook triggers Vercel revalidation on publish/update/delete
- Les articles affichent les listes à puces et numérotées (`list`/`listItem` dans `app/blog/[slug]/page.tsx`).
- Travail SEO par mots-clés : `SEO_MOTS_CLES_2026-11.md` (étude Ahrefs, 116 pages, état des vagues). Outils de brouillons Sanity hors repo : `..leclubpilates-sauvegardesagues` (`brouillon.ts`, `ajout.ts`, à lancer depuis le repo avec `NODE_OPTIONS=--use-system-ca npx tsx`). Ne jamais écrire dans un article publié : toujours un brouillon `drafts.<id>`.

### SEO

- Metadata set via Next.js `metadata` export in each page.
- JSON-LD structured data: WebSite, Organization, HealthClub, FAQPage, BreadcrumbList, BlogPosting, Person, ItemList across multiple pages.
- `app/sitemap.ts` — static routes + Sanity blog articles dynamically.
- `app/robots.ts` — allows AI crawlers (GPTBot, Anthropic-AI, PerplexityBot, CCBot).
- `NEXT_PUBLIC_SITE_URL` must be set for sitemap URLs to resolve correctly.

---

## Deployment & Hosting

| Service | Rôle |
|---|---|
| **Vercel** | Déploiement auto du site Next.js sur `git push main` |
| **Infomaniak** | Registraire du domaine leclubpilates.com |
| **app.leclubpilates.com** | Plateforme Uscreen (streaming membres, hors ce repo) |
| **leclubpilates.sanity.studio** | Sanity Studio standalone (déployé depuis `sanity-studio/`) |

---

## Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical URL (used in sitemap, OG tags) |
| `BREVO_API_KEY` | Brevo API key (contact form + newsletter) |
| `CONTACT_TO_EMAIL` | Email address receiving contact messages |
| `BREVO_NEWSLETTER_LIST_ID` | Optional — Brevo list ID for newsletter subscribers |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project ID (`71c7c0vz`) |
| `NEXT_PUBLIC_SANITY_DATASET` | Sanity dataset (default: `production`) |
| `SANITY_API_TOKEN` | Sanity Editor token (write access for article generation) |
| `ANTHROPIC_API_KEY` | Anthropic API key (AI article generation) |
| `CONTACT_FORM_SECRET` | Optionnel : clé de signature du jeton anti-spam du contact (par défaut `BREVO_API_KEY`) |
| `CRON_SECRET` | Secret protecting `POST /api/generate-article` |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Google Analytics 4 Measurement ID (`G-1EPTX63F02`) |
| `NEXT_PUBLIC_BEHOLD_FEED_ID` | Behold Instagram feed ID |

---

## What's done

- Déploiement Vercel + domaine Infomaniak
- Bandeau Black Friday 2026 (`components/layout/PromoBanner.tsx`, dans le Header, donc absent de /essai) : s'affiche seul du 24/11 00 h au 01/12 00 h (Paris), code BLACKFRIDAY26, lien direct vers le paiement annuel, événement GA `clic_banniere` (séparé de `commencer_essai`). Aperçu : `?apercu-bf` (20/11/2026)
- Blog Sanity complet (studio, pipeline IA GitHub Actions, webhook Vercel)
- Blog : encadré « Pour aller plus loin » au milieu des articles (page cours du thème + essai `blog-milieu`), bloc « À lire sur le blog » sur les 7 pages cours, doublons fusionnés en 301 (15/11/2026)
- GA4 chargé uniquement sur `www.leclubpilates.com` (pas en local ni en prévisualisation)
- Formulaires Brevo (contact + newsletter)
- Security headers (HSTS, X-Frame-Options, nosniff, XSS, Referrer, Permissions)
- GA4 + cookie banner RGPD
- JSON-LD complet sur toutes les pages
- Sitemap dynamique + robots.txt
- 6 landing pages SEO + hub + maillage interne (RelatedCourses)
- Page Livre (/livre) — JSON-LD Book + FAQPage, galerie slider, maillage interne
- Page Retraite Ibiza (2 au 6 juin 2027)
- Page `/essai` (lien en bio Instagram, essai gratuit 7 jours)
- Page `/merci-depart` (après résiliation, événement GA `raison_depart`)
- Vercel Speed Insights
- Corrections du 2e audit SEO (11/12/2026) : sous-menus dans le HTML, footer avec les 7 cours, « À lire aussi » + 8 liens cours sur les articles, images de partage par thème (`public/images/blog/`), hub enrichi, vidéos mobiles légères, AggregateRating retiré, auteur Alice Parquet, `llms.txt`

## Still to do

→ Voir `TODO.md` pour le code et `SEO_AUDIT_COMPLET.md` pour le SEO.
