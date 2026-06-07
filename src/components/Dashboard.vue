<template>
  <div class="db-root">

    <!-- ══ Sidebar ══════════════════════════════════════════ -->
    <aside class="db-sidebar">
      <div class="db-logo">
        <div class="db-logo-icon"><i class="pi pi-android"></i></div>
        <span class="db-logo-text">OrthoAI</span>
      </div>

      <nav class="db-nav">
        <div class="db-nav-item active">
          <i class="pi pi-th-large"></i>
          <span>داشبرد</span>
        </div>
        <div class="db-nav-item" @click="openNewOrderDialog" v-if="!isExpert">
          <i class="pi pi-plus-circle"></i>
          <span>سفارش جدید</span>
        </div>
        <div class="db-nav-item" @click="isAddressVisible = true" v-if="!isExpert">
          <i class="pi pi-map-marker"></i>
          <span>آدرس‌های من</span>
        </div>
        <div class="db-nav-item" @click="isPasswordVisible = true">
          <i class="pi pi-lock"></i>
          <span>تغییر رمز</span>
        </div>
        <router-link v-if="!isExpert" to="/order-guide" class="db-nav-item db-nav-guide">
          <i class="pi pi-question-circle"></i>
          <span>راهنمای سفارش</span>
        </router-link>
      </nav>

      <div class="db-sidebar-footer">
        <div class="db-user-pill">
          <div class="db-avatar">{{ userInitials }}</div>
          <div class="db-user-meta">
            <span class="db-user-name">{{ userFullName }}</span>
            <span class="db-user-role">{{ userRoleLabel }}</span>
          </div>
        </div>
        <button class="db-logout-btn" @click="logout" v-tooltip.top="'خروج'">
          <i class="pi pi-sign-out"></i>
        </button>
      </div>
    </aside>

    <!-- ══ Main ════════════════════════════════════════════ -->
    <main class="db-main">

      <!-- Mobile header (only visible on small screens) -->
      <header class="db-mobile-header">
        <div class="db-mobile-brand">
          <div class="db-logo-icon sm"><i class="pi pi-android"></i></div>
          <span class="db-logo-text">OrthoAI</span>
        </div>
        <div class="db-mobile-header-actions">
          <button v-if="!isExpert" class="db-mobile-icon-btn" @click="isAddressVisible = true" v-tooltip.bottom="'آدرس‌های من'">
            <i class="pi pi-map-marker"></i>
          </button>
          <button class="db-mobile-icon-btn" @click="isPasswordVisible = true" v-tooltip.bottom="'تغییر رمز'">
            <i class="pi pi-lock"></i>
          </button>
          <div class="db-avatar sm">{{ userInitials }}</div>
          <button class="db-logout-btn" @click="logout">
            <i class="pi pi-sign-out"></i>
          </button>
        </div>
      </header>

      <!-- Desktop top bar -->
      <header class="db-topbar">
        <div class="db-page-title">
          <span class="db-breadcrumb">پنل کاربری</span>
          <h1>داشبرد سفارشات</h1>
        </div>
        <Button
          v-if="!isExpert"
          class="db-new-btn"
          icon="pi pi-plus"
          label="سفارش جدید"
          @click="openNewOrderDialog"
        />
      </header>

      <!-- Stat cards -->
      <section class="db-stats">
        <!-- کارت پیش‌نویس — فقط برای مشتری -->
        <div v-if="!isExpert && draftOrders > 0" class="db-stat-card db-stat-amber" @click="statusFilters.draft = !statusFilters.draft" style="cursor:pointer">
          <div class="db-stat-icon"><i class="pi pi-save"></i></div>
          <div class="db-stat-body">
            <span class="db-stat-val">{{ draftOrders }}</span>
            <span class="db-stat-lbl">پیش‌نویس ناتمام</span>
          </div>
          <div class="db-stat-bg-icon"><i class="pi pi-save"></i></div>
        </div>
        <div class="db-stat-card db-stat-blue">
          <div class="db-stat-icon"><i class="pi pi-clock"></i></div>
          <div class="db-stat-body">
            <span class="db-stat-val">{{ pendingOrders }}</span>
            <span class="db-stat-lbl">در انتظار بررسی</span>
          </div>
          <div class="db-stat-bg-icon"><i class="pi pi-clock"></i></div>
        </div>
        <div class="db-stat-card db-stat-violet">
          <div class="db-stat-icon"><i class="pi pi-spin pi-cog"></i></div>
          <div class="db-stat-body">
            <span class="db-stat-val">{{ inProgressOrders }}</span>
            <span class="db-stat-lbl">در جریان</span>
          </div>
          <div class="db-stat-bg-icon"><i class="pi pi-cog"></i></div>
        </div>
        <div class="db-stat-card db-stat-green">
          <div class="db-stat-icon"><i class="pi pi-check-circle"></i></div>
          <div class="db-stat-body">
            <span class="db-stat-val">{{ shippedOrders }}</span>
            <span class="db-stat-lbl">ارسال شده</span>
          </div>
          <div class="db-stat-bg-icon"><i class="pi pi-check-circle"></i></div>
        </div>
        <div class="db-stat-card db-stat-slate">
          <div class="db-stat-icon"><i class="pi pi-list"></i></div>
          <div class="db-stat-body">
            <span class="db-stat-val">{{ orders.length }}</span>
            <span class="db-stat-lbl">کل سفارشات</span>
          </div>
          <div class="db-stat-bg-icon"><i class="pi pi-list"></i></div>
        </div>
      </section>

      <!-- راهنمای سفارش (فقط مشتری) -->
      <div v-if="!isExpert" class="db-guide-banner">
        <div class="db-guide-icon">📋</div>
        <div class="db-guide-body">
          <strong>اولین بار است سفارش می‌دهید؟</strong>
          <p>راهنمای تصویری کامل نحوه پر کردن فرم و گرفتن عکس‌های صحیح را مطالعه کنید.</p>
        </div>
        <router-link to="/order-guide" class="db-guide-btn">
          <i class="pi pi-arrow-left"></i>
          مشاهده راهنما
        </router-link>
      </div>

      <!-- Orders panel -->
      <section class="db-panel">

        <!-- Panel header -->
        <div class="db-panel-header">
          <h2 class="db-panel-title">
            <i class="pi pi-table"></i>
            لیست سفارشات
          </h2>

          <div class="db-panel-controls">
            <!-- Search -->
            <div class="db-search">
              <i class="pi pi-search"></i>
              <input
                v-model="searchQuery"
                type="text"
                placeholder="جستجو..."
                class="db-search-input"
              />
            </div>

            <!-- Filter chips -->
            <div class="db-chips">
              <button v-if="!isExpert"
                class="db-chip"
                :class="{ 'db-chip-active db-chip-amber': statusFilters.draft }"
                @click="statusFilters.draft = !statusFilters.draft"
              ><i class="pi pi-save"></i> پیش‌نویس</button>
              <button
                class="db-chip"
                :class="{ 'db-chip-active db-chip-blue': statusFilters.pending }"
                @click="statusFilters.pending = !statusFilters.pending"
              >در انتظار</button>
              <button
                class="db-chip"
                :class="{ 'db-chip-active db-chip-green': statusFilters.confirmed }"
                @click="statusFilters.confirmed = !statusFilters.confirmed"
              >تایید شده</button>
              <button
                class="db-chip"
                :class="{ 'db-chip-active db-chip-red': statusFilters.rejected }"
                @click="statusFilters.rejected = !statusFilters.rejected"
              >رد شده</button>
            </div>
          </div>
        </div>

        <!-- Desktop table -->
        <DataTable
          :value="filteredOrders"
          :paginator="true"
          :rows="10"
          :rowsPerPageOptions="[5, 10, 20, 50]"
          class="db-table desktop-table"
          stripedRows
          responsiveLayout="scroll"
          :pt="{
            headerRow: { class: 'db-table-head' }
          }"
        >
          <Column field="shortId" header="کد رهگیری" sortable>
            <template #body="{ data }">
              <span class="db-code-badge">{{ data.shortId }}</span>
            </template>
          </Column>
          <Column field="patientName" header="نام بیمار" sortable>
            <template #body="{ data }">
              <div class="db-patient-cell">
                <div class="db-patient-avatar">{{ (data.patientName || '؟')[0] }}</div>
                <span>{{ data.patientName || '—' }}</span>
              </div>
            </template>
          </Column>
          <Column field="status" header="وضعیت" sortable>
            <template #body="{ data }">
              <span class="db-status-badge" :class="'db-s-' + data.status">
                {{ getStatusLabel(data.status) }}
              </span>
            </template>
          </Column>
          <Column field="createdAt" header="تاریخ ثبت" sortable>
            <template #body="{ data }">
              <span class="db-date-cell">
                <i class="pi pi-calendar"></i>
                {{ formatDate(data.createdAt) }}
              </span>
            </template>
          </Column>
          <Column header="عملیات" style="min-width:210px">
            <template #body="{ data }">
              <div class="db-actions">
                <!-- پیش‌نویس: دکمه تکمیل پررنگ + حذف -->
                <template v-if="data.status === 'Draft'">
                  <button class="db-act-btn db-act-complete" v-tooltip.top="'تکمیل سفارش'" @click="openEditOrder(data)">
                    <i class="pi pi-pencil"></i>
                  </button>
                  <button class="db-act-btn db-act-delete" v-tooltip.top="'حذف پیش‌نویس'" @click="confirmDeleteOrder(data.id)">
                    <i class="pi pi-trash"></i>
                  </button>
                </template>

                <!-- سایر وضعیت‌ها -->
                <template v-else>
                  <button class="db-act-btn db-act-view" v-tooltip.top="'مشاهده'" @click="openEditOrder(data)">
                    <i class="pi pi-eye"></i>
                  </button>
                  <button class="db-act-btn db-act-timeline" v-tooltip.top="'گردش کار'" @click="openTimeline(data)">
                    <i class="pi pi-list-check"></i>
                  </button>
                  <button class="db-act-btn db-act-chat"
                    v-tooltip.top="isExpert ? 'گفتگو با مشتری' : 'گفتگو'"
                    @click="openChat(data, 'CE')"
                    :class="{ 'has-unread': getUnread(data.id, 'CE') > 0 }">
                    <i class="pi pi-comments"></i>
                    <span v-if="getUnread(data.id, 'CE') > 0" class="db-unread-badge">{{ getUnread(data.id, 'CE') }}</span>
                  </button>
                  <button v-if="isExpert"
                    class="db-act-btn db-act-workshop"
                    v-tooltip.top="'گفتگو با کارگاه'"
                    @click="openChat(data, 'EW')"
                    :class="{ 'has-unread': getUnread(data.id, 'EW') > 0 }">
                    <i class="pi pi-wrench"></i>
                    <span v-if="getUnread(data.id, 'EW') > 0" class="db-unread-badge">{{ getUnread(data.id, 'EW') }}</span>
                  </button>
                  <button v-if="data.status === 'Pending'"
                    class="db-act-btn db-act-delete"
                    v-tooltip.top="'حذف'"
                    @click="confirmDeleteOrder(data.id)">
                    <i class="pi pi-trash"></i>
                  </button>
                </template>
              </div>
            </template>
          </Column>
        </DataTable>

        <!-- Mobile cards -->
        <div class="db-mobile-list">
          <div
            v-for="order in filteredOrders"
            :key="order.id"
            class="db-mobile-card"
          >
            <div class="db-mc-top">
              <div class="db-mc-patient">
                <div class="db-patient-avatar sm">{{ (order.patientName || '؟')[0] }}</div>
                <div class="db-mc-meta">
                  <span class="db-mc-name">{{ order.patientName || '—' }}</span>
                  <span class="db-mc-code"><i class="pi pi-hashtag"></i> {{ order.shortId }}</span>
                </div>
              </div>
              <span class="db-status-badge" :class="'db-s-' + order.status">
                {{ getStatusLabel(order.status) }}
              </span>
            </div>
            <div class="db-mc-bottom">
              <span class="db-date-cell"><i class="pi pi-calendar"></i> {{ formatDate(order.createdAt) }}</span>
              <div class="db-actions">
                <!-- پیش‌نویس: تکمیل + حذف -->
                <template v-if="order.status === 'Draft'">
                  <button class="db-act-btn db-act-complete" v-tooltip.top="'تکمیل سفارش'" @click="openEditOrder(order)">
                    <i class="pi pi-pencil"></i>
                  </button>
                  <button class="db-act-btn db-act-delete" v-tooltip.top="'حذف پیش‌نویس'" @click="confirmDeleteOrder(order.id)">
                    <i class="pi pi-trash"></i>
                  </button>
                </template>

                <!-- سایر وضعیت‌ها -->
                <template v-else>
                  <button class="db-act-btn db-act-view" @click="openEditOrder(order)"><i class="pi pi-eye"></i></button>
                  <button class="db-act-btn db-act-timeline" @click="openTimeline(order)"><i class="pi pi-list-check"></i></button>
                  <button class="db-act-btn db-act-chat" @click="openChat(order, 'CE')" :class="{ 'has-unread': getUnread(order.id, 'CE') > 0 }">
                    <i class="pi pi-comments"></i>
                    <span v-if="getUnread(order.id, 'CE') > 0" class="db-unread-badge">{{ getUnread(order.id, 'CE') }}</span>
                  </button>
                  <button v-if="isExpert" class="db-act-btn db-act-workshop" @click="openChat(order, 'EW')" :class="{ 'has-unread': getUnread(order.id, 'EW') > 0 }">
                    <i class="pi pi-wrench"></i>
                    <span v-if="getUnread(order.id, 'EW') > 0" class="db-unread-badge">{{ getUnread(order.id, 'EW') }}</span>
                  </button>
                  <button v-if="order.status === 'Pending'" class="db-act-btn db-act-delete" @click="confirmDeleteOrder(order.id)"><i class="pi pi-trash"></i></button>
                </template>
              </div>
            </div>
          </div>
          <div v-if="filteredOrders.length === 0" class="db-empty">
            <i class="pi pi-inbox"></i>
            <span>سفارشی یافت نشد</span>
          </div>
        </div>

      </section>
    </main>

    <!-- Dialogs -->
    <OrderDialog
      v-model:visible="isOrderDialogVisible"
      :order-id="selectedOrderId"
      :is-edit="isEditMode"
      :is-expert="isExpert"
      :order-status="selectedOrderStatus"
      @saved="fetchOrders"
    />
    <OrderTimelineDialog v-model:visible="isTimelineVisible" :order-id="timelineOrderId" />

    <ChatDialog
      v-model:visible="isChatVisible"
      :order-id="chatOrderId"
      :segment="chatSegment"
      @update:visible="onChatClose"
    />

    <AddressDialog v-model:visible="isAddressVisible" />
    <ChangePasswordDialog v-model="isPasswordVisible" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'

