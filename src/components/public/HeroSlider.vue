<template>
  <div class="slider" @mouseenter="pause" @mouseleave="resume">

    <div class="slides-track">
      <div
        v-for="(slide, i) in slides"
        :key="i"
        class="slide"
        :class="{ active: current === i, prev: prev === i }"
      >
        <img :src="slide.img" :alt="slide.title" class="slide-img" />
        <div class="slide-overlay" />
        <div class="slide-content">
          <span v-if="slide.badge" class="slide-badge">{{ slide.badge }}</span>
          <p class="slide-sub">{{ slide.sub }}</p>
          <h2 class="slide-title">{{ slide.title }}</h2>
          <p class="slide-desc">{{ slide.desc }}</p>
          <RouterLink to="/auth" class="slide-btn">شروع کن</RouterLink>
        </div>
      </div>
    </div>

    <div class="dots">
      <button
        v-for="(_, i) in slides"
        :key="i"
        class="dot"
        :class="{ active: current === i }"
        @click="goTo(i)"
      />
    </div>

    <button class="arrow arrow-prev" @click="goTo((current - 1 + slides.length) % slides.length)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M9 18l6-6-6-6" />
      </svg>
    </button>
    <button class="arrow arrow-next" @click="goTo((current + 1) % slides.length)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </button>

    <div class="progress-bar">
      <div class="progress-fill" :style="{ animationDuration: duration + 'ms' }" :key="current" />
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'

const duration = 5000

const slides = [
  {
    img:   '/img/ad01.avif',
    badge: '✦ رونمایی جهانی',
    sub:   'متحول‌سازی کفی طبی با هوش مصنوعی',
    title: 'به هر بیمار، هر جای دنیا برسید!',
    desc:  'با ترکیب هوش مصنوعی و دهه‌ها تجربه ارتوپدی، دسترسی فوری به داده‌های پا برای تولید کفی سفارشی.',
  },
  {
    img:   '/img/ad02.avif',
    badge: null,
    sub:   'متحول‌سازی کفی طبی با هوش مصنوعی',
    title: 'سرویس اسکن سه‌بعدی پا',
    desc:  'بیماران پرسشنامه پزشکی و اسکن پا را از خانه تکمیل می‌کنند — بدون نوبت، بدون محدودیت جغرافیایی.',
  },
  {
    img:   '/img/ad03.avif',
    badge: '✦ رونمایی جهانی',
    sub:   'متحول‌سازی کفی طبی با هوش مصنوعی',
    title: 'کفی سفارشی، تحویل درب منزل',
    desc:  'کفی طبی کاملاً دیجیتال با دقت بالا — از اسکن تا تحویل در ۷۲ ساعت.',
  },
]

const current = ref(0)
const prev    = ref(-1)
let timer     = null
let paused    = false

function goTo(index) {
  prev.value    = current.value
  current.value = index
  restart()
}

function next() {
  if (!paused) goTo((current.value + 1) % slides.length)
}

function restart() {
  clearInterval(timer)
  timer = setInterval(next, duration)
}

function pause()  { paused = true  }
function resume() { paused = false }

onMounted(() => restart())
onUnmounted(() => clearInterval(timer))
</script>

<style scoped>
.slider {
  position: relative; width: 100%; height: 100vh;
  overflow: hidden; background: var(--dark);
}

.slides-track { position: absolute; inset: 0; }

.slide {
  position: absolute; inset: 0;
  opacity: 0; transition: opacity 0.9s ease; pointer-events: none;
}

.slide.active { opacity: 1; pointer-events: auto; z-index: 2; }
.slide.prev   { opacity: 0; z-index: 1; }

.slide-img { width: 100%; height: 100%; object-fit: cover; object-position: center; }

.slide-overlay {
  position: absolute; inset: 0;
  background:
    linear-gradient(to left, rgba(10,15,30,0.85) 0%, rgba(10,15,30,0.5) 50%, rgba(10,15,30,0.2) 100%),
    linear-gradient(to top, rgba(10,15,30,0.7) 0%, transparent 50%);
}

