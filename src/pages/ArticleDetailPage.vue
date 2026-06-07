<template>
  <article v-if="article" class="article-page">

    <div class="article-hero fade-in">
      <div class="hero-bg" />
      <div class="hero-content">
        <nav class="breadcrumb" aria-label="مسیر">
          <RouterLink to="/">صفحه اصلی</RouterLink>
          <span>/</span>
          <RouterLink to="/articles">مقالات</RouterLink>
          <span>/</span>
          <span class="current">{{ article.category }}</span>
        </nav>
        <span class="section-tag">{{ article.category }}</span>
        <h1>{{ article.title }}</h1>
        <div class="hero-meta">
          <span>{{ article.date }}</span>
          <span class="meta-dot">•</span>
          <span>{{ article.readTime }}</span>
        </div>
      </div>
    </div>

    <div class="cover-wrap fade-in">
      <img class="cover-img" :src="article.image" :alt="article.title" />
    </div>

    <div class="article-layout">
      <div class="article-body fade-in" v-html="content" />

      <aside class="article-aside fade-in">
        <div class="aside-card">
          <h4>برچسب‌ها</h4>
          <div class="tag-list">
            <span v-for="t in article.tags" :key="t" class="tag-chip">{{ t }}</span>
          </div>
        </div>

        <div class="aside-card aside-cta">
          <h4>آماده‌اید قدم بعدی را بردارید؟</h4>
          <p>با اسکن سه‌بعدی پا و تأیید متخصص، کفی طبی سفارشی متناسب با پای خودتان را سفارش دهید.</p>
          <RouterLink to="/services/custom-insole" class="btn-primary">مشاهدهٔ کفی سفارشی</RouterLink>
        </div>
      </aside>
    </div>

    <section v-if="related.length" class="related-section">
      <div class="fade-in section-head">
        <span class="section-tag">مطالعهٔ بیشتر</span>
        <h2>مقالات مرتبط</h2>
      </div>
      <div class="related-grid fade-in">
        <RouterLink
          v-for="art in related"
          :key="art.slug"
          :to="`/articles/${art.slug}`"
          class="related-card"
        >
          <div class="related-image">
            <img :src="art.image" :alt="art.title" loading="lazy" />
          </div>
          <div class="related-body">
            <span class="related-category">{{ art.category }}</span>
            <h3>{{ art.title }}</h3>
            <span class="card-link">مطالعهٔ مقاله ←</span>
          </div>
        </RouterLink>
      </div>
    </section>

    <section class="article-cta fade-in">
      <h2>به دنبال راهکار اختصاصی برای پای خودتان هستید؟</h2>
      <p>اولین مشاوره رایگان است. با اسکن دیجیتال پا شروع کنید.</p>
      <div class="cta-btns">
        <RouterLink to="/auth" class="btn-primary">ثبت سفارش</RouterLink>
        <RouterLink to="/articles" class="btn-outline">سایر مقالات</RouterLink>
      </div>
    </section>

  </article>

  <div v-else class="not-found fade-in">
    <span>🔍</span>
    <h2>مقاله مورد نظر پیدا نشد</h2>
    <RouterLink to="/articles" class="btn-primary">بازگشت به مقالات</RouterLink>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { getArticle, getArticleContent, getRelatedArticles } from '@/data/articles.js'
import { useSeo, articleSchema, breadcrumbSchema } from '@/composables/useSeo'

const route = useRoute()

const article = computed(() => getArticle(route.params.slug))
const content = computed(() => article.value ? getArticleContent(article.value.slug) : '')
const related = computed(() => article.value ? getRelatedArticles(article.value.slug) : [])

function applySeo(art) {
  if (!art) return
  useSeo({
    title:       art.title,
    description: art.summary,
    keywords:    art.tags.join(', '),
    image:       art.image,
    type:        'article',
    path:        `articles/${art.slug}`,
    structuredData: [
      articleSchema(art),
      breadcrumbSchema([
        { name: 'صفحه اصلی', path: '/' },
        { name: 'مقالات',    path: '/articles' },
        { name: art.title,   path: `/articles/${art.slug}` },
      ]),
    ],
  })
}

