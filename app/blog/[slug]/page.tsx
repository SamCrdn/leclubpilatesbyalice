import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { PortableText } from 'next-sanity'
import { client, urlFor } from '@/lib/sanity'
import { postBySlugQuery, allSlugsQuery, postsForCoursQuery } from '@/lib/sanity.queries'
import BreadcrumbJsonLd from '@/components/ui/BreadcrumbJsonLd'
import EssaiLink from '@/components/ui/EssaiLink'
import ArticleCoursCTA from '@/components/ui/ArticleCoursCTA'
import { coursPourArticle, COURS } from '@/lib/blog/coursPourArticle'

type PostLie = { title: string; slug: string; topicSubject?: string | null; readTime?: string }

/** Image de partage : l'image Sanity de l'article, sinon celle de sa page cours (1200×675). */
function imageArticle(post: any, siteUrl: string) {
  if (post.mainImage) return { url: urlFor(post.mainImage).width(1200).height(675).url(), width: 1200, height: 675 }
  return { url: `${siteUrl}${coursPourArticle(post).image}`, width: 1200, height: 675 }
}

export const revalidate = 3600

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  if (!client) return []
  const slugs = await client.fetch(allSlugsQuery).catch(() => [])
  return slugs.map((s: { slug: string }) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  if (!client) return {}
  const post = await client.fetch(postBySlugQuery, { slug })
  if (!post) return {}
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.leclubpilates.com'
  const image = imageArticle(post, siteUrl)
  return {
    title: post.title,
    description: post.excerpt,
    authors: [{ name: 'Alice Parquet', url: `${siteUrl}/about` }],
    alternates: { canonical: `${siteUrl}/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      url: `${siteUrl}/blog/${post.slug}`,
      publishedTime: post.publishedAt,
      modifiedTime: post._updatedAt ?? post.publishedAt,
      authors: [`${siteUrl}/about`],
      images: [{ ...image, alt: post.title }],
    },
    twitter: { card: 'summary_large_image', title: post.title, description: post.excerpt, images: [image.url] },
  }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

const ptComponents = {
  types: {
    image: ({ value }: any) => (
      <figure className="my-10">
        <div className="relative aspect-video rounded-sm overflow-hidden">
          <Image
            src={urlFor(value).width(1200).height(675).url()}
            alt={value.alt ?? ''}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 800px"
          />
        </div>
        {value.caption && (
          <figcaption className="mt-3 text-xs text-center text-cocoa/40 font-light">{value.caption}</figcaption>
        )}
      </figure>
    ),
  },
  block: {
    h2: ({ children }: any) => <h2 className="font-display text-3xl font-light text-cocoa mt-12 mb-4">{children}</h2>,
    h3: ({ children }: any) => <h3 className="font-display text-2xl font-light text-cocoa mt-8 mb-3">{children}</h3>,
    normal: ({ children }: any) => <p className="text-cocoa/70 font-light leading-relaxed mb-5">{children}</p>,
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-2 border-sand pl-6 my-8 font-display text-xl font-light italic text-cocoa/60">{children}</blockquote>
    ),
  },
  list: {
    bullet: ({ children }: any) => <ul className="list-disc pl-6 mb-5 space-y-2 text-cocoa/70 font-light leading-relaxed marker:text-sand-dark">{children}</ul>,
    number: ({ children }: any) => <ol className="list-decimal pl-6 mb-5 space-y-2 text-cocoa/70 font-light leading-relaxed marker:text-sand-dark">{children}</ol>,
  },
  listItem: {
    bullet: ({ children }: any) => <li className="pl-1">{children}</li>,
    number: ({ children }: any) => <li className="pl-1">{children}</li>,
  },
  marks: {
    strong: ({ children }: any) => <strong className="font-medium text-cocoa">{children}</strong>,
    em: ({ children }: any) => <em className="italic">{children}</em>,
    link: ({ value, children }: any) => {
      const isInternal = value.href?.startsWith('https://www.leclubpilates.com') || value.href?.startsWith('/')
      return (
        <a
          href={value.href}
          {...(!isInternal && { target: '_blank', rel: 'noopener noreferrer' })}
          className="underline underline-offset-2 text-cocoa hover:opacity-70 transition-opacity"
        >
          {children}
        </a>
      )
    },
  },
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  if (!client) notFound()
  const post = await client.fetch(postBySlugQuery, { slug })
  if (!post) notFound()

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.leclubpilates.com'
  const cours = coursPourArticle(post)

  // « À lire aussi » : articles du même thème (même page cours), complétés par les plus récents
  const tous: PostLie[] = await client.fetch(postsForCoursQuery).catch(() => [])
  const autres = tous.filter(p => p.slug !== post.slug)
  const memeTheme = autres.filter(p => coursPourArticle(p).slug === cours.slug)
  const aLire = [...memeTheme, ...autres.filter(p => !memeTheme.includes(p))].slice(0, 3)

  // Séparateurs Markdown « --- » restés en texte dans les anciens articles : on ne les affiche pas
  post.body = (post.body ?? []).filter((b: any) =>
    !(b._type === 'block' && /^(-{3,}|\*{3,}|_{3,})$/.test((b.children ?? []).map((c: any) => c.text ?? '').join('').trim())))
  const body: Array<{ style?: string }> = post.body
  const h2 = body.map((b, i) => (b.style === 'h2' ? i : -1)).filter(i => i >= 0)
  const coupure = h2.length >= 2 ? h2[1] : body.length

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    url: `${siteUrl}/blog/${post.slug}`,
    dateModified: post._updatedAt ?? post.publishedAt,
    author: { '@type': 'Person', name: 'Alice Parquet', url: `${siteUrl}/about` },
    publisher: { '@type': 'Organization', name: 'Le Club Pilates', url: siteUrl },
    image: imageArticle(post, siteUrl).url,
  }

  const faqJsonLd = post.faq?.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: post.faq.map((f: { question: string; answer: string }) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  } : null

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: 'Blog', href: '/blog' },
        { name: post.title, href: `/blog/${post.slug}` },
      ]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {faqJsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />}

      {/* Hero image */}
      {post.mainImage && (
        <div className="relative h-[50vh] min-h-[320px] max-h-[520px] mt-16 md:mt-20">
          <Image
            src={urlFor(post.mainImage).width(1600).height(900).url()}
            alt={post.title}
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-cocoa/40" />
        </div>
      )}

      <article className={`bg-cream ${!post.mainImage ? 'pt-36' : ''}`}>
        <div className="section-wrapper max-w-3xl py-16">

          {/* Retour */}
          <Link href="/blog" className="inline-flex items-center gap-2 text-xs tracking-[0.15em] uppercase text-cocoa/40 hover:text-cocoa transition-colors font-light mb-12">
            <ArrowLeft size={14} /> Tous les articles
          </Link>

          {/* Meta */}
          <p className="eyebrow mb-4">{post.category}</p>
          <h1 className="font-display text-4xl md:text-5xl font-light text-cocoa leading-tight mb-6">{post.title}</h1>
          <p className="text-cocoa/50 font-light mb-4">{post.excerpt}</p>
          <div className="flex items-center gap-4 text-xs text-mink font-light pb-10 border-b border-sand/30 mb-10">
            <span>{formatDate(post.publishedAt)}</span>
            {post.readTime && <>
              <span className="w-1 h-1 rounded-full bg-sand" />
              <span>{post.readTime} de lecture</span>
            </>}
          </div>

          {/* TL;DR */}
          {post.tldr && (
            <div className="bg-sand/20 border-l-2 border-sand rounded-r-sm px-6 py-5 mb-10">
              <p className="text-xs tracking-widest uppercase text-mink font-light mb-2">En bref</p>
              <p className="font-light text-cocoa/80 leading-relaxed">{post.tldr}</p>
            </div>
          )}

          {/* Contenu, avec l'encadré « Pour aller plus loin » juste avant la 2e section (ou à la fin s'il y en a moins de 2) */}
          <div className="prose-custom">
            {post.body && <PortableText value={post.body.slice(0, coupure)} components={ptComponents} />}
            <ArticleCoursCTA cours={cours} />
            {post.body && coupure < post.body.length && <PortableText value={post.body.slice(coupure)} components={ptComponents} />}
          </div>

          {/* Maillage interne : articles du même thème */}
          {aLire.length > 0 && (
            <div className="mt-14 pt-10 border-t border-sand/30">
              <p className="text-xs tracking-[0.15em] uppercase text-cocoa/40 font-light mb-5">À lire aussi</p>
              <ul className="flex flex-col gap-3">
                {aLire.map(p => (
                  <li key={p.slug}>
                    <Link href={`/blog/${p.slug}`} className="font-display text-xl font-light text-cocoa underline underline-offset-4 decoration-sand hover:opacity-70 transition-opacity">
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Maillage interne : les 7 pages cours, celle du thème en premier */}
          <div className="mt-14 pt-10 border-t border-sand/30">
            <p className="text-xs tracking-[0.15em] uppercase text-cocoa/40 font-light mb-5">Nos cours de Pilates en ligne</p>
            <ul className="grid grid-cols-2 gap-2 text-sm font-light">
              {[
                { label: 'Pilates débutant',    href: COURS.debutant.href },
                { label: 'Pilates pour le dos', href: COURS.dos.href },
                { label: 'Pilates abdos',       href: COURS.abdos.href },
                { label: 'Pilates prénatal',    href: COURS.prenatal.href },
                { label: 'Pilates au mur',      href: COURS.wall.href },
                { label: 'Pilates full body',   href: COURS['full-body'].href },
                { label: 'Pilates Reformer',    href: COURS.reformer.href },
                { label: 'Tous les cours',      href: COURS.hub.href },
              ].sort((a, b) => Number(b.href === cours.href) - Number(a.href === cours.href)).map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-cocoa/60 hover:text-cocoa underline underline-offset-2 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* CTA fin d'article */}
          <div className="mt-12 pt-10 border-t border-sand/30 text-center">
            <p className="font-display text-2xl font-light italic text-cocoa mb-6">Envie de pratiquer ?</p>
            <EssaiLink
              href="https://app.leclubpilates.com/join?utm_source=site&utm_medium=blog&utm_campaign=article-cta"
              position="blog-article"
              className="btn-primary"
            >
              7 jours gratuits
            </EssaiLink>
          </div>

        </div>
      </article>
    </>
  )
}
