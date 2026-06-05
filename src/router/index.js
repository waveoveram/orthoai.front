import { createRouter, createWebHistory } from 'vue-router'
import LoginRegister from '@/components/LoginRegister.vue'
import OrderManagement from '@/components/OrderManagement.vue'
import Dashboard from '@/components/Dashboard.vue'
import WorkshopDashboard from '@/components/WorkshopDashboard.vue'
import ShipperDashboard from '@/components/ShipperDashboard.vue'
import Chat from '@/components/Chat.vue'
import mainsite from '@/components/mainsite.vue'

const getUserRole = () => {
  const token = localStorage.getItem('token')
  if (!token) return null
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return (
      payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
      payload['role'] ||
      null
    )
  } catch {
    return null
  }
}

const routes = [
  {
    path: '/',
    name: 'Home',
    redirect: '/auth',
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
    meta: { requiresAuth: true },
  },
  {
    path: '/dashboard',
    component: Dashboard,
    meta: { requiresAuth: true, roles: ['Admin', 'Expert', 'Customer'] },
  },
  {
    path: '/workshop',
    component: WorkshopDashboard,
    meta: { requiresAuth: true, roles: ['Workshop', 'Admin'] },
  }, 
  {
    path: '/shipper',
    component: ShipperDashboard,
    meta: { requiresAuth: true, roles: ['Shipper', 'Admin'] },
  },
  {
    path: '/chat',
    component: Chat,
    meta: { requiresAuth: true },
  },
  {
    path: '/main',
    component: mainsite,
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})
// گارد امنیتی: اگر کاربر لاگین نبود، به صفحه لاگین هدایت شود
// روش جدید و استاندارد
router.beforeEach((to) => {
  const isAuthenticated = !!localStorage.getItem('token')

  if (to.meta.requiresAuth && !isAuthenticated) {
    return '/auth'
  }

  // بررسی نقش کاربر برای مسیرهایی که نقش خاص نیاز دارند
  if (to.meta.roles) {
    const role = getUserRole()
    if (!role || !to.meta.roles.includes(role)) {
      if (role === 'Workshop') return '/workshop'
      if (role === 'Shipper') return '/shipper'
      return '/dashboard'
    }
  }

  return true
})

export default router
