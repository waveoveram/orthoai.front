<template>
  <article v-if="condition" class="condition-page" :style="{ '--accent-c': condition.color }">

    <div class="condition-hero fade-in">
      <div class="hero-bg" />
      <div class="hero-content">
        <nav class="breadcrumb" aria-label="مسیر">
          <RouterLink to="/">صفحه اصلی</RouterLink>
          <span>/</span>
          <RouterLink to="/conditions">مشکلات پا</RouterLink>
          <span>/</span>
          <span class="current">{{ condition.category }}</span>
        </nav>
        <span class="section-tag">{{ condition.icon }} {{ condition.category }}</span>
        <h1>{{ condition.title }}</h1>
        <p class="tagline">{{ condition.tagline }}</p>
        <span v-if="condition.prevalence" class="prevalence-chip">📊 {{ condition.prevalence }}</span>
      </div>
    </div>

    <div class="cover-wrap fade-in">
      <img class="cover-img" :src="condition.image" :alt="condition.title" />
    </div>

    <div class="intro-wrap fade-in">
      <p class="intro-text">{{ condition.summary }}</p>
    </div>

    <!-- علائم -->
    <section class="content-section fade-in">
      <div class="section-head">
        <span class="section-tag">۱. شناخت مشکل</span>
        <h2>علائم و نشانه‌هایی که نباید نادیده بگیرید</h2>
      </div>
      <div class="info-grid">
        <div v-for="s in condition.symptoms" :key="s.title" class="info-card">
          <span class="info-bullet">⚠️</span>
          <div>
            <h4>{{ s.title }}</h4>
            <p>{{ s.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- علت‌ها -->
    <section class="content-section alt fade-in">
      <div class="section-head">
        <span class="section-tag">۲. علت‌یابی</span>
        <h2>چرا این مشکل پیش می‌آید؟</h2>
      </div>
      <div class="info-grid">
        <div v-for="c in condition.causes" :key="c.title" class="info-card">
          <span class="info-bullet cause">🔍</span>
          <div>
            <h4>{{ c.title }}</h4>
            <p>{{ c.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- راه‌حل -->
    <section class="solution-section fade-in">
      <div class="section-head center">
        <span class="section-tag solution">۳. راه‌حل ارتوز®</span>
        <h2>کفی طبی سفارشی چگونه به شما کمک می‌کند؟</h2>
        <p class="solution-intro">{{ condition.solution.intro }}</p>
      </div>
      <div class="solution-grid">
        <div v-for="p in condition.solution.points" :key="p.title" class="solution-card">
          <span class="solution-icon">{{ p.icon }}</span>
          <h4>{{ p.title }}</h4>
          <p>{{ p.desc }}</p>
        </div>
      </div>
    </section>

    <!-- یادداشت پزشکی (در صورت وجود) -->
    <div v-if="condition.note" class="note-wrap fade-in">
      <div class="note-card">
        <span class="note-icon">🩺</span>
        <div>
          <strong>یک نکتهٔ مهم</strong>
          <p>{{ condition.note }}</p>
        </div>
      </div>
    </div>

    <!-- سوالات متداول -->
    <section v-if="condition.faq?.length" class="faq-section fade-in">
      <div class="section-head">
        <span class="section-tag">سوالات پرتکرار</span>
        <h2>پرسش‌های رایج دربارهٔ {{ condition.title }}</h2>
      </div>
      <div class="faq-list">
        <details v-for="f in condition.faq" :key="f.q" class="faq-item">
          <summary>{{ f.q }}</summary>
          <p>{{ f.a }}</p>
        </details>
      </div>
    </section>

    <!-- مقالات / مشکلات مرتبط -->
    <section v-if="related.length" class="related-section fade-in">
      <div class="section-head">
        <span class="section-tag">مطالعهٔ بیشتر</span>
        <h2>مشکلات مرتبط</h2>
      </div>
      <div class="related-grid">
        <RouterLink
          v-for="cond in related"
          :key="cond.slug"
          :to="`/conditions/${cond.slug}`"
          class="related-card"
          :style="{ '--accent-c': cond.color }"
        >
          <div class="related-image">
            <img :src="cond.image" :alt="cond.title" loading="lazy" />
          </div>
          <div class="related-body">
            <span class="related-category">{{ cond.category }}</span>
            <h3>{{ cond.title }}</h3>
            <span class="card-link">مشاهدهٔ علائم و راه‌حل ←</span>
          </div>
        </RouterLink>
      </div>
    </section>

    <section class="condition-cta fade-in">
      <h2>آمادهٔ شروع راه‌حل اختصاصی برای پای خودتان هستید؟</h2>
      <p>با اسکن سه‌بعدی پا و تأیید متخصص ارتوپدی، کفی‌ای دریافت کنید که دقیقاً متناسب با مشکل و ساختار پای شماست.</p>
      <div class="cta-btns">
        <RouterLink to="/services/custom-insole" class="btn-primary">مشاهدهٔ کفی طبی سفارشی</RouterLink>
        <RouterLink to="/auth" class="btn-outline">دریافت مشاورهٔ رایگان</RouterLink>
      </div>
    </section>

  </article>

  <div v-else class="not-found fade-in">
    <span>🔍</span>
    <h2>این مشکل در فهرست ما پیدا نشد</h2>
    <RouterLink to="/conditions" class="btn-primary">بازگشت به فهرست مشکلات</RouterLink>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { getCondition, getRelatedConditions } from '@/data/conditions.js'
import { useSeo, medicalConditionSchema, breadcrumbSchema } from '@/composables/useSeo'

const route = useRoute()

const condition = computed(() => getCondition(route.params.slug))
const related   = computed(() => condition.value ? getRelatedConditions(condition.value.slug) : [])

function applySeo(cond) {
  if (!cond) return
  useSeo({
    title:       cond.title,
    description: cond.summary,
    keywords:    cond.tags.join(', '),
    image:       cond.image,
    type:        'article',
    path:        `conditions/${cond.slug}`,
    structuredData: [
      medicalConditionSchema(cond),
      breadcrumbSchema([
        { name: 'صفحه اصلی', path: '/' },
        { name: 'مشکلات پا', path: '/conditions' },
        { name: cond.title,  path: `/conditions/${cond.slug}` },
      ]),
    ],
  })
}

watch(condition, (cond) => { if (cond) applySeo(cond) }, { immediate: true })
</script>

<style scoped>
.condition-page { padding-top: 80px; }

.condition-hero {
  position: relative; overflow: hidden;
  padding: 56px 8% 36px; text-align: center;
}
.hero-bg {
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse 60% 80% at 50% 20%, color-mix(in srgb, var(--accent-c) 18%, transparent) 0%, transparent 60%),
    linear-gradient(135deg, #0a0f1e 0%, #0d1a35 100%);
}
.hero-content { position: relative; z-index: 2; max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; align-items: center; }

.breadcrumb {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: center;
  font-size: .82rem; color: var(--muted); margin-bottom: 18px;
}
.breadcrumb a { color: var(--muted); text-decoration: none; transition: color .2s; }
.breadcrumb a:hover { color: var(--accent-c); }
.breadcrumb .current { color: var(--text); }

.condition-hero h1 {
  font-size: clamp(1.7rem, 4.2vw, 2.5rem); font-weight: 900; color: #fff;
  line-height: 1.35; margin: 14px 0 12px;
}
.tagline { color: var(--muted); font-size: 1rem; margin-bottom: 16px; max-width: 580px; }

.prevalence-chip {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: .8rem; color: var(--text);
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: 50px; padding: 8px 18px;
}

.cover-wrap { max-width: 1000px; margin: 0 auto; padding: 0 8% 8px; }
.cover-img {
  width: 100%; aspect-ratio: 16/8; object-fit: cover;
  border-radius: var(--radius); border: 1px solid var(--border); display: block;
}

.intro-wrap { max-width: 760px; margin: 36px auto 0; padding: 0 8%; text-align: center; }
.intro-text { font-size: 1.08rem; line-height: 2; color: var(--text); }

/* ── Sections ── */
.content-section { max-width: 1100px; margin: 0 auto; padding: 64px 8% 20px; }
.content-section.alt { background: var(--dark2); max-width: none; padding-inline: 0; }
.content-section.alt > * { max-width: 1100px; margin-inline: auto; padding-inline: 8%; }

.section-head { margin-bottom: 36px; max-width: 720px; }
.section-head.center { margin-inline: auto; text-align: center; }
.section-head h2 { font-size: clamp(1.4rem, 3vw, 1.9rem); font-weight: 800; color: #fff; margin-top: 10px; line-height: 1.4; }
.section-tag.solution { color: var(--accent-c); border-color: color-mix(in srgb, var(--accent-c) 40%, transparent); background: color-mix(in srgb, var(--accent-c) 12%, transparent); }
.solution-intro { color: var(--muted); margin-top: 14px; font-size: 1rem; line-height: 1.9; max-width: 640px; margin-inline: auto; }

.info-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;
}
.info-card {
  display: flex; gap: 16px; align-items: flex-start;
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: 14px; padding: 20px;
}
.info-bullet {
  flex-shrink: 0; width: 38px; height: 38px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center; font-size: 1.1rem;
  background: rgba(244, 63, 94, .12); border: 1px solid rgba(244, 63, 94, .25);
}
.info-bullet.cause { background: rgba(148, 163, 184, .12); border-color: var(--border); }
.info-card h4 { font-size: .98rem; font-weight: 700; color: #fff; margin-bottom: 6px; line-height: 1.5; }
.info-card p { font-size: .87rem; color: var(--muted); line-height: 1.8; margin: 0; }

/* ── Solution ── */
.solution-section { padding: 70px 8%; max-width: 1180px; margin: 0 auto; }
.solution-grid {
  margin-top: 40px; display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 22px;
}
.solution-card {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 28px 24px; text-align: center;
  transition: transform .25s, border-color .25s;
}
.solution-card:hover { transform: translateY(-6px); border-color: var(--accent-c); }
.solution-icon {
  display: inline-flex; align-items: center; justify-content: center;
  width: 56px; height: 56px; border-radius: 16px; font-size: 1.6rem; margin-bottom: 16px;
  background: color-mix(in srgb, var(--accent-c) 16%, transparent);
  border: 1px solid color-mix(in srgb, var(--accent-c) 35%, transparent);
}
.solution-card h4 { font-size: 1rem; font-weight: 800; color: #fff; margin-bottom: 8px; }
.solution-card p { font-size: .85rem; color: var(--muted); line-height: 1.8; }

/* ── Note ── */
.note-wrap { max-width: 1000px; margin: 10px auto 0; padding: 0 8%; }
.note-card {
  display: flex; gap: 16px; align-items: flex-start;
  background: rgba(245, 158, 11, .07); border: 1px solid rgba(245, 158, 11, .3);
  border-radius: 14px; padding: 22px 24px;
}
.note-icon { font-size: 1.5rem; flex-shrink: 0; }
.note-card strong { display: block; color: #fff; margin-bottom: 6px; font-size: .95rem; }
.note-card p { color: var(--muted); font-size: .88rem; line-height: 1.9; margin: 0; }

/* ── FAQ ── */
.faq-section { max-width: 880px; margin: 0 auto; padding: 70px 8% 20px; }
.faq-list { display: flex; flex-direction: column; gap: 12px; }
.faq-item {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: 14px; padding: 18px 22px; cursor: pointer;
}
.faq-item summary {
  font-size: .96rem; font-weight: 700; color: #fff;
  list-style: none; display: flex; align-items: center; justify-content: space-between;
}
.faq-item summary::-webkit-details-marker { display: none; }
.faq-item summary::after { content: '+'; color: var(--accent-c); font-size: 1.3rem; font-weight: 400; margin-inline-start: 12px; }
.faq-item[open] summary::after { content: '−'; }
.faq-item p { margin: 14px 0 0; color: var(--muted); font-size: .88rem; line-height: 1.9; }

/* ── Related ── */
.related-section { max-width: 1100px; margin: 0 auto; padding: 70px 8% 30px; }
.related-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 22px; }
.related-card {
  display: flex; flex-direction: column;
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: var(--radius); overflow: hidden;
  text-decoration: none; color: inherit;
  transition: transform .3s, border-color .3s;
}
.related-card:hover { transform: translateY(-6px); border-color: var(--accent-c); }
.related-image { aspect-ratio: 16/9; overflow: hidden; background: var(--dark3); }
.related-image img { width: 100%; height: 100%; object-fit: cover; display: block; }
.related-body { padding: 18px 20px 22px; display: flex; flex-direction: column; gap: 8px; }
.related-category { font-size: .72rem; color: var(--accent-c); font-weight: 700; }
.related-card h3 { font-size: .98rem; font-weight: 700; color: #fff; line-height: 1.5; }
.card-link { font-size: .78rem; color: var(--muted); }

/* ── CTA ── */
.condition-cta {
  padding: 90px 8%; background: var(--dark2); text-align: center; margin-top: 30px;
}
.condition-cta h2 { margin-bottom: 14px; max-width: 640px; margin-inline: auto; }
.condition-cta p  { color: var(--muted); margin-bottom: 32px; max-width: 560px; margin-inline: auto; }
.cta-btns { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }

/* ── Buttons ── */
.btn-primary {
  display: inline-block; background: var(--accent); color: #fff; border: none;
  padding: 12px 28px; border-radius: 50px; font-family: inherit;
  font-size: .9rem; font-weight: 700; text-decoration: none; text-align: center;
  box-shadow: 0 0 30px var(--accent-glow); transition: transform .2s, box-shadow .2s;
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 0 50px var(--accent-glow); }
.btn-outline {
  background: transparent; color: var(--text); border: 1px solid var(--border);
  padding: 12px 28px; border-radius: 50px; font-family: inherit;
  font-size: .9rem; font-weight: 600; text-decoration: none; display: inline-block;
  transition: border-color .2s, color .2s;
}
.btn-outline:hover { border-color: var(--accent-c); color: #fff; }

.not-found { padding-top: 180px; padding-bottom: 100px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 16px; }
.not-found span { font-size: 3rem; }
.not-found h2   { color: #fff; }
</style>
