<template>
  <div v-if="service" class="detail-page">

    <div class="detail-hero fade-in" :style="`--svc-color: ${service.color}`">
      <div class="hero-bg" />
      <div class="hero-content">
        <span class="svc-icon">{{ service.icon }}</span>
        <div class="hero-badge" v-if="service.badge">{{ service.badge }}</div>
        <span class="section-tag">خدمات ارتوز®</span>
        <h1>{{ service.title }}</h1>
        <p class="hero-tagline">{{ service.tagline }}</p>
        <p class="hero-desc">{{ service.heroDesc }}</p>
        <div class="hero-ctas">
          <RouterLink to="/auth" class="btn-primary">شروع کن — همین حالا</RouterLink>
          <a class="btn-outline" href="#plans">مشاهده قیمت‌ها</a>
        </div>
        <div class="hero-price-chip">
          <span class="price-label">شروع از</span>
          <span class="price-val">{{ service.price }}</span>
          <span class="price-desc">{{ service.priceDesc }}</span>
        </div>
      </div>
    </div>

    <section class="benefits-section">
      <div class="fade-in section-head">
        <span class="section-tag">چرا این خدمت؟</span>
        <h2>مزایایی که تفاوت ایجاد می‌کنند</h2>
      </div>
      <div class="benefits-grid fade-in">
        <div v-for="b in service.benefits" :key="b.title" class="benefit-card">
          <div class="benefit-icon">{{ b.icon }}</div>
          <h3>{{ b.title }}</h3>
          <p>{{ b.desc }}</p>
        </div>
      </div>
    </section>

    <section class="usecases-section fade-in">
      <div class="section-head">
        <span class="section-tag">کاربردها</span>
        <h2>چه کسانی بیشترین فایده را می‌برند؟</h2>
      </div>
      <div class="usecases-grid">
        <div v-for="u in service.useCases" :key="u" class="usecase-item">
          <span class="usecase-check">✓</span>
          <span>{{ u }}</span>
        </div>
      </div>
    </section>

    <section class="process-section">
      <div class="fade-in section-head">
        <span class="section-tag">فرآیند</span>
        <h2>گام‌به‌گام تا نتیجه</h2>
      </div>
      <div class="process-steps fade-in">
        <div v-for="(p, i) in service.process" :key="p.step" class="p-step">
          <div class="p-connector" v-if="i > 0" />
          <div class="p-circle">{{ p.step }}</div>
          <div class="p-body">
            <h4>{{ p.title }}</h4>
            <p>{{ p.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <section id="plans" class="plans-section">
      <div class="fade-in section-head" style="text-align:center">
        <span class="section-tag">قیمت‌گذاری</span>
        <h2>پلن مناسب خود را انتخاب کن</h2>
      </div>
      <div class="plans-grid fade-in">
        <div
          v-for="plan in service.plans"
          :key="plan.name"
          class="plan-card"
          :class="{ popular: plan.popular }"
        >
          <div v-if="plan.popular" class="popular-badge">پیشنهاد ما</div>
          <div class="plan-name">{{ plan.name }}</div>
          <div class="plan-price">{{ plan.price }}<small> هزار تومان</small></div>
          <ul class="plan-features">
            <li v-for="f in plan.features" :key="f">{{ f }}</li>
          </ul>
          <RouterLink
            to="/auth"
            class="plan-btn"
            :class="plan.popular ? 'plan-btn-filled' : 'plan-btn-outline'"
          >
            انتخاب این پلن
          </RouterLink>
        </div>
      </div>
    </section>

    <section class="faq-section">
      <div class="fade-in section-head">
        <span class="section-tag">سوالات متداول</span>
        <h2>پاسخ سوال‌های رایج</h2>
      </div>
      <div class="faq-list fade-in">
        <div v-for="item in service.faq" :key="item.q" class="faq-item" :class="{ open: openFaq === item.q }">
          <button class="faq-q" @click="openFaq = openFaq === item.q ? null : item.q">
            <span>{{ item.q }}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="chevron">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          <Transition name="slide">
            <div v-if="openFaq === item.q" class="faq-a">{{ item.a }}</div>
          </Transition>
        </div>
      </div>
    </section>

    <section class="detail-cta fade-in">
      <h2>آماده‌ای شروع کنی؟</h2>
      <p>اولین مشاوره رایگان است. بدون ریسک، بدون تعهد.</p>
      <div class="cta-btns">
        <RouterLink to="/auth" class="btn-primary">ثبت سفارش</RouterLink>
        <RouterLink to="/services" class="btn-outline">سایر خدمات</RouterLink>
      </div>
    </section>

  </div>

  <div v-else class="not-found fade-in">
    <span>🔍</span>
    <h2>خدمت مورد نظر پیدا نشد</h2>
    <RouterLink to="/services" class="btn-primary">بازگشت به خدمات</RouterLink>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { getService } from '@/data/services.js'
import { useSeo, productSchema, breadcrumbSchema, faqSchema } from '@/composables/useSeo'

const route   = useRoute()
const openFaq = ref(null)

const service = computed(() => getService(route.params.slug))

function applySeo(svc) {
  if (!svc) return
  const slugKeywords = {
    'custom-insole':  'کفی طبی سفارشی, ساخت کفی پا, کفی ارتوپدی سفارشی, اسکن پا',
    '3d-scan':        'اسکن سه بعدی پا, اسکن پا با موبایل, اندازه گیری پا',
    'sports-insole':  'کفی ورزشی سفارشی, کفی دویدن, کفی ورزشی کربن',
  }
  useSeo({
    title:       `${svc.title} — ${svc.tagline}`,
    description: svc.heroDesc,
    keywords:    slugKeywords[svc.slug] || 'کفی طبی سفارشی, ارتوز',
    path:        `services/${svc.slug}`,
    structuredData: [
      productSchema(svc.title, svc.heroDesc, svc.price, `ORTEZ-${svc.slug.toUpperCase()}`),
      breadcrumbSchema([
        { name: 'صفحه اصلی', path: '/'                 },
        { name: 'خدمات',     path: '/services'          },
        { name: svc.title,   path: `/services/${svc.slug}` },
      ]),
      ...(svc.faq?.length ? [faqSchema(svc.faq)] : []),
    ],
  })
}

watch(service, (svc) => { if (svc) applySeo(svc) }, { immediate: true })
</script>

<style scoped>
.detail-page { padding-top: 80px; }

.detail-hero {
  min-height: 65vh; display: flex; align-items: center;
  padding: 100px 8% 80px; position: relative; overflow: hidden;
}

.hero-bg {
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse 60% 80% at 10% 50%, color-mix(in srgb, var(--svc-color) 20%, transparent) 0%, transparent 60%),
    linear-gradient(135deg, #0a0f1e 0%, #0d1a35 100%);
}

.hero-content {
  position: relative; z-index: 2; max-width: 680px;
  display: flex; flex-direction: column; gap: 14px;
}

.svc-icon { font-size: 3.5rem; line-height: 1; }

.hero-badge {
  display: inline-block;
  background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.2);
  color: #fff; font-size: .78rem; font-weight: 700;
  letter-spacing: 1px; padding: 4px 14px; border-radius: 50px; width: fit-content;
}

.detail-hero h1 { font-size: clamp(2rem, 5vw, 3.2rem); font-weight: 900; color: #fff; line-height: 1.15; }

.hero-tagline { font-size: 1.1rem; font-weight: 600; color: var(--accent2); }
.hero-desc { color: var(--muted); font-size: .95rem; line-height: 1.8; max-width: 560px; }
.hero-ctas { display: flex; gap: 14px; flex-wrap: wrap; margin-top: 6px; }

.btn-primary {
  background: var(--accent); color: #fff; border: none;
  padding: 13px 32px; border-radius: 50px; font-family: inherit;
  font-size: .95rem; font-weight: 700; cursor: pointer;
  box-shadow: 0 0 30px var(--accent-glow); text-decoration: none; display: inline-block;
  transition: transform .2s, box-shadow .2s;
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 0 50px var(--accent-glow); }

.btn-outline {
  background: transparent; color: var(--text); border: 1px solid var(--border);
  padding: 13px 32px; border-radius: 50px; font-family: inherit;
  font-size: .95rem; font-weight: 600; cursor: pointer; text-decoration: none; display: inline-block;
  transition: border-color .2s, color .2s;
}
.btn-outline:hover { border-color: var(--accent2); color: #fff; }

.hero-price-chip {
  display: inline-flex; align-items: baseline; gap: 8px; flex-wrap: wrap;
  background: rgba(255,255,255,.06); border: 1px solid var(--border);
  border-radius: 12px; padding: 12px 20px; width: fit-content; margin-top: 4px;
}
.price-label { font-size: .78rem; color: var(--muted); }
.price-val   { font-size: 1.4rem; font-weight: 900; color: #fff; }
.price-desc  { font-size: .78rem; color: var(--muted); }

section { padding: 90px 8%; }
.section-head { margin-bottom: 52px; }
.section-head h2 { margin-top: 10px; }

.benefits-section { background: var(--dark2); }

.benefits-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 24px; }

.benefit-card {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 32px 24px;
  transition: transform .3s, border-color .3s;
}
.benefit-card:hover { transform: translateY(-5px); border-color: rgba(59,130,246,.4); }
.benefit-icon { font-size: 2rem; margin-bottom: 14px; }
.benefit-card h3 { font-size: 1rem; font-weight: 700; color: #fff; margin-bottom: 8px; }
.benefit-card p  { font-size: .87rem; color: var(--muted); line-height: 1.75; }

.usecases-section { background: var(--dark3); }

.usecases-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 14px; }

.usecase-item {
  display: flex; gap: 12px; align-items: flex-start;
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: 10px; padding: 16px 18px; font-size: .9rem; color: var(--text);
  transition: border-color .2s;
}
.usecase-item:hover { border-color: rgba(59,130,246,.35); }
.usecase-check { color: var(--accent); font-weight: 700; flex-shrink: 0; margin-top: 2px; }

.process-section { background: var(--dark2); }

.process-steps { display: flex; flex-direction: column; gap: 0; max-width: 680px; }

.p-step { display: flex; gap: 20px; align-items: flex-start; position: relative; }

.p-connector {
  position: absolute; right: 17px; top: -24px;
  width: 2px; height: 24px;
  background: linear-gradient(to bottom, var(--accent), rgba(59,130,246,.2));
}

.p-circle {
  width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent), #1d4ed8);
  display: flex; align-items: center; justify-content: center;
  font-weight: 900; color: #fff; font-size: .85rem;
  box-shadow: 0 0 16px var(--accent-glow); margin-top: 4px;
}

.p-body { padding-bottom: 32px; }
.p-body h4 { font-size: .95rem; font-weight: 700; color: #fff; margin-bottom: 4px; }
.p-body p  { font-size: .85rem; color: var(--muted); line-height: 1.7; }

.plans-section { background: var(--dark3); }

.plans-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 24px; max-width: 720px; margin: 0 auto; }

.plan-card {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 36px 28px; text-align: center;
  position: relative; transition: transform .3s;
}
.plan-card:hover { transform: translateY(-5px); }
.plan-card.popular { border-color: var(--accent); box-shadow: 0 0 50px var(--accent-glow); }

.popular-badge {
  position: absolute; top: -14px; left: 50%; transform: translateX(-50%);
  background: var(--accent); color: #fff; font-size: .72rem; font-weight: 700;
  padding: 4px 16px; border-radius: 50px; white-space: nowrap;
}

.plan-name { font-size: .8rem; text-transform: uppercase; letter-spacing: 2px; color: var(--muted); margin-bottom: 12px; }
.plan-price { font-size: 2.4rem; font-weight: 900; color: #fff; margin-bottom: 4px; }
.plan-price small { font-size: .9rem; color: var(--muted); }

.plan-features { list-style: none; text-align: right; margin: 20px 0 28px; }
.plan-features li {
  padding: 8px 0; font-size: .87rem; color: var(--text);
  border-bottom: 1px solid var(--border);
  display: flex; gap: 8px; align-items: center;
}
.plan-features li::before { content: '✓'; color: var(--accent); font-weight: 700; }

.plan-btn {
  display: block; width: 100%; padding: 13px; border-radius: 50px;
  font-family: inherit; font-size: .92rem; font-weight: 700;
  cursor: pointer; text-decoration: none; text-align: center;
  transition: opacity .2s;
}
.plan-btn-filled  { background: var(--accent); color: #fff; border: none; }
.plan-btn-outline { background: transparent; color: var(--text); border: 1px solid var(--border); }
.plan-btn:hover   { opacity: .8; }

.faq-section { background: var(--dark2); }
.faq-list { display: flex; flex-direction: column; gap: 12px; max-width: 720px; }

.faq-item {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: 12px; overflow: hidden; transition: border-color .2s;
}
.faq-item.open { border-color: rgba(59,130,246,.5); }

.faq-q {
  width: 100%; display: flex; justify-content: space-between; align-items: center;
  gap: 16px; padding: 18px 22px; background: none; border: none;
  cursor: pointer; text-align: right; font-family: inherit;
  font-size: .93rem; font-weight: 600; color: var(--text);
}
.faq-item.open .faq-q { color: #fff; }

.chevron { width: 20px; height: 20px; flex-shrink: 0; color: var(--muted); transition: transform .3s; }
.faq-item.open .chevron { transform: rotate(180deg); color: var(--accent2); }

.faq-a { padding: 0 22px 18px; font-size: .88rem; color: var(--muted); line-height: 1.8; border-top: 1px solid var(--border); padding-top: 14px; }

.slide-enter-active, .slide-leave-active { transition: max-height .3s ease, opacity .25s; overflow: hidden; }
.slide-enter-from, .slide-leave-to { max-height: 0; opacity: 0; }
.slide-enter-to, .slide-leave-from { max-height: 300px; opacity: 1; }

.detail-cta {
  padding: 90px 8%; background: var(--dark); text-align: center; position: relative; overflow: hidden;
}
.detail-cta::before {
  content: ''; position: absolute; inset: 0;
  background: radial-gradient(ellipse 50% 80% at 50% 50%, rgba(59,130,246,.08) 0%, transparent 70%);
}
.detail-cta h2 { position: relative; margin-bottom: 14px; }
.detail-cta p  { position: relative; color: var(--muted); margin-bottom: 32px; }
.cta-btns { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; position: relative; }

.not-found { padding-top: 180px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 16px; }
.not-found span { font-size: 3rem; }
.not-found h2   { color: #fff; }
</style>
