<template>
  <div class="shipper-dashboard">

    <!-- Header -->
    <header class="dashboard-header">
      <div class="header-brand">
        <span class="header-icon">🚚</span>
        <span class="header-title">داشبورد ارسال‌کننده</span>
      </div>
      <div class="header-user">
        <span class="user-name">{{ fullName }}</span>
        <Button label="خروج" icon="pi pi-sign-out" class="logout-btn" @click="logout" />
      </div>
    </header>

    <!-- Main Content -->
    <main class="dashboard-main">
      <div class="content-card">
        <div class="card-header">
          <h2 class="card-title">سفارشات</h2>

          <!-- فیلتر وضعیت -->
          <div class="status-filter">
            <button
              class="filter-btn"
              :class="{ active: statusFilter === 'all' }"
              @click="statusFilter = 'all'"
            >
              <i class="pi pi-list"></i>
              همه
              <span class="filter-count">{{ orders.length }}</span>
            </button>
            <button
              class="filter-btn pending-ship"
              :class="{ active: statusFilter === 'Delivered' }"
              @click="statusFilter = 'Delivered'"
            >
              <i class="pi pi-truck"></i>
              در حال ارسال
              <span class="filter-count">{{ pendingCount }}</span>
            </button>
            <button
              class="filter-btn shipped"
              :class="{ active: statusFilter === 'Shipped' }"
              @click="statusFilter = 'Shipped'"
            >
              <i class="pi pi-check-circle"></i>
              ارسال شده
              <span class="filter-count">{{ shippedCount }}</span>
            </button>
          </div>

          <div class="search-box">
            <span class="search-icon pi pi-search"></span>
            <InputText
              v-model="searchQuery"
              placeholder="جستجو بر اساس کد رهگیری یا نام بیمار..."
              class="search-input"
            />
          </div>
        </div>

        <div v-if="loading" class="loading-container">
          <ProgressSpinner style="width:50px;height:50px" strokeWidth="4" />
          <p>در حال بارگذاری...</p>
        </div>

        <DataTable
          v-else
          :value="filteredOrders"
          :paginator="true"
          :rows="10"
          :rowsPerPageOptions="[5, 10, 20]"
          responsiveLayout="scroll"
          class="orders-table"
          stripedRows
          emptyMessage="سفارشی یافت نشد"
        >
          <Column field="shortId" header="کد رهگیری">
            <template #body="{ data }">
              <span class="tracking-code">{{ data.shortId }}</span>
            </template>
          </Column>

          <Column field="patientName" header="نام بیمار">
            <template #body="{ data }">
              <span>{{ data.patientName || '—' }}</span>
            </template>
          </Column>

          <Column field="status" header="وضعیت">
            <template #body="{ data }">
              <Tag
                :value="data.status === 'Delivered' ? 'در حال ارسال' : 'ارسال شده'"
                :severity="data.status === 'Delivered' ? 'warning' : 'success'"
              />
            </template>
          </Column>

          <Column field="createdAt" header="تاریخ ثبت">
            <template #body="{ data }">
              <span class="date-cell">{{ formatDate(data.createdAt) }}</span>
            </template>
          </Column>

          <Column header="عملیات" style="width:110px; text-align:center;">
            <template #body="{ data }">
              <Button
                :icon="data.status === 'Delivered' ? 'pi pi-send' : 'pi pi-eye'"
                :class="data.status === 'Delivered' ? 'action-btn ship-btn' : 'action-btn view-btn'"
                rounded
                text
                @click="openOrder(data)"
                v-tooltip.top="data.status === 'Delivered' ? 'ثبت رهگیری ارسال' : 'مشاهده رهگیری'"
              />
            </template>
          </Column>
        </DataTable>
      </div>
    </main>

    <ConfirmDialog />

    <!-- دیالوگ ثبت / مشاهده رهگیری -->
    <Dialog
      v-model:visible="dialogVisible"
      :header="selectedOrder?.status === 'Delivered' ? 'ثبت شماره رهگیری ارسال' : 'اطلاعات ارسال سفارش'"
      :modal="true"
      :closable="!actionLoading"
      :style="{ width: '460px', maxWidth: '95vw' }"
      class="ship-dialog"
    >
      <div v-if="selectedOrder" class="ship-dialog-body">

        <!-- اطلاعات سفارش -->
        <div class="order-info-box">
          <div class="order-info-row">
            <i class="pi pi-hashtag"></i>
            <span class="info-label">کد رهگیری:</span>
            <span class="info-value mono">{{ selectedOrder.shortId }}</span>
          </div>
          <div class="order-info-row">
            <i class="pi pi-user"></i>
            <span class="info-label">بیمار:</span>
            <span class="info-value">{{ selectedOrder.patientName || '—' }}</span>
          </div>
        </div>

        <!-- حالت در حال ارسال → ثبت رهگیری -->
        <template v-if="selectedOrder.status === 'Delivered'">
          <div class="ship-hint">
            <i class="pi pi-info-circle"></i>
            شماره رهگیری پستی یا پیک را وارد کنید. پس از ثبت، قابل تغییر نخواهد بود.
          </div>
          <div class="ship-field">
            <label>شماره رهگیری ارسال <span class="required-star">*</span></label>
            <InputText
              v-model="shippingCode"
              placeholder="مثال: IR12345678900"
              class="w-full ship-input"
              @keyup.enter="submitShipping"
              autofocus
            />
          </div>
        </template>

        <!-- حالت ارسال شده → نمایش فقط‌خواندنی -->
        <template v-else>
          <div class="shipped-info-box">
            <i class="pi pi-check-circle shipped-icon"></i>
            <div>
              <div class="shipped-label">شماره رهگیری ارسال:</div>
              <div class="shipped-code">{{ selectedOrder.shippingTrackingCode || '—' }}</div>
            </div>
          </div>
          <div class="shipped-notice">
            <i class="pi pi-lock"></i>
            این سفارش ارسال شده است و شماره رهگیری قابل تغییر نیست.
          </div>
        </template>

      </div>

      <template #footer>
        <div class="dialog-footer">
          <Button
            label="بستن"
            icon="pi pi-times"
            severity="secondary"
            text
            :disabled="actionLoading"
            @click="dialogVisible = false"
          />
          <Button
            v-if="selectedOrder?.status === 'Delivered'"
            label="ثبت و ارسال سفارش"
            icon="pi pi-send"
            severity="success"
            :loading="actionLoading"
            :disabled="!shippingCode.trim()"
            @click="submitShipping"
          />
        </div>
      </template>
    </Dialog>

    <Toast />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import ProgressSpinner from 'primevue/progressspinner';
