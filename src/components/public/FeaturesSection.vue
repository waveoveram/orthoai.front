<template>
  <section id="features">
    <div class="fade-in">
      <span class="section-tag">ویژگی‌های ما</span>
      <h2>چرا اوروتز® متفاوت است؟</h2>
      <p class="section-desc">ترکیب علم ارتوپدی با فناوری هوش مصنوعی — برای اولین بار در ایران.</p>
    </div>

    <div class="features-grid fade-in">
      <div v-for="feature in features" :key="feature.title" class="feature-card">
        <div class="feature-icon">{{ feature.icon }}</div>
        <h3>{{ feature.title }}</h3>
        <p>{{ feature.desc }}</p>
      </div>
    </div>
  </section>
</template>

<script setup>
const features = [
  {
    icon: '🤖',
    title: 'هوش مصنوعی پیشرفته',
    desc: 'الگوریتم‌های ML اطلاعات اسکن را با دقت میلی‌متری پردازش می‌کنند تا کفی کاملاً منطبق با فیزیک پای شما طراحی شود.',
  },
  {
    icon: '📱',
    title: 'اسکن فقط با گوشی',
    desc: 'هیچ تجهیزات گرانی لازم نیست — دوربین گوشی هوشمند استاندارد شما کافی است تا مدل سه‌بعدی دقیق بسازد.',
  },
  {
    icon: '🎯',
    title: 'دقت ۰.۵ میلی‌متر',
    desc: 'مدل سه‌بعدی پای شما با دقتی برابر اسکنرهای حرفه‌ای کلینیکی ساخته می‌شود — از راه دور و بدون هزینه.',
  },
  {
    icon: '🏥',
    title: 'نظارت متخصص ارتوپدی',
    desc: 'هر سفارش توسط یک متخصص ارتوپدی مجاز بررسی می‌شود. کفی شما علمی، نه صرفاً تجاری است.',
  },
  {
    icon: '♻️',
    title: 'مواد باکیفیت و ایمن',
    desc: 'کفی‌های ما از مواد هایپوآلرژن، ضدعرق، ضدبو و ضدباکتری ساخته می‌شوند — مطابق استانداردهای پزشکی.',
  },
  {
    icon: '🔄',
    title: 'ضمانت و پشتیبانی',
    desc: '۳۰ روز ضمانت مطابقت. اگر راضی نبودی، کفی را رایگان اصلاح یا تعویض می‌کنیم.',
  },
]
</script>

<style scoped>
section {
  padding: 100px 6%;
  background: var(--dark);
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 28px;
  margin-top: 64px;
}

.feature-card {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 36px 28px;
  transition: transform 0.3s, box-shadow 0.3s, border-color 0.3s;
}

.feature-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 20px 60px rgba(59,130,246,0.12);
  border-color: rgba(59,130,246,0.35);
}

.feature-icon {
  width: 56px; height: 56px;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(59,130,246,0.2), rgba(59,130,246,0.05));
  border: 1px solid rgba(59,130,246,0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
  margin-bottom: 20px;
}

.feature-card h3 {
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 10px;
}

.feature-card p {
  font-size: 0.88rem;
  color: var(--muted);
  line-height: 1.7;
}
</style>