import OrderDialog from '@/dialogs/OrderDialog.vue'
import OrderTimelineDialog from '@/dialogs/OrderTimelineDialog.vue'
import ChatDialog from '@/dialogs/ChatDialog.vue'
import AddressDialog from '@/dialogs/AddressDialog.vue'
import ChangePasswordDialog from '@/dialogs/ChangePasswordDialog.vue'

// ── dialog state ──────────────────────────────────────
const isOrderDialogVisible = ref(false)
const isAddressVisible  = ref(false)
const isPasswordVisible = ref(false)
const selectedOrderId = ref(null)
const selectedOrderStatus = ref(null)
const isEditMode = ref(false)
const isTimelineVisible = ref(false)
const timelineOrderId = ref(null)
const openTimeline = (order) => { timelineOrderId.value = order.id; isTimelineVisible.value = true }

// ── Chat ──────────────────────────────────────────────
const isChatVisible = ref(false)
const chatOrderId   = ref(null)
const chatSegment   = ref('Customer_Expert')

// دو map جداگانه: مشتری↔کارشناس و کارشناس↔کارگاه
const msgCountsCE = ref({})   // Customer_Expert
const msgCountsEW = ref({})   // Expert_Workshop

// پیشوند role+segment تضمین می‌کند که کلیدها با هم تداخل نداشته باشند
const STORAGE_KEY = (id, seg = 'CE') => `chat_seen_${userRole.value || 'u'}_${seg}_${id}`