import Tag from 'primevue/tag';
import Toast from 'primevue/toast';
import ConfirmDialog from 'primevue/confirmdialog';
import api from '@/services/api';

const router = useRouter();
const toast  = useToast();
const confirm = useConfirm();

const fullName     = ref('');
const orders       = ref([]);
const loading      = ref(false);
const statusFilter = ref('all');
const searchQuery  = ref('');

const dialogVisible  = ref(false);
const selectedOrder  = ref(null);
const shippingCode   = ref('');
const actionLoading  = ref(false);

// ── آمار ─────────────────────────────────────────────────
const pendingCount = computed(() => orders.value.filter(o => o.status === 'Delivered').length);
const shippedCount = computed(() => orders.value.filter(o => o.status === 'Shipped').length);

// ── فیلتر ────────────────────────────────────────────────
const filteredOrders = computed(() => {
  let list = orders.value;

  if (statusFilter.value !== 'all') {
    list = list.filter(o => o.status === statusFilter.value);
  }

  const q = searchQuery.value.trim().toLowerCase();
  if (q) {
    list = list.filter(o =>
      (o.shortId && o.shortId.toLowerCase().includes(q)) ||
      (o.patientName && o.patientName.toLowerCase().includes(q))
    );
  }
  return list;
});

// ── بارگذاری سفارشات ─────────────────────────────────────
const fetchOrders = async () => {
  loading.value = true;
  try {
    const res = await api.get('/order');
    orders.value = res.data.map(o => ({
      id:                   o.id,
      shortId:              o.id?.slice(-12).toUpperCase(),
      patientName:          o.patientName   ?? o.patient_name   ?? '—',
      status:               o.currentStatus ?? o.current_status ?? o.status ?? '',
      createdAt:            o.createdAt     ?? o.created_at     ?? null,
      shippingTrackingCode: o.shippingTrackingCode ?? o.shipping_tracking_code ?? null,
    }));
  } catch (err) {
    toast.add({ severity: 'error', summary: 'خطا', detail: 'دریافت سفارشات با خطا مواجه شد.', life: 4000 });
  } finally {
    loading.value = false;
  }
};

