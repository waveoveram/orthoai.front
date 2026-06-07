<template>
  <nav :class="{ scrolled }">
    <RouterLink to="/" class="logo">ارو<span>تز</span>®</RouterLink>

    <ul class="nav-links">
      <li v-for="link in scrollLinks" :key="link.target">
        <a href="#" @click.prevent="goTo(link.target)">{{ link.label }}</a>
      </li>
      <li><RouterLink to="/services"   class="page-link">خدمات</RouterLink></li>
      <li><RouterLink to="/conditions" class="page-link">مشکلات پا</RouterLink></li>
      <li><RouterLink to="/articles"   class="page-link">مقالات</RouterLink></li>
      <li><RouterLink to="/about"    class="page-link">درباره ما</RouterLink></li>
      <li><RouterLink to="/faq"      class="page-link">سوالات متداول</RouterLink></li>
    </ul>

    <div class="nav-actions">
      <button class="nav-cta-ghost" @click="goTo('#contact')">مشاوره رایگان</button>
      <RouterLink to="/auth" class="nav-cta">ثبت سفارش</RouterLink>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

const scrolled = ref(false)
const router   = useRouter()

const scrollLinks = [
  { target: '#how',        label: 'نحوه کار'  },
  { target: '#features',   label: 'ویژگی‌ها'  },
  { target: '#conditions', label: 'کاربردها'  },
  { target: '#pricing',    label: 'قیمت'      },
  { target: '#contact',    label: 'تماس'      },
]

async function goTo(selector) {
  if (router.currentRoute.value.path !== '/') {
    await router.push('/')
    setTimeout(() => {
      document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' })
    }, 400)
  } else {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' })
  }
}

function onScroll() { scrolled.value = window.scrollY > 50 }

onMounted(() => window.addEventListener('scroll', onScroll))
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<style scoped>
nav {
  position: fixed;
  top: 0; right: 0; left: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 6%;
  background: rgba(10, 15, 30, 0.85);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border);
  transition: background 0.3s;
}

nav.scrolled { background: rgba(10, 15, 30, 0.97); }

.logo {
  font-size: 1.5rem;
  font-weight: 900;
  letter-spacing: -0.5px;
  color: #fff;
  text-decoration: none;
}

.logo span { color: var(--accent); }

.nav-links {
  display: flex;
  gap: 32px;
  list-style: none;
  align-items: center;
}

.nav-links a,
.page-link {
  color: var(--muted);
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  transition: color 0.2s;
}

.nav-links a:hover,
.page-link:hover { color: #fff; }

.page-link.router-link-active { color: var(--accent2); }

.nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.nav-cta-ghost {
  background: transparent;
  color: var(--muted);
  border: 1px solid var(--border);
  padding: 8px 18px;
  border-radius: 50px;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
}

.nav-cta-ghost:hover { border-color: var(--accent2); color: #fff; }

.nav-cta {
  background: var(--accent);
  color: #fff;
  border: none;
  padding: 10px 24px;
  border-radius: 50px;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none;
  transition: opacity 0.2s, transform 0.2s;
  display: inline-block;
}

.nav-cta:hover { opacity: 0.85; transform: translateY(-1px); }

@media (max-width: 768px) {
  .nav-links { display: none; }
  .nav-cta-ghost { display: none; }
}
</style>