// seg: 'CE' = Customer_Expert | 'EW' = Expert_Workshop
const getUnread = (orderId, seg = 'CE') => {
  const map   = seg === 'EW' ? msgCountsEW.value : msgCountsCE.value
  const total = map[orderId] ?? 0
  const seen  = parseInt(localStorage.getItem(STORAGE_KEY(orderId, seg)) || '0', 10)
  return Math.max(0, total - seen)
}

const openChat = (order, seg = 'CE') => {
  chatOrderId.value = order.id
  chatSegment.value = seg === 'EW' ? 'Expert_Workshop' : 'Customer_Expert'
  isChatVisible.value = true
}

const onChatClose = (val) => {
  isChatVisible.value = val
  if (!val && chatOrderId.value) {
    const isEW  = chatSegment.value === 'Expert_Workshop'
    const seg   = isEW ? 'EW' : 'CE'
    const total = (isEW ? msgCountsEW.value : msgCountsCE.value)[chatOrderId.value] ?? 0
    localStorage.setItem(STORAGE_KEY(chatOrderId.value, seg), String(total))
  }
}

const fetchMsgCounts = async () => {
  try {
    const token = localStorage.getItem('token')
    const res = await api.get('/chat/my-counts', {
      headers: { Authorization: `Bearer ${token}` }
    })
    const mapCE = {}
    const mapEW = {}
    for (const item of res.data) {
      const id    = item.orderId ?? item.order_id
      const count = parseInt(item.count ?? item.messageCount ?? 0, 10)
      const seg   = item.segment ?? ''
      if (seg === 'Expert_Workshop') {
        mapEW[id] = count
      } else {
        mapCE[id] = count  // Customer_Expert یا بدون segment (مشتری)
      }
    }
    msgCountsCE.value = mapCE
    msgCountsEW.value = mapEW
  } catch {}
}
const openEditOrder = (order) => { selectedOrderId.value = order.id; selectedOrderStatus.value = order.status; isEditMode.value = true; isOrderDialogVisible.value = true }
const openNewOrderDialog = () => { selectedOrderId.value = null; selectedOrderStatus.value = null; isEditMode.value = false; isOrderDialogVisible.value = true }

