<template>
  <div class="dashboard-container">
    <div class="dashboard-header">
      <div class="header-content">
        <div class="user-info">
          <Avatar :label="userInitials" class="user-avatar" shape="circle" />
          <div class="user-details">
            <span class="user-name">{{ userFullName }}</span>
            <span class="user-role">{{ userRoleLabel }}</span>
          </div>
        </div>
        <Button label="خروج" icon="pi pi-sign-out" class="logout-btn" @click="logout" />
      </div>
    </div>

    <div class="dashboard-content">
      <div class="stats-grid">
        <div class="stat-card">
          <i class="pi pi-clock stat-icon pending"></i>
          <div class="stat-info">
            <span class="stat-value">{{ pendingOrders }}</span>
            <span class="stat-label">در انتظار</span>
          </div>
        </div>
        <div class="stat-card">
          <i class="pi pi-check-circle stat-icon completed"></i>
          <div class="stat-info">
            <span class="stat-value">{{ completedOrders }}</span>
            <span class="stat-label">تکمیل شده</span>
          </div>
        </div>
        <div class="stat-card">
          <i class="pi pi-shopping-cart stat-icon total"></i>
          <div class="stat-info">
            <span class="stat-value">{{ orders.length }}</span>
            <span class="stat-label">کل سفارشات</span>
          </div>
        </div>
      </div>

      <div class="orders-section">
        <div class="section-header">
          <h2>سفارشات</h2>
        </div>

        <div class="dashboard-toolbar">
          <div class="search-wrapper">
            <i class="pi pi-search search-icon"></i>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="جستجوی سفارش (نام، کد، وضعیت)..."
              class="search-input"
            />
          </div>

          <div class="status-filters">
            <div class="filter-item">
              <label for="pending-toggle">در انتظار</label>
              <ToggleSwitch v-model="statusFilters.pending" inputId="pending-toggle" />
            </div>
            <div class="filter-item">
              <label for="confirmed-toggle">تایید شده</label>
              <ToggleSwitch v-model="statusFilters.confirmed" inputId="confirmed-toggle" />
            </div>
            <div class="filter-item">
              <label for="rejected-toggle">رد شده</label>
              <ToggleSwitch v-model="statusFilters.rejected" inputId="rejected-toggle" />
            </div>
          </div>

          <Button
            v-if="!isExpert"
            class="new-order-btn"
            icon="pi pi-plus"
            label="سفارش جدید"
            @click="openNewOrderDialog"
          />
        </div>

        <!-- ── دسکتاپ: جدول معمولی ── -->
        <DataTable
          :value="filteredOrders"
          :paginator="true"
          :rows="10"
          :rowsPerPageOptions="[5, 10, 20, 50]"
          class="orders-table desktop-table"
          stripedRows
          responsiveLayout="scroll"
        >
          <Column field="shortId" header="کد رهگیری" sortable>
            <template #body="slotProps">{{ slotProps.data.shortId }}</template>
          </Column>
          <Column field="patientName" header="نام بیمار" sortable>
            <template #body="slotProps">{{ slotProps.data.patientName }}</template>
          </Column>
          <Column field="status" header="وضعیت" sortable>
            <template #body="slotProps">
              <Tag
                :value="getStatusLabel(slotProps.data.status)"
                :severity="getStatusSeverity(slotProps.data.status)"
                class="status-tag"
              />
            </template>
          </Column>
          <Column field="createdAt" header="تاریخ ثبت" sortable>
            <template #body="slotProps">{{ formatDate(slotProps.data.createdAt) }}</template>
          </Column>
          <Column header="عملیات">
            <template #body="slotProps">
              <Button
                icon="pi pi-eye"
                class="p-button-rounded p-button-text"
                v-tooltip.top="'مشاهده / ویرایش'"
                @click="openEditOrder(slotProps.data)"
              />
              <Button
                icon="pi pi-list-check"
                class="p-button-rounded p-button-text"
                severity="help"
                v-tooltip.top="'گردش کار سفارش'"
                @click="openTimeline(slotProps.data)"
              />
              <Button
                v-if="slotProps.data.status === 'Pending'"
                icon="pi pi-trash"
                class="p-button-rounded p-button-text p-button-danger"
                v-tooltip.top="'حذف سفارش'"
                @click="confirmDeleteOrder(slotProps.data.id)"
              />
            </template>
          </Column>
        </DataTable>

        <!-- ── موبایل: کارت لیست ── -->
        <div class="mobile-orders">
          <div
            v-for="order in filteredOrders"
            :key="order.id"
            class="order-card"
            @click="openEditOrder(order)"
          >
            <div class="order-card-body">
              <div class="order-card-info">
                <span class="oc-name">{{ order.patientName || '—' }}</span>
                <span class="oc-code">
                  <i class="pi pi-hashtag"></i>
                  {{ order.shortId }}
                </span>
                <span class="oc-date">
                  <i class="pi pi-calendar"></i>
                  {{ formatDate(order.createdAt) }}
                </span>
              </div>
              <div class="order-card-side">
                <Tag
                  :value="getStatusLabel(order.status)"
                  :severity="getStatusSeverity(order.status)"
                  class="status-tag"
                />
                <i class="pi pi-chevron-left oc-arrow"></i>
              </div>
            </div>
          </div>
          <p v-if="filteredOrders.length === 0" class="mobile-empty">
            سفارشی یافت نشد.
          </p>
        </div>
      </div>
    </div>

    <OrderDialog
    v-model:visible="isOrderDialogVisible"
    :order-id="selectedOrderId"
    :is-edit="isEditMode"
    :is-expert="false"
    :order-status="selectedOrderStatus"
    @saved="fetchOrders"
    />

    <OrderTimelineDialog
      v-model:visible="isTimelineVisible"
      :order-id="timelineOrderId"
    />

    <ConfirmDialog />
    <Toast />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'

