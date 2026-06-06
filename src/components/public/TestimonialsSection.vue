<template>
  <section id="testimonials">
    <div class="fade-in">
      <span class="section-tag">نظرات مشتریان</span>
      <h2>آن‌ها تجربه‌شان را<br />با ما در میان گذاشتند</h2>
    </div>

    <div class="testimonials-grid fade-in">
      <div v-for="t in testimonials" :key="t.name" class="testi-card">
        <div class="stars">★★★★★</div>
        <p class="testi-text">«{{ t.text }}»</p>
        <div class="testi-author">
          <div class="testi-avatar">{{ t.initial }}</div>
          <div>
            <div class="testi-name">{{ t.name }}</div>
            <div class="testi-role">{{ t.role }}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
const testimonials = [
  {
    text: 'بعد از سال‌ها درد کمر، دکترم گفت کفی طبی امتحان کن. این کفی‌ها ظرف ۲ هفته فرق محسوسی ایجاد کردند. فرآیند سفارش هم خیلی راحت بود.',
    name: 'نرگس احمدی',
    role: 'تهران — حسابدار',
    initial: 'ن',
  },
  {
    text: 'ورزشکار هستم و درد تاندون آشیلم اذیتم می‌کرد. کفی طبی سفارشی اوروتز بعد از اولین تمرین تفاوتش را حس کردم. واقعاً سفارشی بود!',
    name: 'علی رضایی',
    role: 'اصفهان — فوتبالیست آماتور',
    initial: 'ع',
  },
  {
    text: 'صافی کف پا داشتم و با هر بار راه‌رفتن خسته می‌شدم. الان ۶ ماهه دارم از این کفی استفاده می‌کنم و انگار پاهام عوض شدن. ممنون!',
    name: 'مریم کریمی',
    role: 'شیراز — معلم',
    initial: 'م',
  },
]
</script>

<style scoped>
section {
  padding: 100px 6%;
  background: var(--dark);
}

.testimonials-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
  margin-top: 64px;
}

.testi-card {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 32px 28px;
}

.stars {
  color: var(--gold);
  font-size: 1.1rem;
  margin-bottom: 16px;
}

.testi-text {
  font-size: 0.92rem;
  color: var(--text);
  line-height: 1.8;
  margin-bottom: 20px;
  font-style: italic;
}

.testi-author {
  display: flex;
  align-items: center;
  gap: 14px;
}

.testi-avatar {
  width: 46px; height: 46px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent), #7c3aed);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: 700;
  color: #fff;
  flex-shrink: 0;
}

.testi-name {
  font-weight: 700;
  color: #fff;
  font-size: 0.92rem;
}

.testi-role {
  font-size: 0.78rem;
  color: var(--muted);
}
</style>
