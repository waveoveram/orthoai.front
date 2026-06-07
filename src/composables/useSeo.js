const SITE_NAME   = 'ارتوز®'
const SITE_URL    = 'https://orotez.com'
const DEFAULT_IMG = `${SITE_URL}/og-image.jpg`
const TWITTER     = '@orotez_ir'

function setMeta(attr, attrVal, content) {
  if (!content) return
  let el = document.querySelector(`meta[${attr}="${attrVal}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, attrVal)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setLink(rel, href) {
  if (!href) return
  let el = document.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function setStructuredData(data) {
  document.querySelectorAll('script[data-seo="true"]').forEach(el => el.remove())
  const dataArray = Array.isArray(data) ? data : [data]
  dataArray.forEach(item => {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.setAttribute('data-seo', 'true')
    script.textContent = JSON.stringify(item)
    document.head.appendChild(script)
  })
}

export function useSeo({
  title,
  description,
  keywords = '',
  image     = DEFAULT_IMG,
  type      = 'website',
  path      = '',
  structuredData = null,
} = {}) {
  const fullTitle    = title ? `${title} | ${SITE_NAME}` : SITE_NAME
  const canonicalUrl = `${SITE_URL}${path ? '/' + path : ''}`

  document.title = fullTitle

  setMeta('name', 'description',      description)
  setMeta('name', 'keywords',         keywords)
  setMeta('name', 'robots',           'index, follow')
  setMeta('name', 'author',           'ارتوز®')
  setMeta('name', 'language',         'fa')

  setMeta('property', 'og:site_name',   SITE_NAME)
  setMeta('property', 'og:title',       fullTitle)
  setMeta('property', 'og:description', description)
  setMeta('property', 'og:image',       image)
  setMeta('property', 'og:image:alt',   title || SITE_NAME)
  setMeta('property', 'og:url',         canonicalUrl)
  setMeta('property', 'og:type',        type)
  setMeta('property', 'og:locale',      'fa_IR')

  setMeta('name', 'twitter:card',        'summary_large_image')
  setMeta('name', 'twitter:site',        TWITTER)
  setMeta('name', 'twitter:title',       fullTitle)
  setMeta('name', 'twitter:description', description)
  setMeta('name', 'twitter:image',       image)

  setLink('canonical', canonicalUrl)

  if (structuredData) setStructuredData(structuredData)
}

export const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'MedicalBusiness',
  name: 'ارتوز® — کفی طبی سفارشی',
  description: 'تولید کفی طبی سفارشی با اسکن سه‌بعدی پا و هوش مصنوعی در ایران',
  url: SITE_URL,
  telephone: '+982188345678',
  email: 'info@orotez.ir',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'خیابان ولیعصر، پلاک ۱۲۰',
    addressLocality: 'تهران',
    addressCountry: 'IR',
  },
  priceRange: '$$',
}

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'ارتوز®',
  url: SITE_URL,
  foundingDate: '2021',
  foundingLocation: 'Tehran, Iran',
}

export function productSchema(name, description, price, sku) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name, description, sku,
    brand: { '@type': 'Brand', name: 'ارتوز®' },
    offers: {
      '@type': 'Offer',
      price,
      priceCurrency: 'IRR',
      availability: 'https://schema.org/InStock',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      reviewCount: '312',
      bestRating: '5',
      worstRating: '1',
    },
  }
}

export function medicalConditionSchema(condition) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    name: condition.title,
    description: condition.summary,
    image: `${SITE_URL}${condition.image}`,
    about: {
      '@type': 'MedicalCondition',
      name: condition.title,
      alternateName: condition.tags,
      signOrSymptom: condition.symptoms.map(s => ({
        '@type': 'MedicalSymptom',
        name: s.title,
        description: s.desc,
      })),
      possibleTreatment: {
        '@type': 'MedicalTherapy',
        name: 'کفی طبی سفارشی ارتوز®',
        description: condition.solution?.intro,
      },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/conditions/${condition.slug}` },
    publisher: { '@type': 'Organization', name: 'ارتوز®', logo: { '@type': 'ImageObject', url: DEFAULT_IMG } },
    lastReviewed: condition.date || undefined,
  }
}

export function articleSchema(article) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.summary,
    image: article.image?.startsWith('http') ? article.image : `${SITE_URL}${article.image}`,
    datePublished: article.date,
    author: { '@type': 'Organization', name: 'ارتوز®' },
    publisher: { '@type': 'Organization', name: 'ارتوز®', logo: { '@type': 'ImageObject', url: DEFAULT_IMG } },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/articles/${article.slug}` },
  }
}

export function faqSchema(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  }
}
