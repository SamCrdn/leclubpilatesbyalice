import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SignupCTA } from '@/components/ui/CTAButton'
import BreadcrumbJsonLd from '@/components/ui/BreadcrumbJsonLd'
import ArticlesLies from '@/components/ui/ArticlesLies'
import { COURS, type CoursSlug } from '@/lib/blog/coursPourArticle'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.leclubpilates.com'

// Requête visée : « séance de Pilates en ligne » (+ « programme Pilates »).
// « Cours de Pilates en ligne » reste la requête de l'accueil, pour que les deux pages ne se concurrencent pas (audit SEO 26/11/2026).
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Séances de Pilates en ligne par objectif, tous niveaux',
  description: 'Débutant, dos, abdos, grossesse, au mur, full body ou Reformer : choisissez la séance de Pilates en ligne qui vous correspond. 350 cours, essai gratuit 7 jours.',
  alternates: { canonical: `${siteUrl}/cours-de-pilates` },
  openGraph: {
    title: 'Séances de Pilates en ligne par objectif',
    description: 'Débutant, dos, abdos, grossesse, au mur, full body ou Reformer : 350 cours de Pilates en ligne, essai gratuit 7 jours.',
    url: `${siteUrl}/cours-de-pilates`,
    images: [{ url: `${siteUrl}/images/og-image.jpg?v=2`, width: 1200, height: 630, alt: 'Séances de Pilates en ligne' }],
  },
}

const cours = [
  {
    href: '/cours-de-pilates/debutant',
    eyebrow: 'Débutant',
    title: 'Débuter le Pilates',
    desc: 'Le programme débutant : 15 séances sur 4 semaines pour apprendre la respiration, le placement et l\'activation du centre. Idéal si vous n\'avez jamais pratiqué.',
  },
  {
    href: '/cours-de-pilates/dos',
    eyebrow: 'Dos',
    title: 'Pilates pour le dos',
    desc: 'Des séances douces et sans impact pour soulager les tensions, renforcer les lombaires et améliorer la posture au quotidien.',
  },
  {
    href: '/cours-de-pilates/abdos',
    eyebrow: 'Abdos',
    title: 'Pilates abdos',
    desc: 'Renforcer la sangle abdominale en profondeur (transverse, obliques, périnée) sans abîmer le dos, et sans matériel.',
  },
  {
    href: '/cours-de-pilates/prenatal',
    eyebrow: 'Grossesse',
    title: 'Pilates prénatal et postnatal',
    desc: 'Le programme Mama : 26 séances pour la grossesse et le post-partum, animées par des professeures elles-mêmes enceintes.',
  },
  {
    href: '/cours-de-pilates/wall',
    eyebrow: 'Au mur',
    title: 'Pilates au mur',
    desc: 'Le mur comme appui pour l\'alignement, le renforcement et les étirements. Une méthode accessible, sans matériel.',
  },
  {
    href: '/cours-de-pilates/full-body',
    eyebrow: 'Full body',
    title: 'Pilates full body',
    desc: 'Tout le corps en une séance pour tonifier et sculpter. Le programme Sculpt propose 12 séances sur un mois.',
  },
  {
    href: '/cours-de-pilates/reformer',
    eyebrow: 'Reformer',
    title: 'Pilates Reformer, sans machine',
    desc: 'Les exercices du Reformer adaptés au tapis et aux petits accessoires, pour l\'intensité du studio depuis chez vous.',
  },
]

const choix = [
  { objectif: 'Vous n\'avez jamais fait de Pilates', conseil: 'le programme débutant', href: '/cours-de-pilates/debutant' },
  { objectif: 'Vous avez mal au dos ou passez vos journées assise', conseil: 'les séances pour le dos', href: '/cours-de-pilates/dos' },
  { objectif: 'Vous voulez un ventre plus tonique', conseil: 'les cours abdos', href: '/cours-de-pilates/abdos' },
  { objectif: 'Vous êtes enceinte ou venez d\'accoucher', conseil: 'le programme Mama', href: '/cours-de-pilates/prenatal' },
  { objectif: 'Vous voulez varier sans acheter de matériel', conseil: 'le Pilates au mur', href: '/cours-de-pilates/wall' },
  { objectif: 'Vous voulez sculpter tout le corps', conseil: 'les séances full body', href: '/cours-de-pilates/full-body' },
  { objectif: 'Vous aimez le Reformer en studio', conseil: 'les cours Reformer sans machine', href: '/cours-de-pilates/reformer' },
]