// ── باز کردن دیالوگ ──────────────────────────────────────
const openOrder = (order) => {
  selectedOrder.value = order;
  shippingCode.value  = '';
  dialogVisible.value = true;
};

// ── ثبت رهگیری ───────────────────────────────────────────
const submitShipping = () => {
  if (!shippingCode.value.trim()) return;

  confirm.require({
    message:     `شماره رهگیری «${shippingCode.value.trim()}» ثبت شود؟ این عملیات غیرقابل بازگشت است.`,
    header:      'تایید ثبت ارسال',
    icon:        'pi pi-exclamation-triangle',
    acceptLabel: 'بله، ثبت شود',
    rejectLabel: 'انصراف',
    acceptClass: 'p-button-success',
    accept:      doShip,
  });
};

const doShip = async () => {
  actionLoading.value = true;
  try {
    await api.post(`/order/${selectedOrder.value.id}/ship`, {
      shippingTrackingCode: shippingCode.value.trim(),
    });

    toast.add({
      severity: 'success',
      summary:  'ارسال شد',
      detail:   `سفارش با شماره رهگیری «${shippingCode.value.trim()}» ثبت و ارسال شد.`,
      life:     4000,
    });

    dialogVisible.value = false;
    await fetchOrders();
  } catch (err) {
    toast.add({
      severity: 'error',
      summary:  'خطا',
      detail:   err.response?.data || 'ثبت رهگیری با مشکل مواجه شد.',
      life:     4000,
    });
  } finally {
    actionLoading.value = false;
  }
};

// ── خروج ─────────────────────────────────────────────────
const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user_role');
  router.push('/auth');
};

// ── تاریخ ────────────────────────────────────────────────
const formatDate = (d) =>
  d ? new Intl.DateTimeFormat('fa-IR').format(new Date(d)) : '—';

// ── mounted ──────────────────────────────────────────────
onMounted(() => {
  const token = localStorage.getItem('token');
  if (!token) { router.push('/auth'); return; }
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const fn = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || '';
    fullName.value = fn;
  } catch {}
  fetchOrders();
});
</script>

<style scoped>
.shipper-dashboard {
  min-height: 100vh;
  background: #f0f4f8;
  font-family: 'Vazirmatn', sans-serif;
  direction: rtl;
}