.slide-content {
  position: absolute; inset: 0;
  display: flex; flex-direction: column; justify-content: center;
  padding: 0 8% 80px; max-width: 680px; z-index: 3;
}

.slide-badge {
  display: inline-block;
  background: rgba(59,130,246,0.2); border: 1px solid rgba(59,130,246,0.5);
  color: var(--accent2); font-size: 0.75rem; font-weight: 700;
  letter-spacing: 2px; text-transform: uppercase;
  padding: 5px 14px; border-radius: 50px; margin-bottom: 16px; width: fit-content;
}

.slide-sub {
  font-size: 0.85rem; font-weight: 600; color: var(--accent2);
  letter-spacing: 1px; text-transform: uppercase; margin-bottom: 12px;
  opacity: 0; transform: translateY(20px);
  transition: opacity 0.6s 0.2s, transform 0.6s 0.2s;
}

.slide-title {
  font-size: clamp(1.8rem, 4vw, 3rem); font-weight: 900; color: #fff;
  line-height: 1.15; margin-bottom: 16px;
  opacity: 0; transform: translateY(24px);
  transition: opacity 0.6s 0.35s, transform 0.6s 0.35s;
}

.slide-desc {
  font-size: 0.95rem; color: rgba(255,255,255,0.75);
  line-height: 1.8; margin-bottom: 28px; max-width: 520px;
  opacity: 0; transform: translateY(20px);
  transition: opacity 0.6s 0.5s, transform 0.6s 0.5s;
}

.slide-btn {
  background: var(--accent); color: #fff; border: none;
  padding: 13px 32px; border-radius: 50px; font-family: inherit;
  font-size: 0.95rem; font-weight: 700; cursor: pointer; width: fit-content;
  box-shadow: 0 0 30px var(--accent-glow); text-decoration: none;
  display: inline-block;
  opacity: 0; transform: translateY(16px);
  transition: opacity 0.5s 0.65s, transform 0.5s 0.65s, box-shadow 0.2s;
}

.slide-btn:hover { box-shadow: 0 0 50px var(--accent-glow); }

.slide.active .slide-sub,
.slide.active .slide-title,
.slide.active .slide-desc,
.slide.active .slide-btn {
  opacity: 1; transform: translateY(0);
}

.dots {
  position: absolute; bottom: 36px; left: 50%;
  transform: translateX(-50%);
  display: flex; gap: 10px; z-index: 10;
}

.dot {
  width: 10px; height: 10px; border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.4); background: transparent;
  cursor: pointer; transition: background 0.3s, border-color 0.3s, transform 0.3s; padding: 0;
}

.dot.active { background: var(--accent); border-color: var(--accent); transform: scale(1.3); }

.arrow {
  position: absolute; top: 50%; transform: translateY(-50%);
  z-index: 10; width: 48px; height: 48px; border-radius: 50%;
  background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);
  backdrop-filter: blur(8px); cursor: pointer;
  display: flex; align-items: center; justify-content: center; color: #fff;
  transition: background 0.2s, border-color 0.2s;
}

.arrow:hover { background: rgba(59,130,246,0.4); border-color: var(--accent); }

.arrow svg { width: 20px; height: 20px; }

.arrow-prev { right: 24px; }
.arrow-next { left:  24px; }

.progress-bar {
  position: absolute; bottom: 0; left: 0; right: 0;
  height: 3px; background: rgba(255,255,255,0.1); z-index: 10;
}

.progress-fill {
  height: 100%; background: var(--accent); width: 0;
  animation: progress linear forwards;
}

@keyframes progress { from { width: 0; } to { width: 100%; } }

@media (max-width: 600px) {
  .slide-content { padding: 0 6% 80px; }
  .arrow { display: none; }
}
</style>
