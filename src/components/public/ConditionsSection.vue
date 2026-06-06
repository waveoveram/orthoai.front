<template>
  <section id="conditions">
    <div class="cond-header fade-in">
      <div>
        <span class="section-tag">کاربردها</span>
        <h2>برای کدام مشکلات مفید است؟</h2>
        <p class="section-desc">
          کفی‌های طبی اوروتز® برای طیف گسترده‌ای از مشکلات پا، زانو، کمر و ستون فقرات طراحی شده‌اند.
        </p>
      </div>
      <div>
        <p class="side-text">
          کفی طبی سفارشی یکی از مؤثرترین روش‌های درمان انواع دردهای اسکلتی‌عضلانی است. بر خلاف کفی‌های آماده،
          کفی‌های ما دقیقاً بر اساس ساختار پای شما ساخته می‌شوند.
        </p>
      </div>
    </div>

    <div class="cond-grid fade-in">
      <div v-for="item in conditions" :key="item.text" class="cond-item">
        <div class="cond-icon">{{ item.icon }}</div>
        <span>{{ item.text }}</span>
      </div>
    </div>
  </section>
</template>

<script setup>
const conditions = [
  { icon: '🦶', text: 'درد کف پا (پلانتار فاشیایتیس)' },
  { icon: '🏃', text: 'درد زانو و مفاصل'               },
  { icon: '⬇️', text: 'صافی کف پا (فلت‌فوت)'           },
  { icon: '🦴', text: 'درد کمر و ستون فقرات'            },
  { icon: '⚡', text: 'تاندون آشیل'                     },
  { icon: '🏋️', text: 'آسیب‌های ورزشی'                 },
  { icon: '👣', text: 'انگشت شست منحرف (هالوکس)'        },
  { icon: '💪', text: 'درد عضلات پا و ساق'              },
  { icon: '🦵', text: 'اختلاف طول پا'                   },
  { icon: '🧓', text: 'مشکلات ناشی از دیابت'            },
  { icon: '🧍', text: 'بدشکلی قوس پا (کاووس)'           },
  { icon: '🎽', text: 'پیشگیری از آسیب در ورزش'         },
]
</script>

<style scoped>
section {
  padding: 100px 6%;
  background: var(--dark3);
}

.cond-header {
  display: flex;
  gap: 60px;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 64px;
}

.cond-header > div { flex: 1; min-width: 260px; }

.side-text {
  color: var(--muted);
  font-size: 0.95rem;
  line-height: 1.9;
}

.cond-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.cond-item {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 24px 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  transition: border-color 0.2s;
}

.cond-item:hover { border-color: rgba(59,130,246,0.4); }

.cond-icon { font-size: 1.8rem; flex-shrink: 0; }

.cond-item span {
  font-size: 0.92rem;
  color: var(--text);
  font-weight: 500;
}
</style>
