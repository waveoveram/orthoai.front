<template>
  <div class="min-h-screen bg-slate-950 text-slate-100 font-vazir p-4 lg:p-8">
    <header
      class="flex justify-between items-center mb-8 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-2xl"
    >
      <div class="text-right">
        <h1 class="text-2xl font-bold text-white">پنل مدیریت هوشمند Orthoai</h1>
        <p class="text-slate-400 text-sm mt-1">خوش آمدید، {{ userFullName }}</p>
      </div>
      <div class="flex items-center gap-4">
        <Tag :value="roleLabel" :severity="roleSeverity" class="px-4 py-2 text-sm" />
        <Button icon="pi pi-power-off" severity="danger" text rounded @click="handleLogout" />
      </div>
    </header>

    <div v-if="isExpert" class="space-y-8 animate-fade-in">
      <div class="flex justify-center py-10">
        <Button
          label="ورود به کارتابل بررسی سفارشات"
          icon="pi pi-list"
          class="p-button-lg"
          @click="$router.push('/expert-orders')"
        />
      </div>
    </div>

    <div v-else class="space-y-6 animate-fade-in">
      <div class="toolbar-row">
        <div class="switches-container">
          <label class="toggle-item">
            <div class="css-switch" :class="{ 'active yellow': filters.showPending }" @click="filters.showPending = !filters.showPending">
              <div class="css-switch-handle"></div>
            </div>
            <span class="toggle-label" style="color:#eab308">در انتظار</span>
          </label>
          <div class="toolbar-divider"></div>
          <label class="toggle-item">
            <div class="css-switch" :class="{ 'active green': filters.showConfirmed }" @click="filters.showConfirmed = !filters.showConfirmed">
              <div class="css-switch-handle"></div>
            </div>
            <span class="toggle-label" style="color:#22c55e">تایید شده</span>
          </label>
          <div class="toolbar-divider"></div>
          <label class="toggle-item">
            <div class="css-switch" :class="{ 'active red': filters.showRejected }" @click="filters.showRejected = !filters.showRejected">
              <div class="css-switch-handle"></div>
            </div>
            <span class="toggle-label" style="color:#ef4444">رد شده</span>
          </label>
        </div>

        <!-- جستجو -->
        <div class="search-wrapper">
          <i class="pi pi-search search-icon"></i>
          <input
            v-model="globalSearch"
            type="text"
            placeholder="جستجوی سریع (کد، نام، تاریخ)..."
            class="search-input"
          />
        </div>

        <!-- دکمه سفارش جدید -->
        <button @click="showOrderDialog = true" class="new-order-btn">
          <i class="pi pi-plus"></i>
          <span>سفارش جدید</span>
        </button>
      </div>

      <Card class="bg-slate-900 border-slate-800 shadow-xl overflow-hidden mt-4">
        <template #content>
          <DataTable
            :value="filteredOrders"
            class="p-datatable-sm custom-dark-table"
            :paginator="true"
            :rows="10"
          >
            <template #empty>
              <div class="text-center py-10 text-slate-500">موردی یافت نشد.</div>
            </template>

            <Column header="کد رهگیری">
              <template #body="p">
                <code class="code-badge">{{ p.data.id?.toString().slice(-12).toUpperCase() }}</code>
              </template>
            </Column>
            <Column field="patientName" header="نام بیمار"></Column>
            <Column field="createdAt" header="تاریخ ثبت">
              <template #body="p">{{
                p.data.createdAt ? new Date(p.data.createdAt).toLocaleDateString('fa-IR') : '---'
              }}</template>
            </Column>
            <Column header="وضعیت">
              <template #body="p">
                <Tag
                  :value="getStatusText(p.data.currentStatus)"
                  :severity="getStatusSeverity(p.data.currentStatus)"
                />
              </template>
            </Column>
            <Column header="عملیات">
              <template #body="p">
                <div class="flex gap-2">
                  <Button
                    icon="pi pi-pencil"
                    text
                    rounded
                    v-if="p.data.currentStatus === 'RevisionRequired'"
                    @click="editOrder(p.data)"
                  />
                  <Button icon="pi pi-eye" text rounded @click="viewDetails(p.data)" />
                </div>
              </template>
            </Column>
          </DataTable>
        </template>
      </Card>
    </div>

    <OrderDialog
      v-model:visible="showOrderDialog"
      :isEdit="isEditMode"
      :orderId="selectedOrderId"
      :formData="selectedOrderData"
      :orderStatus="selectedOrderData?.currentStatus"
      @saved="fetchData"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'

// کامپوننت‌ها
import ToggleSwitch from 'primevue/toggleswitch'
import InputText from 'primevue/inputtext'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Card from 'primevue/card'
import Button from 'primevue/button'
import OrderDialog from '@/dialogs/OrderDialog.vue'

const router = useRouter()
const myOrders = ref([])
const showOrderDialog = ref(false)
const isEditMode = ref(false)
const selectedOrderId = ref(null)
const selectedOrderData = ref(null)
const userFullName = ref(localStorage.getItem('user_fullname') || 'کاربر')
const userRole = ref('')
const globalSearch = ref('')

const filters = reactive({
  showPending: true,
  showConfirmed: true,
  showRejected: true,
})