watch(article, (art) => { if (art) applySeo(art) }, { immediate: true })
</script>

<style scoped>
.article-page { padding-top: 80px; }

.article-hero {
  position: relative; overflow: hidden;
  padding: 56px 8% 40px;
}
.hero-bg {
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse 60% 80% at 15% 30%, rgba(59,130,246,.16) 0%, transparent 60%),
    linear-gradient(135deg, #0a0f1e 0%, #0d1a35 100%);
}
.hero-content { position: relative; z-index: 2; max-width: 880px; margin: 0 auto; }

.breadcrumb {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  font-size: .82rem; color: var(--muted); margin-bottom: 18px;
}
.breadcrumb a { color: var(--muted); text-decoration: none; transition: color .2s; }
.breadcrumb a:hover { color: var(--accent2); }
.breadcrumb .current { color: var(--text); }

.article-hero h1 {
  font-size: clamp(1.7rem, 4.2vw, 2.6rem); font-weight: 900; color: #fff;
  line-height: 1.35; margin: 14px 0 16px;
}

.hero-meta { display: flex; align-items: center; gap: 8px; font-size: .85rem; color: var(--muted); }
.meta-dot { opacity: .5; }

.cover-wrap { max-width: 1000px; margin: 0 auto; padding: 0 8% 8px; }
.cover-img {
  width: 100%; aspect-ratio: 16/8; object-fit: cover;
  border-radius: var(--radius); border: 1px solid var(--border); display: block;
}

.article-layout {
  max-width: 1000px; margin: 0 auto; padding: 48px 8% 20px;
  display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 48px;
  align-items: start;
}

@media (max-width: 860px) {
  .article-layout { grid-template-columns: 1fr; }
}

