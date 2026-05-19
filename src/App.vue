<template>
  <div id="app-root">
    
    <Toast position="bottom-right" />
    <ConfirmDialog></ConfirmDialog>
    <div v-if="notification.show" :class="['notification', notification.type]">
      {{ notification.message }}
    </div>

    <!-- محل رندر شدن صفحات (Login, Register, Dashboard و غیره) -->
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </div>
</template>

<script setup>
import { reactive, provide } from 'vue';

// مدیریت ساده اعلان‌ها در سطح کل اپلیکیشن
const notification = reactive({
  show: false,
  message: '',
  type: 'info'
});

const showNotify = (msg, type = 'info') => {
  notification.message = msg;
  notification.type = type;
  notification.show = true;
  setTimeout(() => notification.show = false, 3000);
};

// تزریق متد اعلان به تمام کامپوننت‌ها
provide('notify', showNotify);
</script>

<style>


/* ۲. تنظیمات پایه و ریست استایل */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  /* متغیرهای رنگی برای تم روشن */
  --bg-main: #f8fafc;
  --text-main: #1e293b;
  --primary-blue: #fdfdff;
  --card-bg: #ffffff;
  --border-color: #e2e8f0;
}

body {
  
  direction: rtl;
  background-color: var(--bg-main);
  color: var(--text-main);
  margin: 0;
}
input, button, select, textarea, span, p, div, h1, h2, h3 {
  font-family: 'Vazirmatn', sans-serif;
}
.pi {
  font-family: 'primeicons' !important;
}
.p-toggleswitch .p-toggleswitch-slider:before {
    font-family: none !important;
}

#app-root {
  min-height: 100vh;
}

/* ۳. انیمیشن انتقال بین صفحات */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ۴. استایل سیستم اعلان (Notification) */
.notification {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 24px;
  border-radius: 8px;
  z-index: 9999;
  font-weight: bold;
  box-shadow: 0 4px 12px rgba(0,0,0,0.5);
  animation: slideDown 0.3s ease-out;
}

.notification.success { background-color: #10b981; color: white; }
.notification.error { background-color: #ef4444; color: white; }
.notification.info { background-color: var(--primary-blue); color: white; }

@keyframes slideDown {
  from { top: -50px; opacity: 0; }
  to { top: 20px; opacity: 1; }
}

/* ۵. استایل‌های اسکرول بار صنعتی */
::-webkit-scrollbar {
  width: 8px;
}
::-webkit-scrollbar-track {
  background: #1a1a1a;
}
::-webkit-scrollbar-thumb {
  background: #333;
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: var(--primary-blue);
}
</style>