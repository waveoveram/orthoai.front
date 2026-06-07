// بدنهٔ هر مقاله یک فایل HTML جداگانه و دستی‌طراحی‌شده در src/content/articles است
const contentModules = import.meta.glob('/src/content/articles/*.html', {
  query: '?raw',
  import: 'default',
  eager: true,
})

export const articles = [
  {
    slug:     'flat-feet-symptoms-treatment',
    title:    'صافی کف پا: علائم، علت‌ها و راه‌های درمان',
    summary:  'صافی کف پا یکی از شایع‌ترین مشکلات بیومکانیکی پاست که می‌تواند به درد زانو، کمر و پاشنه منجر شود. در این مقاله علائم هشداردهنده، علت‌های شایع و روش‌های درمانی از جمله کفی طبی سفارشی را بررسی می‌کنیم.',
    image:    '/img/articles/flat-feet.svg',
    category: 'سلامت پا',
    tags:     ['صافی کف پا', 'فلت‌فوت', 'درد پاشنه', 'کفی طبی'],
    date:     '۱۴۰۴/۰۲/۱۵',
    readTime: '۶ دقیقه مطالعه',
  },
  {
    slug:     'choosing-right-insole',
    title:    'چگونه کفی طبی مناسب پای خود را انتخاب کنیم؟',
    summary:  'انتخاب کفی طبی اشتباه نه‌تنها مشکل را حل نمی‌کند بلکه می‌تواند آن را تشدید کند. این راهنما به شما کمک می‌کند بر اساس نوع کفش، نوع مشکل و سبک زندگی، کفی مناسب خودتان را پیدا کنید.',
    image:    '/img/articles/choosing-insole.svg',
    category: 'راهنمای خرید',
    tags:     ['کفی طبی', 'راهنمای خرید', 'کفی سفارشی', 'ارتوپدی'],
    date:     '۱۴۰۴/۰۳/۰۲',
    readTime: '۷ دقیقه مطالعه',
  },
  {
    slug:     '3d-foot-scan-benefits',
    title:    'اسکن سه‌بعدی پا چیست و چرا دقیق‌تر از اندازه‌گیری سنتی است؟',
    summary:  'فناوری اسکن سه‌بعدی با موبایل، مدل دقیقی از پای شما می‌سازد که پایهٔ ساخت کفی طبی کاملاً منطبق است. در این مقاله می‌بینیم این فناوری چگونه کار می‌کند و چه مزایایی نسبت به روش‌های سنتی دارد.',
    image:    '/img/articles/3d-foot-scan.svg',
    category: 'فناوری',
    tags:     ['اسکن سه بعدی', 'هوش مصنوعی', 'اندازه گیری پا', 'فناوری'],
    date:     '۱۴۰۴/۰۳/۲۰',
    readTime: '۵ دقیقه مطالعه',
  },
]

export const activeArticles = articles.filter(a => a.active !== false)

export function getArticle(slug) {
  return activeArticles.find(a => a.slug === slug) || null
}

export function getArticleContent(slug) {
  return contentModules[`/src/content/articles/${slug}.html`] || ''
}

export function searchArticles(query) {
  const q = query?.trim().toLowerCase()
  if (!q) return activeArticles

  return activeArticles.filter(a =>
    a.title.toLowerCase().includes(q) ||
    a.summary.toLowerCase().includes(q) ||
    a.category.toLowerCase().includes(q) ||
    a.tags.some(t => t.toLowerCase().includes(q))
  )
}

export function getRelatedArticles(slug, limit = 2) {
  const current = getArticle(slug)
  if (!current) return []

  return activeArticles
    .filter(a => a.slug !== slug)
    .map(a => ({ article: a, shared: a.tags.filter(t => current.tags.includes(t)).length }))
    .sort((a, b) => b.shared - a.shared)
    .slice(0, limit)
    .map(x => x.article)
}