/* ── هدر ──────────────────────────────────────────────── */
.dashboard-header {
  background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%);
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}
.header-brand { display: flex; align-items: center; gap: 10px; }
.header-icon  { font-size: 1.6rem; }
.header-title { color: #fff; font-size: 1.2rem; font-weight: 700; }
.header-user  { display: flex; align-items: center; gap: 14px; }
.user-name    { color: rgba(255,255,255,0.9); font-size: 0.95rem; }
.logout-btn   { background: rgba(255,255,255,0.15) !important; border: 1px solid rgba(255,255,255,0.3) !important; color: #fff !important; }
.logout-btn:hover { background: rgba(255,255,255,0.25) !important; }

/* ── محتوا ────────────────────────────────────────────── */
.dashboard-main { padding: 24px; }
.content-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
  overflow: hidden;
}
.card-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: center;
}
.card-title { font-size: 1.1rem; font-weight: 700; color: #0f766e; margin: 0; }

/* ── فیلتر ────────────────────────────────────────────── */
.status-filter { display: flex; gap: 8px; flex-wrap: wrap; }
.filter-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 20px;
  border: 1.5px solid #e2e8f0;
  background: #f8fafc;
  cursor: pointer;
  font-family: 'Vazirmatn', sans-serif;
  font-size: 0.85rem;
  font-weight: 600;
  color: #64748b;
  transition: all 0.2s;
}
.filter-btn:hover { border-color: #0d9488; color: #0f766e; }
.filter-btn.active { background: #0f766e; color: #fff; border-color: #0f766e; }
.filter-btn.pending-ship.active { background: #d97706; border-color: #d97706; }
.filter-btn.shipped.active      { background: #0f766e; border-color: #0f766e; }
.filter-count {
  background: rgba(255,255,255,0.25);
  border-radius: 10px;
  padding: 1px 7px;
  font-size: 0.78rem;
}
.filter-btn:not(.active) .filter-count { background: #e2e8f0; color: #334155; }

/* ── جستجو ────────────────────────────────────────────── */
.search-box { position: relative; margin-right: auto; }
.search-icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  font-size: 0.9rem;
  z-index: 1;
}
.search-input { padding-right: 36px !important; width: 260px; border-radius: 20px !important; }

/* ── جدول ─────────────────────────────────────────────── */
.orders-table { border: none; }
.tracking-code { font-family: monospace; font-weight: 700; color: #0f766e; font-size: 0.9rem; }
.date-cell { color: #64748b; font-size: 0.88rem; }

.action-btn { transition: transform 0.15s; }
.action-btn:hover { transform: scale(1.15); }
.ship-btn  :deep(.p-button-icon) { color: #0f766e !important; }
.view-btn  :deep(.p-button-icon) { color: #64748b !important; }

/* ── دیالوگ ───────────────────────────────────────────── */
.ship-dialog-body { display: flex; flex-direction: column; gap: 16px; }

.order-info-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.order-info-row { display: flex; align-items: center; gap: 8px; }
.order-info-row i { color: #0d9488; }
.info-label { font-size: 0.85rem; color: #64748b; }
.info-value { font-weight: 700; color: #1e293b; }
.info-value.mono { font-family: monospace; color: #0f766e; }

.ship-hint {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.85rem;
  color: #78350f;
  background: #fffbeb;
  border: 1px solid #fcd34d;
  border-radius: 8px;
  padding: 10px 14px;
}
.ship-hint i { color: #d97706; margin-top: 2px; flex-shrink: 0; }

.ship-field { display: flex; flex-direction: column; gap: 6px; }
.ship-field label { font-weight: 600; font-size: 0.88rem; color: #334155; }
.required-star { color: #ef4444; }
.ship-input { border-radius: 8px !important; }

.shipped-info-box {
  display: flex;
  align-items: center;
  gap: 14px;
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 10px;
  padding: 16px;
}
.shipped-icon { font-size: 2rem; color: #16a34a; }
.shipped-label { font-size: 0.82rem; color: #64748b; margin-bottom: 4px; }
.shipped-code  { font-size: 1.1rem; font-weight: 700; color: #065f46; font-family: monospace; }

.shipped-notice {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.83rem;
  color: #64748b;
  background: #f1f5f9;
  border-radius: 8px;
  padding: 10px 14px;
}
.shipped-notice i { color: #94a3b8; }

.dialog-footer { display: flex; justify-content: flex-end; gap: 10px; }

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 20px;
  color: #94a3b8;
  gap: 12px;
}
</style>