const isExpert = computed(() => userRole.value === 'Expert' || userRole.value === 'Admin')

const filteredOrders = computed(() => {
  if (!myOrders.value) return []
  return myOrders.value.filter((order) => {
    const s = order.currentStatus
    const matchesStatus =
      (filters.showPending && (s === 'Pending' || s === 'RevisionRequired')) ||
      (filters.showConfirmed && s === 'Confirmed') ||
      (filters.showRejected && s === 'Rejected')

    if (!matchesStatus) return false
    if (!globalSearch.value.trim()) return true

    const term = globalSearch.value.toLowerCase()
    const idTail = (order.id || '').toString().slice(-12).toLowerCase()
    const name = (order.patientName || '').toLowerCase()
    return idTail.includes(term) || name.includes(term)
  })
})

const fetchData = async () => {
  try {
    const res = await api.get('/Order/my-orders')
    myOrders.value = res.data
  } catch (err) {
    console.error(err)
  }
}

const handleLogout = () => {
  localStorage.clear()
  router.push('/login')
}

const getStatusText = (s) => {
  const map = {
    Pending: 'در انتظار',
    RevisionRequired: 'نیاز به اصلاح',
    Confirmed: 'تایید شده',
    Rejected: 'رد شده',
  }
  return map[s] || s
}

const getStatusSeverity = (s) => {
  const map = {
    Pending: 'warning',
    RevisionRequired: 'danger',
    Confirmed: 'success',
    Rejected: 'danger',
  }
  return map[s] || 'info'
}

onMounted(() => {
  const token = localStorage.getItem('token')
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      userRole.value =
        payload['role'] || payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']
      fetchData()
    } catch {
      router.push('/login')
    }
  } else {
    router.push('/login')
  }
})

const roleLabel = computed(() =>
  userRole.value === 'Expert' ? 'کارشناس' : userRole.value === 'Admin' ? 'مدیر' : 'مشتری',
)
const roleSeverity = computed(() => (isExpert.value ? 'info' : 'success'))

// باز کردن دیالوگ برای ویرایش (فقط در حالت RevisionRequired)
const editOrder = (order) => {
  selectedOrderId.value = order.id
  selectedOrderData.value = { ...order }
  isEditMode.value = true
  showOrderDialog.value = true
}

// باز کردن دیالوگ برای مشاهده (همان OrderDialog در حالت isEdit=true)
const viewDetails = (order) => {
  selectedOrderId.value = order.id
  selectedOrderData.value = { ...order }
  isEditMode.value = true
  showOrderDialog.value = true
}
</script>

<style scoped>
.font-vazir {
  font-family: 'Vazirmatn', sans-serif;
  text-align: right;
  direction: rtl;
}

/* ───── نوار ابزار ───── */
.toolbar-row {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  gap: 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 10px 16px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
}

/* ───── سوییچ‌ها ───── */
.switches-container {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  gap: 10px;
  flex-shrink: 0;
}

.toggle-item {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  gap: 6px !important;
  flex-shrink: 0;
  cursor: pointer;
  user-select: none;
}

.toggle-label {
  font-family: 'Vazirmatn', sans-serif;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.toolbar-divider {
  width: 1px;
  height: 22px;
  background: #e2e8f0;
  flex-shrink: 0;
}

/* ───── CSS Switch خالص ───── */
.css-switch {
  position: relative;
  width: 36px;
  height: 20px;
  border-radius: 999px;
  background: #cbd5e1;
  flex-shrink: 0;
  cursor: pointer;
  transition: background 0.22s;
  overflow: hidden;
}

.css-switch-handle {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 4px rgba(0,0,0,0.25);
  transition: left 0.22s, transform 0.22s;
}

.css-switch.active .css-switch-handle {
  left: calc(100% - 17px);
}

.css-switch.active.yellow { background: #eab308; }
.css-switch.active.green  { background: #22c55e; }
.css-switch.active.red    { background: #ef4444; }

/* ───── باکس جستجو ───── */
.search-wrapper {
  position: relative;
  flex: 1;
  min-width: 0;
}

.search-icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  font-size: 13px;
  pointer-events: none;
}

.search-input {
  width: 100%;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  color: #1e293b;
  font-family: 'Vazirmatn', sans-serif;
  font-size: 13px;
  padding: 8px 36px 8px 12px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;
}

.search-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
}

.search-input::placeholder {
  color: #94a3b8;
}

/* ───── دکمه سفارش جدید ───── */
.new-order-btn {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  gap: 7px;
  flex-shrink: 0;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  font-family: 'Vazirmatn', sans-serif;
  font-size: 13px;
  font-weight: 700;
  padding: 8px 18px;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.2s, transform 0.1s;
  box-shadow: 0 2px 10px rgba(37, 99, 235, 0.4);
}

.new-order-btn:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

.new-order-btn:active {
  transform: translateY(0);
}

/* ───── بقیه ───── */
.code-badge {
  font-family: monospace;
  background: rgba(59, 130, 246, 0.1);
  color: #60a5fa;
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid rgba(59, 130, 246, 0.2);
}

.animate-fade-in {
  animation: fadeIn 0.4s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>