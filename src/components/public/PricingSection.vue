<template>
  <section id="pricing">
    <div class="fade-in" style="text-align:center">
      <span class="section-tag">قیمت‌گذاری</span>
      <h2>شفاف، منصفانه، بدون هزینه پنهان</h2>
      <p class="section-desc" style="margin-inline:auto">
        یک بار سرمایه‌گذاری کن، ماه‌ها درد کمتر داشته باش.
      </p>
    </div>

    <div class="pricing-grid fade-in">
      <div
        v-for="plan in plans"
        :key="plan.name"
        class="price-card"
        :class="{ popular: plan.popular }"
      >
        <div class="price-name">{{ plan.name }}</div>
        <div class="price-amount">
          {{ plan.price }}<small> هزار تومان</small>
        </div>
        <div class="price-desc">{{ plan.desc }}</div>

        <ul class="price-features">
          <li v-for="f in plan.features" :key="f">{{ f }}</li>
        </ul>

        <button
          class="btn-price"
          :class="plan.popular ? 'btn-price-filled' : 'btn-price-outline'"
        >
          انتخاب پلن
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
const plans = [
  {
    name: 'پایه',
    price: '۸۵۰',
    desc: 'مناسب برای مشکلات خفیف',
    popular: false,
    features: [
      'اسکن سه‌بعدی پا',
      'کفی استاندارد سفارشی',
      'ارسال رایگان',
      'پشتیبانی ۱۴ روزه',
    ],
  },
  {
    name: 'حرفه‌ای',
    price: '۱٫۴۵۰',
    desc: 'برای فعالیت بالا و درمان جدی',
    popular: true,
    features: [
      'اسکن سه‌بعدی پا',
      'کفی پیشرفته سفارشی',
      'پرسشنامه پزشکی کامل',
      'مشاوره با متخصص',
      'ارسال اکسپرس ۴۸ ساعته',
      'ضمانت ۳۰ روزه',
    ],
  },
  {
    name: 'ورزشی',
    price: '۱٫۸۵۰',
    desc: 'برای ورزشکاران جدی',
    popular: false,
    features: [
      'اسکن تحت بار (Dynamic)',
      'کفی کربنی فوق‌سبک',
      'مشاوره اختصاصی ورزشی',
      'یک اصلاح رایگان',
      'پشتیبانی ۶ ماهه',
      'ضمانت ۶۰ روزه',
    ],
  },
]
</script>

<style scoped>
section {
  padding: 100px 6%;
  background: var(--dark3);
}

.pricing-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 28px;
  margin-top: 64px;
  max-width: 960px;
  margin-inline: auto;
}

.price-card {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 40px 32px;
  text-align: center;
  transition: transform 0.3s, box-shadow 0.3s;
}

.price-card:hover { transform: translateY(-6px); }

.price-card.popular {
  border-color: var(--accent);
  box-shadow: 0 0 60px var(--accent-glow);
  position: relative;
  overflow: hidden;
}

.price-card.popular::before {
  content: 'پرفروش‌ترین';
  position: absolute; top: 18px; left: -28px;
  background: var(--accent);
  color: #fff;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 4px 36px;
  transform: rotate(-45deg);
}

.price-name {
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: var(--muted);
  margin-bottom: 16px;
}

.price-amount {
  font-size: 2.8rem;
  font-weight: 900;
  color: #fff;
}

.price-amount small {
  font-size: 1rem;
  color: var(--muted);
}

.price-desc {
  font-size: 0.85rem;
  color: var(--muted);
  margin: 12px 0 28px;
}

.price-features {
  list-style: none;
  text-align: right;
  margin-bottom: 32px;
}

.price-features li {
  padding: 8px 0;
  font-size: 0.88rem;
  color: var(--text);
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 10px;
  align-items: center;
}

.price-features li::before {
  content: '✓';
  color: var(--accent);
  font-weight: 700;
  flex-shrink: 0;
}

.btn-price {
  width: 100%;
  padding: 14px;
  border-radius: 50px;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn-price-filled {
  background: var(--accent);
  color: #fff;
  border: none;
}

.btn-price-outline {
  background: transparent;
  color: var(--text);
  border: 1px solid var(--border);
}

.btn-price:hover { opacity: 0.8; }
</style>
