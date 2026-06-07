<template>
  <div class="conditions-page">

    <div class="conditions-hero fade-in">
      <div class="hero-bg" />
      <div class="hero-grid" />
      <div class="hero-content">
        <span class="section-tag">راهنمای مشکلات پا</span>
        <h1>مشکل پای شما<br /><em>چیست — و چه راه‌حلی دارد؟</em></h1>
        <p>هر مشکل رایج پا را بشناسید: علائم هشداردهنده، علت‌های شایع و این‌که کفی طبی سفارشی ارتوز® دقیقاً چگونه به آن کمک می‌کند.</p>

        <div class="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" class="search-icon">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            v-model="query"
            type="text"
            placeholder="جستجو در نام مشکل، علائم یا برچسب…"
            aria-label="جستجوی مشکلات پا"
          />
        </div>
      </div>
    </div>

    <section class="conditions-list-section">
      <div class="list-head fade-in">
        <span class="result-count">
          {{ filtered.length }} مشکل
          <template v-if="query.trim()"> برای «{{ query.trim() }}»</template>
        </span>
      </div>

      <div v-if="filtered.length" class="conditions-grid fade-in">
        <RouterLink
          v-for="cond in filtered"
          :key="cond.slug"
          :to="`/conditions/${cond.slug}`"
          class="condition-card"
          :style="{ '--accent-c': cond.color }"
        >
          <div class="card-image">
            <img :src="cond.image" :alt="cond.title" loading="lazy" />
            <span class="card-category">{{ cond.category }}</span>
          </div>
          <div class="card-body">
            <span class="card-icon">{{ cond.icon }}</span>
            <h3>{{ cond.title }}</h3>
            <p>{{ cond.summary }}</p>
            <div class="card-foot">
              <span class="card-link">مشاهدهٔ علائم و راه‌حل ←</span>
            </div>
          </div>
        </RouterLink>
      </div>

      <div v-else class="empty-state fade-in">
        <span>🔍</span>
        <h3>مشکلی با این جستجو پیدا نشد</h3>
        <p>عبارت دیگری را امتحان کنید یا فهرست کامل را مرور کنید.</p>
        <button class="btn-outline" @click="query = ''">پاک‌کردن جستجو</button>
      </div>
    </section>

    <section class="conditions-cta fade-in">
      <h2>مشکلتان را در فهرست پیدا نکردید؟</h2>
      <p>با مشاورهٔ رایگان کارشناسان ارتوز®، مشکل پای خود را شرح دهید تا مناسب‌ترین راه‌حل را پیشنهاد دهیم.</p>
      <div class="cta-btns">
        <RouterLink to="/auth" class="btn-primary">مشاورهٔ رایگان</RouterLink>
        <RouterLink to="/services" class="btn-outline">مشاهدهٔ خدمات</RouterLink>
      </div>
    </section>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { searchConditions } from '@/data/conditions.js'
import { useSeo, breadcrumbSchema } from '@/composables/useSeo'

const query = ref('')
const filtered = computed(() => searchConditions(query.value))

useSeo({
  title: 'مشکلات شایع پا و راه‌حل آن‌ها',
  description: 'راهنمای مشکلات شایع پا — صافی کف پا، خار پاشنه، پای دیابتی و... — همراه با علائم، علت‌ها و این‌که کفی طبی سفارشی ارتوز® چگونه به هر کدام کمک می‌کند.',
  keywords: 'مشکلات پا, صافی کف پا, خار پاشنه, پلانتار فاشئیت, پای دیابتی, درمان درد پا, کفی طبی',
  path: 'conditions',
  structuredData: breadcrumbSchema([
    { name: 'صفحه اصلی', path: '/' },
    { name: 'مشکلات پا', path: '/conditions' },
  ]),
})
</script>

<style scoped>
.conditions-page { padding-top: 80px; }

.conditions-hero {
  min-height: 50vh; display: flex; align-items: center;
  justify-content: center; position: relative; overflow: hidden;
  text-align: center; padding: 100px 6% 60px;
}