const faqItems = [
  {
    q: 'Comment se passe une séance de Pilates en ligne ?',
    a: 'Vous choisissez un cours dans le studio en ligne, sur ordinateur, tablette, téléphone ou télévision, et vous suivez la professeure en vidéo. Chaque cours indique sa durée, son niveau et le matériel nécessaire. Les explications sont données à voix haute, avec les placements et les variantes pour adapter l\'exercice.',
  },
  {
    q: 'Quel matériel faut-il pour une séance de Pilates à la maison ?',
    a: 'Un tapis épais, de préférence plus de 8 mm, suffit pour la plupart des cours. Certains cours utilisent de petits accessoires (poids d\'environ 2 kg, cercle, bande élastique, petit ballon) : ils sont toujours indiqués dans la description.',
  },
  {
    q: 'Combien de séances de Pilates par semaine ?',
    a: 'Deux à trois séances par semaine suffisent pour progresser. La régularité compte plus que la durée : une séance courte faite souvent apporte plus qu\'une longue séance de temps en temps.',
  },
  {
    q: 'Y a-t-il des cours en direct ?',
    a: 'Oui. Tous les abonnements donnent accès à des séances en live de 30 à 40 minutes sur Zoom, plusieurs fois par mois. La professeure vous voit, vous corrige et répond à vos questions. Les replays restent disponibles dans le studio en ligne.',
  },
  {
    q: 'Combien coûtent les cours de Pilates en ligne du Club ?',
    a: 'L\'abonnement est à 26,90 € par mois, 75 € par trimestre ou 229 € par an, soit environ 19 € par mois. Chaque formule commence par 7 jours d\'essai gratuit et donne accès à tous les cours. Vous pouvez résilier à tout moment.',
  },
]

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Séances de Pilates en ligne par objectif',
    url: `${siteUrl}/cours-de-pilates`,
    itemListElement: cours.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${siteUrl}${c.href}`,
      name: c.title,
    })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  },
]

export default function CoursDePilatesPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: 'Cours de Pilates', href: '/cours-de-pilates' }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ── HERO ── */}
      <section className="bg-cream pt-36 pb-16">
        <div className="section-wrapper">
          <p className="eyebrow mb-4" data-animate>Studio en ligne</p>
          <h1 className="font-display font-light text-cocoa leading-[0.95] max-w-3xl mb-6" data-animate style={{ transitionDelay: '100ms' }}>
            Séances de Pilates<br />
            <em className="italic text-mink">en ligne, par objectif</em>
          </h1>
          <p className="text-cocoa/60 font-light leading-relaxed max-w-2xl mb-4" data-animate style={{ transitionDelay: '150ms' }}>
            Plus de 350 cours de Pilates en ligne, et de nouvelles séances chaque semaine. Débutante ou confirmée, dos fragile, grossesse, envie de sculpter ou de souffler : choisissez votre objectif, la séance qui va avec, et pratiquez chez vous quand vous voulez.
          </p>
          <p className="text-cocoa/60 font-light leading-relaxed max-w-2xl mb-10" data-animate style={{ transitionDelay: '180ms' }}>
            Les cours sont guidés par Alice Parquet, fondatrice du Club, et son équipe de profs certifiés.
          </p>
          <div data-animate style={{ transitionDelay: '200ms' }}>
            <SignupCTA label="Commencer, 7 jours gratuits" utmContent="cours-de-pilates-hero" />
          </div>
        </div>
      </section>

      {/* ── LES 7 COURS ── */}
      <section aria-labelledby="cours-titre" className="py-section bg-sand/10">
        <div className="section-wrapper">
          <h2 id="cours-titre" className="font-display font-light text-cocoa mb-12" data-animate>Les cours par objectif</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {cours.map((c, i) => (
              <Link
                key={c.href}
                href={c.href}
                className="group block"
                data-animate
                style={{ transitionDelay: `${(i % 3) * 60}ms` }}
              >
                {/* Cadre portrait 4:5, comme les photos : recadrage minimal */}
                <div className="relative aspect-[4/5] bg-sand/30 overflow-hidden mb-4 rounded-sm">
                  <Image
                    src={COURS[c.href.split('/').pop() as CoursSlug].photo.src}
                    style={{ objectPosition: COURS[c.href.split('/').pop() as CoursSlug].photo.position }}
                    alt={`${c.title} : séance en ligne au Club Pilates`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-smooth group-hover:scale-105"
                  />
                </div>
                <p className="eyebrow mb-1.5">{c.eyebrow}</p>
                <h3 className="font-display text-2xl font-light text-cocoa mb-2 group-hover:opacity-70 transition-opacity">{c.title}</h3>
                <p className="text-sm text-cocoa/60 font-light leading-relaxed mb-3">{c.desc}</p>
                <span className="inline-flex items-center gap-1.5 text-xs text-mink font-light group-hover:gap-2.5 transition-all">
                  Découvrir <ArrowRight size={10} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── COMMENT CHOISIR ── */}
      <section aria-labelledby="choisir-titre" className="py-section bg-cream">
        <div className="section-wrapper max-w-3xl">
          <h2 id="choisir-titre" className="font-display font-light text-cocoa mb-6" data-animate>Quelle séance de Pilates choisir ?</h2>
          <p className="text-cocoa/60 font-light leading-relaxed mb-8" data-animate>
            Partez de votre objectif du moment. Vous pourrez ensuite mélanger les styles : tous les cours sont inclus dans l&apos;abonnement.
          </p>
          <ul className="divide-y divide-sand/40 border-y border-sand/40" data-animate>
            {choix.map(c => (
              <li key={c.href} className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-6">
                <span className="text-cocoa/70 font-light">{c.objectif}</span>
                <Link href={c.href} className="text-sm text-cocoa underline underline-offset-2 hover:opacity-70 transition-opacity shrink-0">
                  {c.conseil}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── EN PRATIQUE ── */}
      <section aria-labelledby="pratique-titre" className="py-section bg-chalk">
        <div className="section-wrapper max-w-3xl">
          <h2 id="pratique-titre" className="font-display font-light text-cocoa mb-8" data-animate>Une séance de Pilates en ligne, en pratique</h2>
          <div className="space-y-6 text-cocoa/65 font-light leading-relaxed" data-animate>
            <p>
              <strong className="font-medium text-cocoa">La durée.</strong> Chaque cours affiche sa durée : des séances courtes pour les jours chargés, des séances plus longues quand vous avez le temps. Le programme débutant, par exemple, propose des séances de 15 à 35 minutes.
            </p>
            <p>
              <strong className="font-medium text-cocoa">Le matériel.</strong> Un tapis épais suffit pour la plupart des cours. Pour varier, certains cours utilisent un cercle de Pilates, une bande élastique, un petit ballon ou des poids légers, toujours indiqués à l&apos;avance.
            </p>
            <p>
              <strong className="font-medium text-cocoa">Où pratiquer.</strong> Sur ordinateur, tablette, téléphone avec l&apos;application iOS et Android, ou sur la télévision avec AirPlay. Les séances en live sur Zoom, plusieurs fois par mois, permettent d&apos;être corrigée par la professeure.
            </p>
            <p>
              <strong className="font-medium text-cocoa">Le rythme.</strong> Deux à trois séances par semaine suffisent pour sentir la différence en quelques semaines. Si vous préférez être guidée, suivez un programme : débutant, Sculpt ou Mama.
            </p>
            <p>
              <strong className="font-medium text-cocoa">Le prix.</strong> 26,90 € par mois, 75 € par trimestre ou 229 € par an, soit environ 19 € par mois. Les 7 premiers jours sont gratuits et vous pouvez résilier à tout moment. Pour aller plus loin, le livre d&apos;Alice, <Link href="/livre" className="underline underline-offset-2 text-cocoa hover:opacity-70">Mon cahier Pilates au mur</Link>, propose des exercices à faire chez soi.
            </p>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-section bg-cream">
        <div className="section-wrapper max-w-3xl mx-auto">
          <h2 className="font-display font-light text-cocoa mb-12 text-center" data-animate>
            Questions sur les séances de Pilates en ligne
          </h2>
          <dl className="divide-y divide-sand/30">
            {faqItems.map((item, i) => (
              <div key={i} className="py-6" data-animate style={{ transitionDelay: `${i * 60}ms` }}>
                <dt className="text-sm font-light text-cocoa mb-3">{item.q}</dt>
                <dd className="text-sm text-cocoa/55 font-light leading-relaxed">{item.a}</dd>
              </div>
            ))}
          </dl>
          <div className="text-center mt-14" data-animate>
            <SignupCTA label="Essayer gratuitement 7 jours" utmContent="cours-de-pilates-grid" />
            <p className="mt-4 text-xs text-cocoa/40 font-light">Sans engagement · Annulation à tout moment · Accès immédiat</p>
          </div>
        </div>
      </section>

      <ArticlesLies cours="hub" />
    </>
  )
}
