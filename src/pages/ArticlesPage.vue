<template>
  <div class="articles-page">

    <div class="articles-hero fade-in">
      <div class="hero-bg" />
      <div class="hero-grid" />
      <div class="hero-content">
        <span class="section-tag">مجلهٔ ارتوز®</span>
        <h1>مقالاتی برای<br /><em>سلامت و آگاهی پای شما</em></h1>
        <p>راهنماها و یادداشت‌های تخصصی دربارهٔ سلامت پا، کفی طبی و فناوری اسکن سه‌بعدی.</p>

        <div class="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" class="search-icon">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            v-model="query"
            type="text"
            placeholder="جستجو در عنوان، موضوع یا برچسب مقاله…"
            aria-label="جستجوی مقالات"
          />
        </div>
      </div>
    </div>

    <section class="articles-list-section">
      <div class="list-head fade-in">
        <span class="result-count">
          {{ filtered.length }} مقاله
          <template v-if="query.trim()"> برای «{{ query.trim() }}»</template>
        </span>
      </div>

      <div v-if="filtered.length" class="articles-grid fade-in">
        <RouterLink
          v-for="art in filtered"
          :key="art.slug"
          :to="`/articles/${art.slug}`"
          class="article-card"
        >
          <div class="card-image">
            <img :src="art.image" :alt="art.title" loading="lazy" />
            <span class="card-category">{{ art.category }}</span>
          </div>
          <div class="card-body">
            <div class="card-meta">
              <span>{{ art.date }}</span>
              <span class="meta-dot">•</span>
              <span>{{ art.readTime }}</span>
            </div>
            <h3>{{ art.title }}</h3>
            <p>{{ art.summary }}</p>
            <span class="card-link">مطالعهٔ مقاله ←</span>
          </div>
        </RouterLink>
      </div>

      <div v-else class="empty-state fade-in">
        <span>🔍</span>
        <h3>مقاله‌ای با این جستجو پیدا نشد</h3>
        <p>عبارت دیگری را امتحان کنید یا برچسب‌ها را بررسی کنید.</p>
        <button class="btn-outline" @click="query = ''">پاک‌کردن جستجو</button>
      </div>
    </section>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { searchArticles } from '@/data/articles.js'
import { useSeo, breadcrumbSchema } from '@/composables/useSeo'

const query = ref('')
const filtered = computed(() => searchArticles(query.value))

useSeo({
  title: 'مقالات و راهنمای سلامت پا',
  description: 'مجلهٔ ارتوز®: مقالات تخصصی دربارهٔ سلامت پا، صافی کف پا، انتخاب کفی طبی مناسب و فناوری اسکن سه‌بعدی پا.',
  keywords: 'مقالات سلامت پا, کفی طبی, صافی کف پا, اسکن سه بعدی پا, راهنمای کفی',
  path: 'articles',
  structuredData: breadcrumbSchema([
    { name: 'صفحه اصلی', path: '/' },
    { name: 'مقالات',    path: '/articles' },
  ]),
})
</script>

<style scoped>
.articles-page { padding-top: 80px; }

.articles-hero {
  min-height: 50vh; display: flex; align-items: center;
  justify-content: center; position: relative; overflow: hidden;
  text-align: center; padding: 100px 6% 60px;
}

.hero-bg {
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse 70% 60% at 50% 40%, rgba(59,130,246,.18) 0%, transparent 70%),
    linear-gradient(160deg, #0a0f1e 0%, #0d1a35 50%, #0a0f1e 100%);
}

.hero-grid {
  position: absolute; inset: 0; opacity: .05;
  background-image:
    linear-gradient(var(--border) 1px, transparent 1px),
    linear-gradient(90deg, var(--border) 1px, transparent 1px);
  background-size: 60px 60px;
}

.hero-content { position: relative; z-index: 2; max-width: 720px; display: flex; flex-direction: column; align-items: center; }

.hero-content h1 {
  font-size: clamp(2rem, 5vw, 3.2rem); font-weight: 900; color: #fff;
  margin: 16px 0 20px; line-height: 1.2;
}
.hero-content h1 em { font-style: normal; color: var(--accent); }
.hero-content > p { color: var(--muted); font-size: 1.05rem; margin-bottom: 32px; }

.search-box {
  display: flex; align-items: center; gap: 12px;
  width: 100%; max-width: 480px;
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: 50px; padding: 14px 22px;
  transition: border-color .2s, box-shadow .2s;
}
.search-box:focus-within { border-color: var(--accent); box-shadow: 0 0 0 4px var(--accent-glow); }
.search-icon { width: 20px; height: 20px; color: var(--muted); flex-shrink: 0; }
.search-box input {
  flex: 1; background: none; border: none; outline: none;
  font-family: inherit; font-size: .95rem; color: #fff;
}
.search-box input::placeholder { color: var(--muted); }

.articles-list-section { padding: 24px 6% 100px; background: var(--dark); }

.list-head { max-width: 1280px; margin: 0 auto 28px; }
.result-count { font-size: .9rem; color: var(--muted); }

.articles-grid {
  max-width: 1280px; margin: 0 auto;
  display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 28px;
}

.article-card {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: var(--radius); overflow: hidden;
  text-decoration: none; color: inherit;
  display: flex; flex-direction: column;
  transition: transform .3s, box-shadow .3s, border-color .3s;
}
.article-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 24px 60px rgba(59,130,246,.15);
  border-color: rgba(59,130,246,.5);
}

.card-image { position: relative; aspect-ratio: 16 / 9; overflow: hidden; background: var(--dark3); }
.card-image img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .4s; }
.article-card:hover .card-image img { transform: scale(1.05); }

.card-category {
  position: absolute; top: 14px; right: 14px;
  background: rgba(10,15,30,.75); backdrop-filter: blur(6px);
  color: #fff; font-size: .72rem; font-weight: 700;
  padding: 4px 14px; border-radius: 50px; border: 1px solid rgba(255,255,255,.15);
}

.card-body { padding: 22px 24px 26px; display: flex; flex-direction: column; gap: 10px; flex: 1; }

.card-meta { display: flex; align-items: center; gap: 8px; font-size: .78rem; color: var(--muted); }
.meta-dot { opacity: .5; }

.article-card h3 { font-size: 1.08rem; font-weight: 800; color: #fff; line-height: 1.5; }
.article-card p { font-size: .87rem; color: var(--muted); line-height: 1.7; flex: 1; }

.card-link { font-size: .8rem; color: var(--accent2); font-weight: 600; transition: opacity .2s; }
.article-card:hover .card-link { opacity: .8; }

.empty-state {
  max-width: 1280px; margin: 60px auto; text-align: center;
  display: flex; flex-direction: column; align-items: center; gap: 10px;
}
.empty-state span { font-size: 2.6rem; }
.empty-state h3 { color: #fff; }
.empty-state p { color: var(--muted); font-size: .9rem; margin-bottom: 12px; }

.btn-outline {
  background: transparent; color: var(--text); border: 1px solid var(--border);
  padding: 11px 28px; border-radius: 50px; font-family: inherit;
  font-size: .9rem; font-weight: 600; cursor: pointer;
  transition: border-color .2s, color .2s;
}
.btn-outline:hover { border-color: var(--accent2); color: #fff; }
</style>
