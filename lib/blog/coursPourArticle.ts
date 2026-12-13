/** Page cours associée à un article de blog (encadré au milieu de l'article, bloc « À lire » des pages cours). */

export type CoursSlug = 'prenatal' | 'reformer' | 'wall' | 'full-body' | 'dos' | 'abdos' | 'debutant' | 'hub'

export type Cours = {
  slug: CoursSlug
  href: string
  titre: string
  accroche: string
  lien: string
  /** Image de partage 1200×675 (og:image, BlogPosting) des articles sans image Sanity : la photo entière sur fond crème */
  image: string
  /** Photo du cours, affichée sans recadrage (encadré des articles) ou en cadre portrait 4:5 (cartes du hub).
   *  Les photos sont déjà cadrées serré : ne jamais les forcer dans un cadre paysage. */
  photo: { src: string; width: number; height: number; position: string }
}

export const COURS: Record<CoursSlug, Cours> = {
  prenatal:    { slug: 'prenatal',  href: '/cours-de-pilates/prenatal',  titre: 'Le Pilates prénatal et postnatal', accroche: 'Des séances adaptées à chaque étape de la grossesse et à la reprise après l\'accouchement, guidées pas à pas.', lien: 'Découvrir le programme Mama', image: '/images/blog/article-prenatal.jpg', photo: { src: '/images/programme-mama-pilates.jpg', width: 1080, height: 1350, position: 'center' } },
  reformer:    { slug: 'reformer',  href: '/cours-de-pilates/reformer',  titre: 'Le Pilates Reformer, sans machine', accroche: 'Les exercices du reformer adaptés au tapis, pour l\'efficacité du studio depuis chez toi.', lien: 'Découvrir les cours Reformer', image: '/images/blog/article-reformer.jpg', photo: { src: '/images/cours/cours-pilates-reformer.jpg', width: 1199, height: 799, position: 'left' } },
  wall:        { slug: 'wall',      href: '/cours-de-pilates/wall',      titre: 'Le Pilates au mur', accroche: 'Des cours au mur, sans matériel, pour renforcer ton corps, ta posture et ta mobilité.', lien: 'Découvrir le Pilates au mur', image: '/images/blog/article-wall.jpg', photo: { src: '/images/cours/cours-pilates-wall.jpg', width: 1200, height: 1500, position: 'center' } },
  'full-body': { slug: 'full-body', href: '/cours-de-pilates/full-body', titre: 'Le Pilates full body', accroche: 'Des séances qui travaillent tout le corps en une fois, pour tonifier et renforcer en profondeur.', lien: 'Découvrir le Pilates full body', image: '/images/blog/article-full-body.jpg', photo: { src: '/images/cours/cours-pilates-full-body.jpg', width: 883, height: 1350, position: 'center' } },
  dos:         { slug: 'dos',       href: '/cours-de-pilates/dos',       titre: 'Le Pilates pour le dos', accroche: 'Des séances douces et sans impact pour soulager le dos, renforcer les lombaires et mieux te tenir.', lien: 'Découvrir le Pilates pour le dos', image: '/images/blog/article-dos.jpg', photo: { src: '/images/cours/cours-pilates-haut-du-corps.jpg', width: 800, height: 1000, position: 'center' } },
  abdos:       { slug: 'abdos',     href: '/cours-de-pilates/abdos',     titre: 'Le Pilates abdos', accroche: 'Renforcer ta sangle abdominale en profondeur, sans abîmer ton dos, et sans matériel.', lien: 'Découvrir le Pilates abdos', image: '/images/blog/article-abdos.jpg', photo: { src: '/images/cours/cours-pilates-abdominaux.jpg', width: 750, height: 1125, position: 'center' } },
  debutant:    { slug: 'debutant',  href: '/cours-de-pilates/debutant',  titre: 'Débuter le Pilates en ligne', accroche: 'Le Programme Pilates pour Débutant : 15 séances guidées sur 4 semaines pour poser les bases.', lien: 'Découvrir le programme débutant', image: '/images/blog/article-debutant.jpg', photo: { src: '/images/cours/cours-pilates-accessoires.jpg', width: 736, height: 1009, position: 'center' } },
  hub:         { slug: 'hub',       href: '/cours-de-pilates',           titre: 'Les cours de Pilates en ligne', accroche: 'Plus de 350 cours en ligne pour tous les niveaux : débutant, dos, prénatal, au mur, full body.', lien: 'Découvrir tous les cours', image: '/images/blog/article-hub-1.jpg', photo: { src: '/images/cours/cours-pilates-haut-du-corps.jpg', width: 800, height: 1000, position: 'center' } },
}

// L'ordre compte : la première règle qui correspond l'emporte.
const REGLES: Array<[CoursSlug, RegExp]> = [
  ['hub',       /cadeau/],
  ['prenatal', /pr[ée]natal|postnatal|post-partum|grossesse|enceinte|mama|c[ée]sarienne|diastase|p[ée]rin[ée]e|accouchement|fuites urinaires/],
  ['reformer',  /reformer/],
  ['wall',      /\bmur\b|wall/],
  ['full-body', /full body|sculpt|haut du corps|bas du corps|fessiers|musculation|magic circle/],
  ['abdos',     /abdo|gainage|transverse|ventre|roll up|hundred/],
  ['dos',       /\bdos\b|sciatique|hernie|nuque|cervical|scoliose|lomba|posture/],
  ['debutant',  /d[ée]butant|d[ée]buter|commencer|pour les nuls|principes|respiration|premi[eè]res semaines|erreurs|jamais fait|exercices de base|choisir (son )?programme|\b[456]0 ans\b/],
]

// Articles sans thème précis (environ 30 sur 51) : plusieurs photos de Pilates en rotation, pour ne pas montrer la même partout.
// Chaque article garde toujours la même (choix calculé à partir de son titre).
const PHOTOS_GENERALES: Array<Pick<Cours, 'image' | 'photo'>> = [
  { image: '/images/blog/article-hub-1.jpg', photo: { src: '/images/cours/cours-pilates-haut-du-corps.jpg', width: 800, height: 1000, position: 'center' } },
  { image: '/images/blog/article-hub-2.jpg', photo: { src: '/images/programme-summer-body-pilates.jpg', width: 800, height: 1067, position: 'center' } },
  { image: '/images/blog/article-hub-3.jpg', photo: { src: '/images/cours/cours-pilates-accessoires.jpg', width: 736, height: 1009, position: 'center' } },
]

export function coursPourArticle(post: { title?: string; topicSubject?: string | null }): Cours {
  const texte = `${post.title ?? ''} ${post.topicSubject ?? ''}`.toLowerCase()
  const regle = REGLES.find(([, rx]) => rx.test(texte))
  if (regle) return COURS[regle[0]]
  let h = 0
  for (const c of post.title ?? '') h = (h * 31 + c.charCodeAt(0)) >>> 0
  return { ...COURS.hub, ...PHOTOS_GENERALES[h % PHOTOS_GENERALES.length] }
}