// ── delete ────────────────────────────────────────────
const confirm = useConfirm()
const toast = useToast()

const confirmDeleteOrder = (orderId) => {
  confirm.require({
    message: 'آیا از حذف این سفارش اطمینان دارید؟ این عملیات غیرقابل بازگشت است.',
    header: 'تایید حذف سفارش',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    acceptLabel: 'بله، حذف شود',
    rejectLabel: 'انصراف',
    accept: async () => {
      try {
        await api.delete(`/order/${orderId}`)
        toast.add({ severity: 'success', summary: 'حذف موفق', detail: 'سفارش با موفقیت حذف شد', life: 3000 })
        await fetchOrders()
      } catch (err) {
        const msg = err?.response?.data || 'حذف سفارش با خطا مواجه شد'
        toast.add({ severity: 'error', summary: 'خطا', detail: msg, life: 4000 })
      }
    },
  })
}

// ── data ──────────────────────────────────────────────
const router = useRouter()
const orders = ref([])
const searchQuery = ref('')
const userFullName = ref('')
const userRole = ref('')

const statusFilters = ref({ draft: false, pending: false, confirmed: false, rejected: false })

const draftOrders     = computed(() => orders.value.filter(o => o.status === 'Draft').length)
const pendingOrders   = computed(() => orders.value.filter(o => o.status === 'Pending').length)
const inProgressOrders = computed(() => orders.value.filter(o => ['SentToWorkshop','InProduction','UnderReview','RebuildRequired','Delivered'].includes(o.status)).length)
const shippedOrders   = computed(() => orders.value.filter(o => o.status === 'Shipped').length)

