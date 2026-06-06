<template>
  <section id="hero">
    <div class="hero-bg" />
    <div class="hero-grid" />

    <div class="hero-content">
      <div class="badge">
        <span class="badge-dot" />
        🚀 نسل جدید کفی طبی در ایران
      </div>

      <h1>کفی طبی <em>سفارشی</em><br />از اسکن تا تحویل درب منزل</h1>

      <p class="hero-sub">
        بدون نوبت، بدون مراجعه حضوری — پای خود را با گوشی اسکن کنید
        و کفی طبی دقیق و شخصی‌سازی‌شده دریافت کنید.
      </p>

      <div class="hero-btns">
        <RouterLink to="/auth" class="btn-primary">همین حالا شروع کن</RouterLink>
        <button class="btn-outline" @click="goTo('#how')">نحوه کار را ببین</button>
      </div>

      <div class="hero-stats">
        <div v-for="stat in stats" :key="stat.label" class="stat">
          <div class="stat-num" v-html="stat.num" />
          <div class="stat-label">{{ stat.label }}</div>
        </div>
      </div>
    </div>

    <div class="scroll-indicator" @click="goTo('#how')">
      <span>بیشتر ببین</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 5v14M5 12l7 7 7-7" />
      </svg>
    </div>
  </section>
</template>

<script setup>
import { RouterLink } from 'vue-router'

const stats = [
  { num: '+<span>۵۰۰۰</span>',  label: 'مشتری راضی'      },
  { num: '<span>۹۸</span>٪',    label: 'رضایت مشتریان'   },
  { num: '<span>۷۲</span> ساعت', label: 'تحویل سریع'      },
  { num: '+<span>۱۵</span>',    label: 'متخصص ارتوپدی'   },
]

function goTo(selector) {
  document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<style scoped>
section {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  text-align: center;
  padding: 120px 6% 80px;
}

.hero-bg {
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse 80% 60% at 50% 30%, rgba(59,130,246,0.18) 0%, transparent 70%),
    linear-gradient(160deg, #0a0f1e 0%, #0d1a35 50%, #0a0f1e 100%);
}

.hero-grid {
  position: absolute; inset: 0; opacity: 0.06;
  background-image:
    linear-gradient(var(--border) 1px, transparent 1px),
    linear-gradient(90deg, var(--border) 1px, transparent 1px);
  background-size: 60px 60px;
}

.hero-content { position: relative; z-index: 2; max-width: 820px; }

.badge {
  display: inline-flex; align-items: center; gap: 8px;
  background: rgba(59,130,246,0.15); border: 1px solid rgba(59,130,246,0.3);
  color: var(--accent2); padding: 6px 18px; border-radius: 50px;
  font-size: 0.8rem; font-weight: 600; margin-bottom: 28px;
  text-transform: uppercase; letter-spacing: 1px;
}

.badge-dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--accent); animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1);   }
  50%       { opacity: 0.5; transform: scale(1.3); }
}

h1 {
  font-size: clamp(2.4rem, 6vw, 4.2rem);
  font-weight: 900; line-height: 1.15; margin-bottom: 24px; color: #fff;
}

h1 em { font-style: normal; color: var(--accent); }

.hero-sub {
  font-size: clamp(1rem, 2.5vw, 1.25rem);
  color: var(--muted); margin-bottom: 40px;
  max-width: 600px; margin-inline: auto;
}

.hero-btns {
  display: flex; gap: 16px; justify-content: center; flex-wrap: wrap;
}

.btn-primary {
  background: var(--accent); color: #fff; border: none;
  padding: 16px 36px; border-radius: 50px; font-family: inherit;
  font-size: 1rem; font-weight: 700; cursor: pointer;
  box-shadow: 0 0 40px var(--accent-glow); text-decoration: none;
  display: inline-block;
  transition: transform 0.2s, box-shadow 0.2s;
}
.btn-primary:hover { transform: translateY(-3px); box-shadow: 0 0 60px var(--accent-glow); }

.btn-outline {
  background: transparent; color: var(--text); border: 1px solid var(--border);
  padding: 16px 36px; border-radius: 50px; font-family: inherit;
  font-size: 1rem; font-weight: 600; cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
}
.btn-outline:hover { border-color: var(--accent2); color: #fff; }

.hero-stats {
  margin-top: 64px; display: flex; gap: 48px;
  justify-content: center; flex-wrap: wrap;
}

.stat { text-align: center; }

.stat-num { font-size: 2.2rem; font-weight: 900; color: #fff; }

:deep(.stat-num span) { color: var(--accent); }

.stat-label { font-size: 0.8rem; color: var(--muted); margin-top: 4px; }

.scroll-indicator {
  position: absolute; bottom: 40px; left: 50%;
  transform: translateX(-50%);
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  color: var(--muted); font-size: 0.75rem; cursor: pointer;
  animation: bounce 2s infinite;
}

.scroll-indicator svg { width: 24px; height: 24px; }

@keyframes bounce {
  0%, 100% { transform: translateX(-50%) translateY(0);  }
  50%       { transform: translateX(-50%) translateY(8px); }
}
</style>
