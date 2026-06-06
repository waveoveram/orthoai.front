<template>
  <div id="trust">
    <div class="trust-inner">
      <div v-for="item in items" :key="item.text" class="trust-item">
        <span>{{ item.icon }}</span>
        <span>{{ item.text }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
const items = [
  { icon: '🏆', text: 'تأیید شده توسط متخصصان ارتوپدی' },
  { icon: '🔬', text: 'تکنولوژی اسکن سه‌بعدی'           },
  { icon: '🚚', text: 'ارسال به سراسر ایران'             },
  { icon: '🔒', text: 'ضمانت ۳۰ روزه برگشت کالا'        },
  { icon: '💊', text: 'مواد اولیه استاندارد پزشکی'       },
]
</script>

<style scoped>
#trust {
  background: var(--dark3);
  padding: 40px 6%;
}

.trust-inner {
  display: flex;
  gap: 48px;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
}

.trust-item {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--muted);
  font-size: 0.85rem;
  font-weight: 500;
}

.trust-item span:first-child { font-size: 1.3rem; }
</style>