const getStatusLabel = (s) => ({
  Draft:              'پیش‌نویس',
  Pending:            'سفارش جدید',
  UnderExpertise:     'در حال کارشناسی',
  ReturnedToCustomer: 'عودت به مشتری',
  ReReview:           'کارشناسی مجدد',
  RevisionRequired:   'اصلاحیه',
  Rejected:           'رد شده',
  Confirmed:          'تایید شده',
  SentToWorkshop:     'ارسال به کارگاه',
  InProduction:       'در حال ساخت',
  UnderReview:        'در انتظار بازبینی',
  RebuildRequired:    'ساخت مجدد',
  Delivered:          'در حال ارسال',
  Shipped:            'ارسال شده',
})[s] ?? s ?? '—'

const filteredOrders = computed(() => {
  let result = orders.value
  const active = []
  if (statusFilters.value.draft)     active.push('Draft')
  if (statusFilters.value.pending)   active.push('Pending')
  if (statusFilters.value.confirmed) active.push('Confirmed')
  if (statusFilters.value.rejected)  active.push('Rejected')
  if (active.length) result = result.filter(o => active.includes(o.status))
  if (!searchQuery.value) return result
  const q = searchQuery.value.toLowerCase()
  return result.filter(o =>
    (o.id && o.id.toLowerCase().includes(q)) ||
    (o.patientName && o.patientName.toLowerCase().includes(q)) ||
    (o.shortId && o.shortId.toLowerCase().includes(q))
  )
})

const userInitials = computed(() =>
  userFullName.value.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
)
const userRoleLabel = computed(() =>
  ({ Admin: 'مدیر', Expert: 'کارشناس', Customer: 'مشتری' })[userRole.value] || userRole.value
)
const isExpert = computed(() => userRole.value === 'Expert')

const formatDate = (d) => d ? new Intl.DateTimeFormat('fa-IR').format(new Date(d)) : ''

const fetchOrders = async () => {
  try {
    const token = localStorage.getItem('token')
    const res = await api.get('/order', { headers: { Authorization: `Bearer ${token}` } })
    orders.value = res.data.map(o => ({
      ...o,
      patientName: o.patient_name,
      status: o.current_status,
      createdAt: o.created_at,
      shortId: o.id.slice(-12),
    }))
  } catch (e) {
    console.error('خطا در دریافت سفارشات:', e)
  }
}

const logout = () => { localStorage.removeItem('token'); router.push('/login') }

let pollTimer = null

onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) { router.push('/login'); return }
  try {
    const p = JSON.parse(atob(token.split('.')[1]))
    userFullName.value = p['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || 'کاربر'
    userRole.value = p['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || ''
  } catch { router.push('/login'); return }
  fetchOrders()
  fetchMsgCounts()
  pollTimer = setInterval(fetchMsgCounts, 30_000)
})

onUnmounted(() => { if (pollTimer) clearInterval(pollTimer) })
</script>

<style scoped>
/* ── Reset / Base ──────────────────────────────────── */
*, *::before, *::after { box-sizing: border-box; }

.db-root {
  display: flex;
  min-height: 100vh;
  background: #f1f5f9;
  font-family: 'Vazirmatn', sans-serif;
  direction: rtl;
}

/* ══ Sidebar ══════════════════════════════════════════ */
.db-sidebar {
  width: 240px;
  background: #0f172a;
  display: flex;
  flex-direction: column;
  padding: 0;
  flex-shrink: 0;
  position: sticky;
  top: 0;
  height: 100vh;
}

.db-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 1.6rem 1.4rem 1.2rem;
  border-bottom: 1px solid #1e293b;
}
.db-logo-icon {
  width: 38px; height: 38px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1.1rem;
}
.db-logo-text {
  font-size: 1.2rem; font-weight: 800;
  color: #f8fafc; letter-spacing: 1px;
}

