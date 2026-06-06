<template>
  <section id="process">
    <div class="fade-in">
      <span class="section-tag">اپلیکیشن اوروتز</span>
      <h2>اسکن حرفه‌ای<br />از خانه‌ات</h2>
    </div>

    <div class="process-wrap fade-in">
      <!-- Phone Mockup -->
      <div class="process-visual">
        <div class="phone-mockup">
          <div class="phone-notch" />
          <div class="phone-screen-icon">👟</div>
          <div class="phone-screen-text">در حال اسکن پا...</div>
          <button class="phone-btn">شروع اسکن</button>
        </div>
        <p class="visual-caption">دوربین گوشی شما کافی است</p>
      </div>

      <!-- Steps -->
      <div class="process-steps">
        <div v-for="step in steps" :key="step.title" class="p-step">
          <div class="p-step-icon">{{ step.icon }}</div>
          <div>
            <h4>{{ step.title }}</h4>
            <p>{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
const steps = [
  {
    icon: '📋',
    title: 'پرسشنامه هوشمند پزشکی',
    desc: 'سؤالات پزشکی هدفمند درباره محل درد، نوع فعالیت، سبک زندگی و سابقه پزشکی — در کمتر از ۵ دقیقه.',
  },
  {
    icon: '📷',
    title: 'راهنمای گام‌به‌گام اسکن',
    desc: 'اپ به صورت صوتی و بصری راهنمایی می‌کند — از زوایای دقیق عکاسی تا نورپردازی مناسب.',
  },
  {
    icon: '🧠',
    title: 'پردازش با هوش مصنوعی',
    desc: 'مدل سه‌بعدی پا، ۱۲ اندازه ارتوپدی دقیق و توصیه‌نامه پزشکی در عرض چند دقیقه آماده می‌شود.',
  },
  {
    icon: '📦',
    title: 'تولید و ارسال سریع',
    desc: 'کفی طبی سفارشی تنها برای پای شما ساخته و ظرف ۷۲ ساعت کاری به نشانی‌تان ارسال می‌شود.',
  },
]
</script>

<style scoped>
section {
  padding: 100px 6%;
  background: var(--dark2);
}

.process-wrap {
  display: flex;
  gap: 64px;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 64px;
}

/* Visual */
.process-visual {
  flex: 1;
  min-width: 280px;
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 48px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
  text-align: center;
}

.phone-mockup {
  width: 140px; height: 260px;
  background: var(--dark);
  border: 3px solid rgba(255,255,255,0.15);
  border-radius: 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  position: relative;
  box-shadow: 0 0 60px rgba(59,130,246,0.15);
}

.phone-notch {
  position: absolute; top: 12px;
  width: 40px; height: 5px;
  background: rgba(255,255,255,0.2);
  border-radius: 10px;
}

.phone-screen-icon { font-size: 2.8rem; }

.phone-screen-text {
  font-size: 0.75rem;
  color: var(--muted);
}

.phone-btn {
  background: var(--accent);
  color: #fff;
  border: none;
  padding: 8px 20px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-family: inherit;
  cursor: pointer;
}

.visual-caption {
  font-size: 0.85rem;
  color: var(--muted);
  max-width: 200px;
}

/* Steps */
.process-steps { flex: 1.2; min-width: 280px; }

.p-step {
  display: flex;
  gap: 20px;
  margin-bottom: 36px;
  align-items: flex-start;
}

.p-step-icon {
  width: 44px; height: 44px;
  border-radius: 12px; flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent), #1d4ed8);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
}

.p-step h4 {
  font-size: 1rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 6px;
}

.p-step p {
  font-size: 0.85rem;
  color: var(--muted);
}
</style>