.hero-bg {
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse 70% 60% at 50% 40%, rgba(14,165,233,.18) 0%, transparent 70%),
    linear-gradient(160deg, #0a0f1e 0%, #0d1a35 50%, #0a0f1e 100%);
}

.hero-grid {
  position: absolute; inset: 0; opacity: .05;
  background-image:
    linear-gradient(var(--border) 1px, transparent 1px),
    linear-gradient(90deg, var(--border) 1px, transparent 1px);
  background-size: 60px 60px;
}

.hero-content { position: relative; z-index: 2; max-width: 760px; display: flex; flex-direction: column; align-items: center; }

.hero-content h1 {
  font-size: clamp(2rem, 5vw, 3.2rem); font-weight: 900; color: #fff;
  margin: 16px 0 20px; line-height: 1.25;
}
.hero-content h1 em { font-style: normal; color: var(--accent2); }
.hero-content > p { color: var(--muted); font-size: 1.05rem; margin-bottom: 32px; max-width: 620px; }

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

.conditions-list-section { padding: 24px 6% 80px; background: var(--dark); }

.list-head { max-width: 1280px; margin: 0 auto 28px; }
.result-count { font-size: .9rem; color: var(--muted); }

.conditions-grid {
  max-width: 1280px; margin: 0 auto;
  display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 28px;
}

.condition-card {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: var(--radius); overflow: hidden;
  text-decoration: none; color: inherit;
  display: flex; flex-direction: column;
  transition: transform .3s, box-shadow .3s, border-color .3s;
}
.condition-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 24px 60px rgba(0,0,0,.25);
  border-color: var(--accent-c, var(--accent2));
}

.card-image { position: relative; aspect-ratio: 16 / 9; overflow: hidden; background: var(--dark3); }
.card-image img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .4s; }
.condition-card:hover .card-image img { transform: scale(1.05); }

.card-category {
  position: absolute; top: 14px; right: 14px;
  background: rgba(10,15,30,.75); backdrop-filter: blur(6px);
  color: #fff; font-size: .72rem; font-weight: 700;
  padding: 4px 14px; border-radius: 50px; border: 1px solid rgba(255,255,255,.15);
}

.card-body { padding: 22px 24px 26px; display: flex; flex-direction: column; gap: 8px; flex: 1; position: relative; }
.card-icon {
  position: absolute; top: -34px; left: 24px;
  width: 52px; height: 52px; border-radius: 16px;
  background: var(--card-bg); border: 1px solid var(--border);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.5rem; box-shadow: 0 10px 30px rgba(0,0,0,.3);
}

.condition-card h3 { font-size: 1.08rem; font-weight: 800; color: #fff; line-height: 1.5; margin-top: 6px; }
.condition-card p { font-size: .87rem; color: var(--muted); line-height: 1.7; flex: 1; }

.card-foot { margin-top: 6px; }
.card-link { font-size: .8rem; color: var(--accent-c, var(--accent2)); font-weight: 600; transition: opacity .2s; }
.condition-card:hover .card-link { opacity: .8; }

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
  font-size: .9rem; font-weight: 600; cursor: pointer; text-decoration: none;
  display: inline-block; transition: border-color .2s, color .2s;
}
.btn-outline:hover { border-color: var(--accent2); color: #fff; }

.btn-primary {
  display: inline-block; background: var(--accent); color: #fff; border: none;
  padding: 12px 28px; border-radius: 50px; font-family: inherit;
  font-size: .9rem; font-weight: 700; text-decoration: none; text-align: center;
  box-shadow: 0 0 30px var(--accent-glow); transition: transform .2s, box-shadow .2s;
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 0 50px var(--accent-glow); }

.conditions-cta {
  padding: 90px 6%; background: var(--dark2); text-align: center;
}
.conditions-cta h2 { margin-bottom: 14px; }
.conditions-cta p  { color: var(--muted); margin-bottom: 32px; max-width: 560px; margin-inline: auto; }
.cta-btns { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }
</style>