import OrderDialog from '@/dialogs/OrderDialog.vue';
import OrderTimelineDialog from '@/dialogs/OrderTimelineDialog.vue';
import ConfirmDialog from 'primevue/confirmdialog';
import Toast from 'primevue/toast';

const isOrderDialogVisible = ref(false);
const selectedOrderId = ref(null);
const selectedOrderStatus = ref(null);
const isEditMode = ref(false);

const isTimelineVisible = ref(false);
const timelineOrderId = ref(null);

const openTimeline = (order) => {
  timelineOrderId.value = order.id;
  isTimelineVisible.value = true;
};

const confirm = useConfirm();
const toast = useToast();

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
        await api.delete(`/order/${orderId}`);
        toast.add({ severity: 'success', summary: 'حذف موفق', detail: 'سفارش با موفقیت حذف شد', life: 3000 });
        await fetchOrders();
      } catch (err) {
        const msg = err?.response?.data || 'حذف سفارش با خطا مواجه شد';
        toast.add({ severity: 'error', summary: 'خطا', detail: msg, life: 4000 });
      }
    },
  });
};

const router = useRouter()
const orders = ref([])
const searchQuery = ref('')
const userFullName = ref('')
const userRole = ref('')
const pendingOrders = ref(0)
const completedOrders = ref(0)
const showNewDialog = ref(false)

const openNewOrderDialog = () => {
  selectedOrderId.value = null;
  selectedOrderStatus.value = null;
  isEditMode.value = false;
  isOrderDialogVisible.value = true;
};

const openEditOrder = (order) => {
  selectedOrderId.value = order.id;
  selectedOrderStatus.value = order.status;
  isEditMode.value = true;
  isOrderDialogVisible.value = true;
};

const statusFilters = ref({
  pending: false,
  confirmed: false,
  rejected: false,
})

const getStatusLabel = (s) => ({
  Pending:          'در انتظار',
  RevisionRequired: 'اصلاحیه',
  Rejected:         'رد شده',
  Confirmed:        'تایید شده',
  SentToWorkshop:   'ارسال به کارگاه',
  InProduction:     'در حال ساخت',
  UnderReview:      'در انتظار بازبینی',
  RebuildRequired:  'ساخت مجدد',
  Delivered:        'در حال ارسال',
  Shipped:          'ارسال شده',
  Draft:            'پیش‌نویس',
})[s] ?? s ?? '—'

const getStatusSeverity = (s) => ({
  Pending:          'info',
  RevisionRequired: 'warning',
  Confirmed:        'success',
  SentToWorkshop:   'help',
  InProduction:     'warn',
  UnderReview:      'contrast',
  RebuildRequired:  'danger',
  Delivered:        'warning',
  Shipped:          'success',
  Rejected:         'danger',
  Draft:            'secondary',
})[s] ?? 'secondary'

const filteredOrders = computed(() => {
  let result = orders.value

  // فیلتر بر اساس سوییچ‌های وضعیت
  const activeFilters = []
  if (statusFilters.value.pending) activeFilters.push('Pending')
  if (statusFilters.value.confirmed) activeFilters.push('Confirmed')
  if (statusFilters.value.rejected) activeFilters.push('Rejected')

  if (activeFilters.length > 0) {
    result = result.filter((o) => activeFilters.includes(o.status))
  }

  // فیلتر بر اساس جستجو
  if (!searchQuery.value) return result

  const q = searchQuery.value.toLowerCase()
  return result.filter(
    (o) =>
      (o.id && o.id.toLowerCase().includes(q)) ||
      (o.first_name && o.first_name.toLowerCase().includes(q)) ||
      (o.last_name && o.last_name.toLowerCase().includes(q)) ||
      (o.patientName && o.patientName.toLowerCase().includes(q)) ||
      (o.shortId && o.shortId.toLowerCase().includes(q)),
  )
})

const userInitials = computed(() => {
  const names = userFullName.value.split(' ')
  return names
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
})

const userRoleLabel = computed(() => {
  const roleMap = { Admin: 'مدیر', Expert: 'کارشناس', Customer: 'مشتری' }
  return roleMap[userRole.value] || userRole.value
})