.db-nav {
  flex: 1;
  padding: 1rem 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.db-nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0.65rem 1rem;
  border-radius: 10px;
  color: #94a3b8;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s;
}
.db-nav-item:hover { background: #1e293b; color: #e2e8f0; }
.db-nav-item.active { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff; font-weight: 600; }
.db-nav-item .pi { font-size: 1rem; }
.db-nav-guide {
  text-decoration: none;
  color: #14b8a6;
  border: 1px dashed rgba(20,184,166,.35);
  margin-top: 4px;
}
.db-nav-guide:hover { background: rgba(20,184,166,.12); color: #2dd4bf; border-color: #14b8a6; }

/* ── Guide banner ── */
.db-guide-banner {
  display: flex;
  align-items: center;
  gap: 16px;
  background: linear-gradient(135deg, rgba(99,102,241,.12), rgba(139,92,246,.08));
  border: 1px solid rgba(99,102,241,.25);
  border-radius: 14px;
  padding: 16px 20px;
  margin-bottom: 20px;
}
.db-guide-icon { font-size: 32px; flex-shrink: 0; }
.db-guide-body { flex: 1; }
.db-guide-body strong { display: block; font-size: 14px; font-weight: 700; color: #e2e8f0; margin-bottom: 3px; }
.db-guide-body p { font-size: 12px; color: #94a3b8; margin: 0; line-height: 1.5; }
.db-guide-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(99,102,241,.2);
  border: 1px solid rgba(99,102,241,.4);
  color: #a5b4fc;
  border-radius: 8px;
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  transition: all .2s;
  flex-shrink: 0;
}
.db-guide-btn:hover { background: rgba(99,102,241,.35); color: #c7d2fe; }
@media (max-width: 600px) {
  .db-guide-banner { flex-wrap: wrap; }
  .db-guide-btn { width: 100%; justify-content: center; }
}

.db-sidebar-footer {
  padding: 1rem;
  border-top: 1px solid #1e293b;
  display: flex;
  align-items: center;
  gap: 8px;
}
.db-user-pill {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.db-avatar {
  width: 36px; height: 36px; border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff; font-weight: 700; font-size: 0.9rem;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.db-user-meta { display: flex; flex-direction: column; min-width: 0; }
.db-user-name { font-size: 0.82rem; font-weight: 600; color: #e2e8f0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.db-user-role { font-size: 0.72rem; color: #64748b; }

.db-logout-btn {
  width: 32px; height: 32px; border-radius: 8px;
  background: #1e293b; border: none;
  color: #ef4444; font-size: 0.9rem;
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  transition: background 0.2s;
  flex-shrink: 0;
}
.db-logout-btn:hover { background: #ef44441a; }

.db-mobile-icon-btn {
  width: 32px; height: 32px; border-radius: 8px;
  background: rgba(99,102,241,0.15); border: none;
  color: #a5b4fc; font-size: 0.9rem;
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  transition: background 0.2s;
  flex-shrink: 0;
}
.db-mobile-icon-btn:hover { background: rgba(99,102,241,0.3); }

/* ══ Main ══════════════════════════════════════════════ */
.db-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 1.8rem 2rem;
  min-width: 0;
  overflow-x: hidden;
}

/* Top bar */
.db-topbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}
.db-breadcrumb { font-size: 0.78rem; color: #94a3b8; display: block; margin-bottom: 2px; }
.db-topbar h1 { margin: 0; font-size: 1.4rem; font-weight: 800; color: #0f172a; }

.db-new-btn {
  background: linear-gradient(135deg, #6366f1, #8b5cf6) !important;
  border: none !important;
  border-radius: 10px !important;
  padding: 0.65rem 1.3rem !important;
  font-family: 'Vazirmatn', sans-serif !important;
  font-weight: 600 !important;
  box-shadow: 0 4px 14px rgba(99,102,241,0.35) !important;
  transition: all 0.2s !important;
}
.db-new-btn:hover { transform: translateY(-2px) !important; box-shadow: 0 6px 20px rgba(99,102,241,0.45) !important; }

/* ── Stat cards ───────────────────────────────────── */
.db-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.2rem;
}
.db-stat-card {
  border-radius: 16px;
  padding: 1.3rem 1.4rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  position: relative;
  overflow: hidden;
  color: #fff;
  box-shadow: 0 4px 18px rgba(0,0,0,0.12);
}
.db-stat-amber  { background: linear-gradient(135deg, #f59e0b, #d97706); }
.db-stat-blue   { background: linear-gradient(135deg, #3b82f6, #1d4ed8); }
.db-stat-violet { background: linear-gradient(135deg, #8b5cf6, #6d28d9); }
.db-stat-green  { background: linear-gradient(135deg, #10b981, #059669); }
.db-stat-slate  { background: linear-gradient(135deg, #475569, #1e293b); }

.db-stat-icon {
  width: 48px; height: 48px; border-radius: 14px;
  background: rgba(255,255,255,0.2);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.3rem; flex-shrink: 0;
}
.db-stat-body { display: flex; flex-direction: column; z-index: 1; }
.db-stat-val { font-size: 2rem; font-weight: 800; line-height: 1; }
.db-stat-lbl { font-size: 0.8rem; opacity: 0.85; margin-top: 4px; }

.db-stat-bg-icon {
  position: absolute;
  left: -10px; bottom: -12px;
  font-size: 5rem;
  opacity: 0.08;
}

/* ── Orders panel ─────────────────────────────────── */
.db-panel {
  background: #fff;
  border-radius: 18px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
  overflow: hidden;
}

.db-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 1.2rem 1.5rem;
  border-bottom: 1px solid #f1f5f9;
}
.db-panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}
.db-panel-title .pi { color: #6366f1; }

.db-panel-controls {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  flex-wrap: wrap;
}

/* Search */
.db-search {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 0.45rem 0.9rem;
  transition: border-color 0.2s;
}
.db-search:focus-within { border-color: #6366f1; }
.db-search .pi { color: #94a3b8; font-size: 0.85rem; }
.db-search-input {
  border: none; outline: none;
  background: transparent;
  font-family: 'Vazirmatn', sans-serif;
  font-size: 0.88rem;
  color: #334155;
  width: 180px;
}
.db-search-input::placeholder { color: #cbd5e1; }

/* Filter chips */
.db-chips { display: flex; gap: 6px; }
.db-chip {
  padding: 0.35rem 0.9rem;
  border-radius: 20px;
  border: 1.5px solid #e2e8f0;
  background: #f8fafc;
  font-family: 'Vazirmatn', sans-serif;
  font-size: 0.8rem;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}
.db-chip:hover { border-color: #c7d2fe; background: #eef2ff; color: #4338ca; }
.db-chip-active { font-weight: 600; }
.db-chip-amber { border-color: #f59e0b; background: #fffbeb; color: #d97706; }
.db-chip-blue  { border-color: #3b82f6; background: #eff6ff; color: #1d4ed8; }
.db-chip-green { border-color: #10b981; background: #ecfdf5; color: #059669; }
.db-chip-red   { border-color: #ef4444; background: #fef2f2; color: #dc2626; }

/* ── Table ────────────────────────────────────────── */
.db-table { font-family: 'Vazirmatn', sans-serif; }

:deep(.db-table .p-datatable-thead > tr > th) {
  background: #f8fafc !important;
  color: #64748b !important;
  font-size: 0.8rem !important;
  font-weight: 700 !important;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 0.9rem 1.2rem !important;
  border-bottom: 2px solid #e2e8f0 !important;
}
:deep(.db-table .p-datatable-tbody > tr > td) {
  padding: 0.85rem 1.2rem !important;
  border-bottom: 1px solid #f1f5f9 !important;
  vertical-align: middle;
  font-size: 0.9rem;
  color: #334155;
}
:deep(.db-table .p-datatable-tbody > tr:hover > td) {
  background: #fafbff !important;
}
:deep(.db-table .p-paginator) {
  background: #f8fafc !important;
  border-top: 1px solid #e2e8f0 !important;
  font-family: 'Vazirmatn', sans-serif !important;
  padding: 0.7rem 1.2rem !important;
}

/* Code badge */
.db-code-badge {
  font-family: 'Courier New', monospace;
  font-size: 0.78rem;
  background: #f1f5f9;
  color: #6366f1;
  padding: 3px 10px;
  border-radius: 6px;
  letter-spacing: 0.5px;
  font-weight: 600;
}

/* Patient cell */
.db-patient-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}
.db-patient-avatar {
  width: 32px; height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #c7d2fe, #a5b4fc);
  color: #4338ca;
  font-weight: 700;
  font-size: 0.85rem;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.db-patient-avatar.sm { width: 28px; height: 28px; font-size: 0.78rem; }

/* Date cell */
.db-date-cell {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #64748b;
  font-size: 0.85rem;
}
.db-date-cell .pi { font-size: 0.75rem; color: #94a3b8; }

/* Status badges */
.db-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.76rem;
  font-weight: 700;
  padding: 3px 12px;
  border-radius: 20px;
  white-space: nowrap;
}
.db-s-Draft             { background: #f8fafc; color: #64748b; border: 1px solid #e2e8f0; }
.db-s-Pending           { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
.db-s-UnderExpertise    { background: #eef2ff; color: #4338ca; border: 1px solid #a5b4fc; }
.db-s-ReturnedToCustomer{ background: #fff7ed; color: #c2410c; border: 1px solid #fdba74; }
.db-s-ReReview          { background: #f0fdfa; color: #0f766e; border: 1px solid #5eead4; }
.db-s-RevisionRequired  { background: #fffbeb; color: #d97706; border: 1px solid #fde68a; }
.db-s-Rejected          { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }
.db-s-Confirmed         { background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; }
.db-s-SentToWorkshop    { background: #f5f3ff; color: #7c3aed; border: 1px solid #ddd6fe; }
.db-s-InProduction      { background: #fff7ed; color: #ea580c; border: 1px solid #fed7aa; }
.db-s-UnderReview      { background: #ecfeff; color: #0891b2; border: 1px solid #a5f3fc; }
.db-s-RebuildRequired  { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }
.db-s-Delivered        { background: #fffbeb; color: #d97706; border: 1px solid #fde68a; }
.db-s-Shipped          { background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; }
.db-s-Draft            { background: #f8fafc; color: #64748b; border: 1px solid #e2e8f0; }

/* Action buttons */
.db-actions { display: flex; align-items: center; gap: 5px; }
.db-act-btn {
  width: 32px; height: 32px; border-radius: 8px;
  border: none; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.82rem;
  transition: all 0.18s;
}
.db-act-complete { background: #fffbeb; color: #d97706; border: 1.5px solid #fde68a; }
.db-act-complete:hover { background: #f59e0b; color: #fff; border-color: #f59e0b; }
.db-act-view     { background: #eff6ff; color: #2563eb; }
.db-act-view:hover { background: #2563eb; color: #fff; }
.db-act-timeline { background: #f5f3ff; color: #7c3aed; }
.db-act-timeline:hover { background: #7c3aed; color: #fff; }
.db-act-delete   { background: #fef2f2; color: #dc2626; }
.db-act-delete:hover { background: #dc2626; color: #fff; }

/* چت مشتری↔کارشناس — سبز */
.db-act-chat     { background: #f0fdf4; color: #16a34a; position: relative; }
.db-act-chat:hover { background: #16a34a; color: #fff; }
.db-act-chat.has-unread { background: linear-gradient(135deg,#16a34a,#15803d); color: #fff; animation: chat-pulse 2s infinite; }

@keyframes chat-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(22,163,74,0.4); }
  50%       { box-shadow: 0 0 0 5px rgba(22,163,74,0); }
}

/* چت کارشناس↔کارگاه — نارنجی */
.db-act-workshop     { background: #fff7ed; color: #ea580c; position: relative; }
.db-act-workshop:hover { background: #ea580c; color: #fff; }
.db-act-workshop.has-unread { background: linear-gradient(135deg,#ea580c,#c2410c); color: #fff; animation: workshop-pulse 2s infinite; }

@keyframes workshop-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(234,88,12,0.4); }
  50%       { box-shadow: 0 0 0 5px rgba(234,88,12,0); }
}

.db-unread-badge {
  position: absolute;
  top: -5px; left: -5px;
  min-width: 17px; height: 17px;
  background: #ef4444; color: #fff;
  border-radius: 10px;
  font-size: 0.65rem; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  padding: 0 4px;
  border: 2px solid #fff;
  line-height: 1;
}

/* ── Mobile cards ─────────────────────────────────── */
.db-mobile-list { display: none; }

.db-mobile-card {
  border-bottom: 1px solid #f1f5f9;
  padding: 1rem 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}
.db-mobile-card:last-child { border-bottom: none; }
.db-mc-top { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; }
.db-mc-patient { display: flex; align-items: center; gap: 10px; }
.db-mc-meta { display: flex; flex-direction: column; }
.db-mc-name { font-size: 0.92rem; font-weight: 700; color: #0f172a; }
.db-mc-code { font-size: 0.75rem; color: #6366f1; display: flex; align-items: center; gap: 3px; }
.db-mc-bottom { display: flex; justify-content: space-between; align-items: center; }

.db-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 3rem 1rem;
  color: #94a3b8;
  font-size: 0.9rem;
}
.db-empty .pi { font-size: 2rem; opacity: 0.4; }

/* ── Mobile header ────────────────────────────────── */
.db-mobile-header {
  display: none;
  align-items: center;
  justify-content: space-between;
  background: #0f172a;
  border-radius: 14px;
  padding: 0.75rem 1rem;
  margin-bottom: 0.2rem;
}
.db-mobile-brand { display: flex; align-items: center; gap: 10px; }
.db-logo-icon.sm {
  width: 30px; height: 30px; border-radius: 8px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 0.9rem;
}
.db-mobile-header-actions { display: flex; align-items: center; gap: 10px; }
.db-avatar.sm {
  width: 32px; height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff; font-size: 0.78rem; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
}

/* ── Responsive ───────────────────────────────────── */
@media (max-width: 1200px) {
  .db-stats { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 900px) {
  .db-sidebar { display: none; }
  .db-main { padding: 1rem; }
  .db-stats { grid-template-columns: repeat(2, 1fr); gap: 0.8rem; }
  .db-stat-val { font-size: 1.5rem; }
  .db-mobile-header { display: flex; }
}

@media (max-width: 640px) {
  .db-stats { grid-template-columns: repeat(2, 1fr); }
  .desktop-table { display: none !important; }
  .db-mobile-list { display: block; }
  .db-panel-header { flex-direction: column; align-items: stretch; }
  .db-panel-controls { flex-direction: column; align-items: stretch; }
  .db-search { width: 100%; }
  .db-search-input { flex: 1; width: auto; }
  .db-topbar { flex-direction: column; align-items: flex-start; gap: 0.8rem; }
  .db-new-btn { width: 100% !important; justify-content: center !important; }
}
</style>