/* ── Article body typography (renders user-authored HTML fragments) ── */
.article-body { font-size: 1rem; line-height: 1.95; color: var(--text); }
.article-body :deep(.lead) { font-size: 1.12rem; color: var(--text); margin-bottom: 8px; }
.article-body :deep(h2) {
  font-size: 1.45rem; font-weight: 800; color: #fff;
  margin: 40px 0 16px; line-height: 1.4;
}
.article-body :deep(h3) {
  font-size: 1.15rem; font-weight: 700; color: #fff;
  margin: 28px 0 12px;
}
.article-body :deep(p) { margin: 0 0 16px; color: var(--text); }
.article-body :deep(strong) { color: #fff; }
.article-body :deep(a) { color: var(--accent2); }

.article-body :deep(ul.check-list),
.article-body :deep(ol.steps-list) {
  display: flex; flex-direction: column; gap: 10px;
  margin: 0 0 20px; padding: 0; list-style: none;
}
.article-body :deep(ul.check-list li) {
  position: relative; padding-right: 30px; color: var(--text); font-size: .95rem;
}
.article-body :deep(ul.check-list li::before) {
  content: '✓'; position: absolute; right: 0; top: 1px;
  color: var(--accent); font-weight: 800;
}
.article-body :deep(ol.steps-list) { counter-reset: step; }
.article-body :deep(ol.steps-list li) {
  position: relative; padding-right: 38px;
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: 12px; padding: 16px 38px 16px 18px;
}
.article-body :deep(ol.steps-list li::before) {
  counter-increment: step; content: counter(step);
  position: absolute; right: 14px; top: 16px;
  width: 22px; height: 22px; border-radius: 50%;
  background: linear-gradient(135deg, var(--accent), #1d4ed8);
  color: #fff; font-size: .78rem; font-weight: 800;
  display: flex; align-items: center; justify-content: center;
}
.article-body :deep(ol.steps-list li strong) { display: block; margin-bottom: 4px; }
.article-body :deep(ol.steps-list li p) { margin: 0; font-size: .88rem; color: var(--muted); }

.article-body :deep(.info-table) {
  width: 100%; border-collapse: collapse; margin: 0 0 24px;
  font-size: .88rem; overflow: hidden; border-radius: 12px;
  border: 1px solid var(--border);
}
.article-body :deep(.info-table th),
.article-body :deep(.info-table td) {
  padding: 12px 16px; text-align: right; border-bottom: 1px solid var(--border);
}
.article-body :deep(.info-table th) {
  background: var(--card-bg); color: #fff; font-weight: 700;
}
.article-body :deep(.info-table td) { color: var(--text); }
.article-body :deep(.info-table tr:last-child td) { border-bottom: none; }

.article-body :deep(.callout) {
  display: flex; gap: 14px; align-items: flex-start;
  border-radius: 12px; padding: 18px 20px; margin: 0 0 24px;
  border: 1px solid var(--border); background: var(--card-bg);
}
.article-body :deep(.callout-icon) { font-size: 1.4rem; line-height: 1; flex-shrink: 0; }
.article-body :deep(.callout strong) { display: block; margin-bottom: 6px; color: #fff; }
.article-body :deep(.callout p) { margin: 0; font-size: .9rem; color: var(--muted); }
.article-body :deep(.callout-tip)     { border-color: rgba(59,130,246,.35); }
.article-body :deep(.callout-tip .callout-icon)     { color: var(--accent2); }
.article-body :deep(.callout-warning) { border-color: rgba(245,158,11,.35); }
.article-body :deep(.callout-warning .callout-icon) { color: var(--gold); }

/* ── Sidebar ── */
.article-aside { display: flex; flex-direction: column; gap: 20px; position: sticky; top: 100px; }
.aside-card {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 24px;
}
.aside-card h4 { font-size: .92rem; font-weight: 700; color: #fff; margin-bottom: 14px; }
.tag-list { display: flex; flex-wrap: wrap; gap: 8px; }
.tag-chip {
  font-size: .76rem; color: var(--muted);
  border: 1px solid var(--border); border-radius: 50px; padding: 5px 14px;
}
.aside-cta p { font-size: .85rem; color: var(--muted); margin-bottom: 18px; line-height: 1.7; }

/* ── Buttons ── */
.btn-primary {
  display: inline-block; background: var(--accent); color: #fff; border: none;
  padding: 12px 28px; border-radius: 50px; font-family: inherit;
  font-size: .9rem; font-weight: 700; text-decoration: none; text-align: center;
  box-shadow: 0 0 30px var(--accent-glow); transition: transform .2s, box-shadow .2s;
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 0 50px var(--accent-glow); }
.aside-cta .btn-primary { display: block; }

.btn-outline {
  background: transparent; color: var(--text); border: 1px solid var(--border);
  padding: 12px 28px; border-radius: 50px; font-family: inherit;
  font-size: .9rem; font-weight: 600; text-decoration: none; display: inline-block;
  transition: border-color .2s, color .2s;
}
.btn-outline:hover { border-color: var(--accent2); color: #fff; }

/* ── Related ── */
.related-section { padding: 30px 8% 90px; max-width: 1000px; margin: 0 auto; }
.section-head { margin-bottom: 32px; }

.related-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 22px; }
.related-card {
  display: flex; flex-direction: column;
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: var(--radius); overflow: hidden;
  text-decoration: none; color: inherit;
  transition: transform .3s, border-color .3s;
}
.related-card:hover { transform: translateY(-6px); border-color: rgba(59,130,246,.5); }
.related-image { aspect-ratio: 16/9; overflow: hidden; background: var(--dark3); }
.related-image img { width: 100%; height: 100%; object-fit: cover; display: block; }
.related-body { padding: 18px 20px 22px; display: flex; flex-direction: column; gap: 8px; }
.related-category { font-size: .72rem; color: var(--accent2); font-weight: 700; }
.related-card h3 { font-size: .98rem; font-weight: 700; color: #fff; line-height: 1.5; }
.card-link { font-size: .78rem; color: var(--muted); }

/* ── CTA ── */
.article-cta {
  padding: 90px 8%; background: var(--dark2); text-align: center; position: relative; overflow: hidden;
}
.article-cta h2 { margin-bottom: 14px; }
.article-cta p  { color: var(--muted); margin-bottom: 32px; }
.cta-btns { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }

.not-found { padding-top: 180px; padding-bottom: 100px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 16px; }
.not-found span { font-size: 3rem; }
.not-found h2   { color: #fff; }
</style>