const isExpert = computed(() => userRole.value === 'Expert')

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('fa-IR').format(date)
}

const fetchOrders = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await api.get('/order', {
      headers: { Authorization: `Bearer ${token}` },
    })

    orders.value = response.data.map((o) => ({
      ...o,
      patientName: o.patient_name,
      status: o.current_status,
      createdAt: o.created_at,
      shortId: o.id.slice(-12),
    }))

    pendingOrders.value = orders.value.filter((o) => o.status === 'Pending').length
    completedOrders.value = orders.value.filter((o) => o.status === 'Completed').length
  } catch (error) {
    console.error('خطا در دریافت سفارشات:', error)
  }
}

const viewOrder = (order) => {
  router.push(`/order/${order.id}`)
}

const openNewDialog = () => {
  showNewDialog.value = true
}

const logout = () => {
  localStorage.removeItem('token')
  router.push('/login')
}

onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }

  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    userFullName.value =
      payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || 'کاربر سیستم'
    userRole.value = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || ''
  } catch (e) {
    console.error('خطا در خواندن توکن:', e)
    router.push('/login')
    return
  }

  fetchOrders()
})
</script>

<style scoped>
.dashboard-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
  font-family: 'Vazirmatn', sans-serif;
  direction: rtl;
}

.dashboard-header {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-avatar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-weight: bold;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 600;
  font-size: 1.1rem;
  color: #2d3748;
}

.user-role {
  font-size: 0.9rem;
  color: #718096;
}

.logout-btn {
  background: #ef4444;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  transition: all 0.3s;
}

.logout-btn:hover {
  background: #dc2626;
  transform: translateY(-2px);
}

.dashboard-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s;
}

.stat-card:hover {
  transform: translateY(-4px);
}

.stat-icon {
  font-size: 2.5rem;
  padding: 1rem;
  border-radius: 12px;
}

.stat-icon.pending {
  background: #dbeafe;
  color: #3b82f6;
}

.stat-icon.completed {
  background: #d1fae5;
  color: #10b981;
}

.stat-icon.total {
  background: #fce7f3;
  color: #ec4899;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
  color: #2d3748;
}

.stat-label {
  font-size: 0.9rem;
  color: #718096;
}

.orders-section {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.section-header h2 {
  color: #2d3748;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
}

.dashboard-toolbar {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  align-items: center;
}

.search-wrapper {
  position: relative;
  flex: 1;
  min-width: 250px;
}

.search-icon {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.search-input {
  font-family: 'Vazirmatn', sans-serif;
  width: 100%;
  padding: 0.75rem 2.5rem 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 0.95rem;
  transition: all 0.3s;
}

.search-input:focus {
  outline: none;
  border-color: #667eea;
}

.status-filters {
  display: flex;
  gap: 1.5rem;
  align-items: center;
  padding: 0.5rem 1rem;
  background: #f9fafb;
  border-radius: 8px;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 0.6rem; /* فاصله بین متن و سوییچ */
}

.filter-item label {
  font-size: 0.9rem;
  color: #4b5563;
  cursor: pointer;
  white-space: nowrap;
}

.new-order-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  transition: all 0.3s;
  white-space: nowrap;
}

.new-order-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.orders-table {
  border-radius: 8px;
  overflow: hidden;
}

.status-tag {
  font-weight: 600;
  padding: 0.5rem 1rem;
  border-radius: 6px;
}

/* ── موبایل: کارت لیست ─────────────────── */
.mobile-orders { display: none; }

.order-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 1rem 1.1rem;
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.2s;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
}

.order-card:active {
  transform: scale(0.98);
  box-shadow: 0 1px 2px rgba(0,0,0,0.08);
}

.order-card-body {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.order-card-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex: 1;
  min-width: 0;
}

.oc-name {
  font-weight: 700;
  font-size: 1rem;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.oc-code {
  font-size: 0.8rem;
  color: #6366f1;
  letter-spacing: 0.5px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.oc-date {
  font-size: 0.78rem;
  color: #94a3b8;
  display: flex;
  align-items: center;
  gap: 4px;
}

.order-card-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  flex-shrink: 0;
}

.oc-arrow {
  color: #cbd5e1;
  font-size: 0.85rem;
}

.mobile-empty {
  text-align: center;
  color: #94a3b8;
  padding: 2rem 0;
  font-size: 0.95rem;
}
/* ────────────────────────────────────────── */

@media (max-width: 768px) {
  .dashboard-container {
    padding: 1rem;
  }

  .dashboard-toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .search-wrapper {
    width: 100%;
  }

  .status-filters {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .filter-item {
    justify-content: space-between;
  }

  .new-order-btn {
    width: 100%;
  }

  /* نمایش کارت، مخفی کردن جدول */
  .desktop-table { display: none; }
  .mobile-orders {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
}

:deep(.p-toggleswitch) {
  font-family: none !important;
}

:deep(.p-toggleswitch-slider:before) {
  /* اطمینان از اینکه هندل جابجا نمی‌شود */
  font-family: none !important;
}
</style>
