import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import EssaiLink from '@/components/ui/EssaiLink'
import type { Cours } from '@/lib/blog/coursPourArticle'

/** Encadré au milieu d'un article : page cours liée au sujet + essai (position GA « blog-milieu »). */
export default function ArticleCoursCTA({ cours }: { cours: Cours }) {
  return (
    <aside className="my-12 bg-sand/20 border border-sand/40 rounded-sm overflow-hidden flex items-stretch" aria-label="Pour aller plus loin">
      {/* Photo portrait dans une colonne portrait : elle remplit la hauteur sans bandes ni gros recadrage */}
      <Link href={cours.href} tabIndex={-1} className="relative w-1/3 sm:w-[30%] shrink-0 min-h-[220px] bg-sand/30">
        <Image
          src={cours.photo.src}
          alt={cours.titre}
          fill
          sizes="(max-width: 640px) 33vw, 240px"
          className="object-cover"
          style={{ objectPosition: cours.photo.position }}
        />
      </Link>
      <div className="px-5 py-6 sm:px-8 sm:py-7 self-center">
        <p className="text-xs tracking-widest uppercase text-mink font-light mb-3">Pour aller plus loin</p>
        <p className="font-display text-2xl font-light text-cocoa leading-snug mb-3">{cours.titre}</p>
        <p className="text-cocoa/70 font-light leading-relaxed mb-6">{cours.accroche}</p>
        <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
          <EssaiLink
            href="https://app.leclubpilates.com/join?utm_source=site&utm_medium=blog&utm_campaign=article-cta&utm_content=blog-milieu"
            position="blog-milieu"
            className="btn-primary justify-center"
          >
            7 jours gratuits
          </EssaiLink>
          <Link href={cours.href} className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-light text-cocoa underline underline-offset-2 hover:opacity-70 transition-opacity">
            {cours.lien} <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </aside>
  )
}
