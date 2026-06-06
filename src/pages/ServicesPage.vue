<template>
  <div class="services-page">

    <div class="services-hero fade-in">
      <div class="hero-bg" />
      <div class="hero-grid" />
      <div class="hero-content">
        <span class="section-tag">خدمات ما</span>
        <h1>راه‌حل کامل برای<br /><em>سلامت پای شما</em></h1>
        <p>از اسکن دیجیتال تا تحویل کفی طبی سفارشی — همه چیز در یک پلتفرم هوشمند.</p>
      </div>
    </div>

    <section class="services-grid-section">
      <div class="services-grid fade-in">
        <RouterLink
          v-for="svc in services"
          :key="svc.slug"
          :to="`/services/${svc.slug}`"
          class="service-card"
        >
          <div class="card-icon">{{ svc.icon }}</div>
          <div class="card-badge" v-if="svc.badge">{{ svc.badge }}</div>
          <h3>{{ svc.title }}</h3>
          <p>{{ svc.summary }}</p>
          <ul class="card-features">
            <li v-for="f in svc.bullets" :key="f">{{ f }}</li>
          </ul>
          <div class="card-footer">
            <span class="card-price">از {{ svc.price }}</span>
            <span class="card-link">مشاهده جزئیات ←</span>
          </div>
        </RouterLink>
      </div>
    </section>

    <section class="process-strip fade-in">
      <div class="strip-inner">
        <div v-for="(step, i) in process" :key="step.label" class="strip-step">
          <div class="strip-num">{{ i + 1 }}</div>
          <span>{{ step.label }}</span>
          <div v-if="i < process.length - 1" class="strip-arrow">←</div>
        </div>
      </div>
    </section>

    <section class="services-cta fade-in">
      <h2>مطمئن نیستی کدام خدمت مناسب توست؟</h2>
      <p>با تیم متخصص ما مشورت کن — کاملاً رایگان و بدون تعهد.</p>
      <RouterLink to="/auth" class="btn-primary">شروع کن</RouterLink>
    </section>

  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import { activeServices as services } from '@/data/services.js'
import { useSeo, breadcrumbSchema } from '@/composables/useSeo'

useSeo({
  title: 'خدمات کفی طبی — کفی سفارشی، اسکن پا، کفی ورزشی',
  description: 'خدمات تخصصی ارتوز®: ساخت کفی طبی سفارشی، اسکن سه‌بعدی پا با موبایل، کفی ورزشی کربن‌فایبر.',
  keywords: 'خدمات کفی طبی, ساخت کفی پا, کفی سفارشی, اسکن پا آنلاین, کفی ورزشی حرفه‌ای',
  path: 'services',
  structuredData: breadcrumbSchema([
    { name: 'صفحه اصلی', path: '/' },
    { name: 'خدمات', path: '/services' },
  ]),
})

const process = [
  { label: 'تکمیل پرسشنامه' },
  { label: 'اسکن پا' },
  { label: 'تحلیل AI' },
  { label: 'تولید کفی' },
  { label: 'تحویل درب' },
]
</script>

<style scoped>
.services-page { padding-top: 80px; }

.services-hero {
  min-height: 55vh; display: flex; align-items: center;
  justify-content: center; position: relative; overflow: hidden;
  text-align: center; padding: 100px 6% 80px;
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

.hero-content { position: relative; z-index: 2; max-width: 700px; }

.hero-content h1 {
  font-size: clamp(2rem, 5vw, 3.2rem); font-weight: 900; color: #fff;
  margin: 16px 0 20px; line-height: 1.2;
}

.hero-content h1 em { font-style: normal; color: var(--accent); }
.hero-content > p { color: var(--muted); font-size: 1.05rem; }

.services-grid-section { padding: 80px 6%; background: var(--dark); }

.services-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 28px;
}

.service-card {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 36px 28px;
  text-decoration: none; color: inherit;
  display: flex; flex-direction: column; gap: 12px;
  position: relative; transition: transform .3s, box-shadow .3s, border-color .3s;
}

.service-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 24px 60px rgba(59,130,246,.15);
  border-color: rgba(59,130,246,.5);
}

.card-icon { font-size: 2.4rem; }

.card-badge {
  position: absolute; top: 20px; left: 20px;
  background: var(--accent); color: #fff;
  font-size: .7rem; font-weight: 700; padding: 3px 10px; border-radius: 50px;
}

.service-card h3 { font-size: 1.2rem; font-weight: 800; color: #fff; }
.service-card > p { font-size: .9rem; color: var(--muted); line-height: 1.7; }

.card-features {
  list-style: none; display: flex; flex-direction: column; gap: 7px; margin-top: 4px; flex: 1;
}

.card-features li {
  font-size: .85rem; color: var(--text); display: flex; align-items: center; gap: 8px;
}

.card-features li::before { content: '✓'; color: var(--accent); font-weight: 700; flex-shrink: 0; }

.card-footer {
  display: flex; justify-content: space-between; align-items: center;
  padding-top: 16px; border-top: 1px solid var(--border); margin-top: 8px;
}

.card-price { font-size: .85rem; font-weight: 700; color: var(--accent2); }
.card-link  { font-size: .8rem; color: var(--muted); transition: color .2s; }
.service-card:hover .card-link { color: var(--accent2); }

.process-strip { background: var(--dark3); padding: 48px 6%; }

.strip-inner {
  display: flex; align-items: center; justify-content: center;
  gap: 0; flex-wrap: wrap;
}

.strip-step {
  display: flex; align-items: center; gap: 12px;
  color: var(--muted); font-size: .9rem; font-weight: 500;
}

.strip-num {
  width: 36px; height: 36px; border-radius: 50%;
  background: linear-gradient(135deg, var(--accent), #1d4ed8);
  display: flex; align-items: center; justify-content: center;
  font-size: .85rem; font-weight: 800; color: #fff;
  box-shadow: 0 0 16px var(--accent-glow); flex-shrink: 0;
}

.strip-arrow { color: var(--accent); font-size: 1.2rem; margin: 0 16px; opacity: .5; }

.services-cta {
  padding: 100px 6%; background: var(--dark2); text-align: center;
}

.services-cta h2 { margin-bottom: 16px; }
.services-cta p  { color: var(--muted); margin-bottom: 36px; }

.btn-primary {
  display: inline-block; background: var(--accent); color: #fff;
  border: none; padding: 15px 40px; border-radius: 50px; font-family: inherit;
  font-size: 1rem; font-weight: 700; text-decoration: none;
  box-shadow: 0 0 40px var(--accent-glow); transition: transform .2s, box-shadow .2s;
}
.btn-primary:hover { transform: translateY(-3px); box-shadow: 0 0 60px var(--accent-glow); }
</style>
