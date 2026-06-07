import { createRouter, createWebHistory } from 'vue-router'
import PublicLayout      from '@/layouts/PublicLayout.vue'
import HomePage          from '@/pages/HomePage.vue'
import ServicesPage      from '@/pages/ServicesPage.vue'
import ServiceDetailPage from '@/pages/ServiceDetailPage.vue'
import ArticlesPage      from '@/pages/ArticlesPage.vue'
import ArticleDetailPage from '@/pages/ArticleDetailPage.vue'
import ConditionsPage      from '@/pages/ConditionsPage.vue'
import ConditionDetailPage from '@/pages/ConditionDetailPage.vue'
import AboutPage         from '@/pages/AboutPage.vue'
import FaqPage           from '@/pages/FaqPage.vue'
import PrivacyPage       from '@/pages/PrivacyPage.vue'
import OrderGuidePage    from '@/pages/OrderGuidePage.vue'
import LoginRegister     from '@/components/LoginRegister.vue'
import OrderManagement   from '@/components/OrderManagement.vue'
import Dashboard         from '@/components/Dashboard.vue'
import WorkshopDashboard from '@/components/WorkshopDashboard.vue'
import ShipperDashboard  from '@/components/ShipperDashboard.vue'
import Chat              from '@/components/Chat.vue'
import mainsite          from '@/components/mainsite.vue'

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
  // ── صفحات عمومی (با NavBar و Footer) ──────────────────────────────────────
  {
    path: '/',
    component: PublicLayout,
    children: [
      { path: '',              component: HomePage,          meta: { title: 'ارتوز® | کفی طبی سفارشی'    } },
      { path: 'services',      component: ServicesPage,      meta: { title: 'خدمات | ارتوز®'             } },
      { path: 'services/:slug',component: ServiceDetailPage, meta: { title: 'خدمات | ارتوز®'             } },
      { path: 'articles',      component: ArticlesPage,      meta: { title: 'مقالات | ارتوز®'            } },
      { path: 'articles/:slug',component: ArticleDetailPage, meta: { title: 'مقالات | ارتوز®'            } },
      { path: 'conditions',      component: ConditionsPage,      meta: { title: 'مشکلات پا | ارتوز®'      } },
      { path: 'conditions/:slug',component: ConditionDetailPage, meta: { title: 'مشکلات پا | ارتوز®'      } },
      { path: 'about',         component: AboutPage,         meta: { title: 'درباره ما | ارتوز®'          } },
      { path: 'faq',           component: FaqPage,           meta: { title: 'سوالات متداول | ارتوز®'     } },
      { path: 'privacy',       component: PrivacyPage,       meta: { title: 'حریم خصوصی | ارتوز®'        } },
      { path: 'order-guide',   component: OrderGuidePage,    meta: { title: 'راهنمای سفارش | ارتوز®'      } },
    ],
  },

  // ── صفحات اپ (بدون NavBar) ────────────────────────────────────────────────
  { path: '/auth',      name: 'Auth',      component: LoginRegister     },
  { path: '/login',     name: 'Login',     component: LoginRegister     },
  { path: '/orders',    name: 'Orders',    component: OrderManagement,   meta: { requiresAuth: true } },
  { path: '/dashboard', name: 'Dashboard', component: Dashboard,         meta: { requiresAuth: true, roles: ['Admin', 'Expert', 'Customer'] } },
  { path: '/workshop',  name: 'Workshop',  component: WorkshopDashboard, meta: { requiresAuth: true, roles: ['Workshop', 'Admin'] } },
  { path: '/shipper',   name: 'Shipper',   component: ShipperDashboard,  meta: { requiresAuth: true, roles: ['Shipper', 'Admin'] } },
  { path: '/chat',      name: 'Chat',      component: Chat,              meta: { requiresAuth: true } },
  { path: '/main',      name: 'Main',      component: mainsite,          meta: { requiresAuth: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth', top: 80 }
    return { top: 0, behavior: 'smooth' }
  },
})

router.beforeEach((to) => {
  if (to.meta.title) document.title = to.meta.title

  const isAuthenticated = !!localStorage.getItem('token')

  if (to.meta.requiresAuth && !isAuthenticated) {
    return '/auth'
  }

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
