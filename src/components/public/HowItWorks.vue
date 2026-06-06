<template>
  <section id="how">
    <div class="fade-in">
      <span class="section-tag">چطور کار می‌کند؟</span>
      <h2>در ۴ مرحله ساده<br />کفی سفارشی خود را دریافت کن</h2>
      <p class="section-desc">بدون نیاز به مراجعه به کلینیک — فقط با گوشی هوشمند خود کل فرآیند را طی کن.</p>
    </div>

    <div class="steps fade-in">
      <div v-for="step in steps" :key="step.num" class="step">
        <div class="step-num">{{ step.num }}</div>
        <h3>{{ step.title }}</h3>
        <p>{{ step.desc }}</p>
      </div>
    </div>
  </section>
</template>

<script setup>
const steps = [
  {
    num: '۱',
    title: 'ثبت‌نام و پرسشنامه',
    desc: 'پرسشنامه پزشکی کوتاه را تکمیل کن. درد، فعالیت روزانه و نیازهایت را با ما در میان بگذار.',
  },
  {
    num: '۲',
    title: 'اسکن پا با گوشی',
    desc: 'اپلیکیشن ما را دانلود کن و در ۳ دقیقه، هر دو پایت را از زوایای مختلف اسکن کن.',
  },
  {
    num: '۳',
    title: 'تحلیل توسط متخصص',
    desc: 'داده‌های اسکن توسط هوش مصنوعی تحلیل شده و متخصص ارتوپدی ما نتیجه را بررسی می‌کند.',
  },
  {
    num: '۴',
    title: 'تحویل درب منزل',
    desc: 'کفی طبی سفارشی‌سازی‌شده ظرف ۷۲ ساعت به نشانی‌تان ارسال می‌شود. آماده استفاده از روز اول!',
  },
]
</script>

<style scoped>
section {
  padding: 100px 6%;
  background: var(--dark2);
}

.steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 32px;
  margin-top: 64px;
}

.step {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 36px 28px;
  text-align: center;
  transition: transform 0.3s, border-color 0.3s;
}

.step:hover {
  transform: translateY(-6px);
  border-color: rgba(59,130,246,0.4);
}

.step-num {
  width: 52px; height: 52px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent), #1d4ed8);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: 900;
  color: #fff;
  margin: 0 auto 20px;
  box-shadow: 0 0 20px var(--accent-glow);
}

.step h3 {
  font-size: 1.05rem;
  color: #fff;
  margin-bottom: 10px;
  font-weight: 700;
}

.step p {
  font-size: 0.88rem;
  color: var(--muted);
}
</style>
