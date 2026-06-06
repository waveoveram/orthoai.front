<template>
  <footer>
    <div class="footer-top">
      <div class="footer-brand">
        <div class="logo">ارو<span>تز</span>®</div>
        <p>نسل جدید کفی طبی سفارشی در ایران — ترکیب علم ارتوپدی با هوش مصنوعی برای سلامت پای شما.</p>
      </div>

      <div v-for="col in columns" :key="col.title" class="footer-col">
        <h4>{{ col.title }}</h4>
        <ul>
          <li v-for="link in col.links" :key="link.label">
            <RouterLink v-if="link.to" :to="link.to">{{ link.label }}</RouterLink>
            <a v-else href="#" @click.prevent>{{ link.label }}</a>
          </li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© ۱۴۰۳ ارتوز® — تمامی حقوق محفوظ است.</p>
      <div class="social-links">
        <a v-for="s in socials" :key="s.title" class="social-link" href="#" @click.prevent :title="s.title">
          {{ s.icon }}
        </a>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { RouterLink } from 'vue-router'

const columns = [
  {
    title: 'خدمات',
    links: [
      { label: 'کفی طبی سفارشی',  to: '/services/custom-insole'  },
      { label: 'اسکن سه‌بعدی پا', to: '/services/3d-scan'         },
      { label: 'کفی ورزشی',       to: '/services/sports-insole'  },
      { label: 'ثبت سفارش',       to: '/auth'                    },
    ],
  },
  {
    title: 'شرکت',
    links: [
      { label: 'درباره ما', to: '/about' },
      { label: 'تیم متخصصان' },
      { label: 'همکاری با ما' },
    ],
  },
  {
    title: 'پشتیبانی',
    links: [
      { label: 'سؤالات متداول', to: '/faq' },
      { label: 'پیگیری سفارش', to: '/auth' },
      { label: 'حریم خصوصی',   to: '/privacy' },
    ],
  },
]

const socials = [
  { icon: '📸', title: 'اینستاگرام' },
  { icon: '✈️', title: 'تلگرام'     },
  { icon: '💼', title: 'لینکدین'    },
]
</script>

<style scoped>
footer {
  background: var(--dark);
  border-top: 1px solid var(--border);
  padding: 60px 6% 32px;
}

.footer-top {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 48px;
  margin-bottom: 48px;
}

@media (max-width: 900px) { .footer-top { grid-template-columns: 1fr 1fr; } }
@media (max-width: 560px) { .footer-top { grid-template-columns: 1fr; }    }

.logo { font-size: 1.5rem; font-weight: 900; color: #fff; }
.logo span { color: var(--accent); }

.footer-brand p {
  color: var(--muted); font-size: 0.88rem;
  margin-top: 14px; max-width: 240px;
}

.footer-col h4 { color: #fff; font-size: 0.9rem; font-weight: 700; margin-bottom: 16px; }
.footer-col ul { list-style: none; }
.footer-col li { margin-bottom: 10px; }

.footer-col a,
.footer-col :deep(a) {
  color: var(--muted); text-decoration: none;
  font-size: 0.85rem; transition: color 0.2s;
}

.footer-col a:hover,
.footer-col :deep(a:hover) { color: var(--accent2); }

.footer-bottom {
  border-top: 1px solid var(--border);
  padding-top: 28px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.footer-bottom p { color: var(--muted); font-size: 0.8rem; }

.social-links { display: flex; gap: 12px; }

.social-link {
  width: 36px; height: 36px;
  border-radius: 8px;
  background: var(--card-bg);
  border: 1px solid var(--border);
  display: flex; align-items: center; justify-content: center;
  color: var(--muted); text-decoration: none;
  font-size: 0.9rem; transition: border-color 0.2s, color 0.2s;
}

.social-link:hover { border-color: var(--accent); color: var(--accent2); }
</style>
