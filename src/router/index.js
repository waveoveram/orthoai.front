import { createRouter, createWebHistory } from 'vue-router'
import LoginRegister from '@/components/LoginRegister.vue' // مسیر فایل خود را چک کنید
import OrderManagement from '@/components/OrderManagement.vue' // اضافه شد
import Dashboard from '@/components/Dashboard.vue'
import Chat from      '@/components/Chat.vue';
const routes = [
  {
    path: '/',
    name: 'Home',
    redirect: '/auth', // اگر آدرس اصلی خالی بود، به لاگین برود
  },
  {
    path: '/auth',
    name: 'Auth',
    component: LoginRegister,
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginRegister,
  },
  {
    path: '/orders',
    name: 'Orders',
    component: OrderManagement,
    meta: { requiresAuth: true }, // علامت‌گذاری برای امنیت
  },
  {
    path: '/dashboard',
    component: Dashboard,
    meta: { requiresAuth: true },
  },
  {
    path: '/chat',
    component: Chat,
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})
// گارد امنیتی: اگر کاربر لاگین نبود، به صفحه لاگین هدایت شود
// روش جدید و استاندارد
router.beforeEach((to, from) => {
  const isAuthenticated = !!localStorage.getItem('token')

  if (to.meta.requiresAuth && !isAuthenticated) {
    // به جای next('/auth') مستقیماً مسیر را ریترن کنید
    return '/auth'
  }
  // اگر مشکلی نبود، چیزی ریترن نکنید یا true ریترن کنید
  return true
})

export default router
