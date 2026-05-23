<template>
  <div class="workshop-dashboard">
    <!-- Header -->
    <header class="dashboard-header">
      <div class="header-brand">
        <span class="header-icon">🔧</span>
        <span class="header-title">داشبورد کارگاه</span>
      </div>
      <div class="header-user">
        <span class="user-name">{{ fullName }}</span>
        <Button
          label="خروج"
          icon="pi pi-sign-out"
          class="logout-btn"
          @click="logout"
        />
      </div>
    </header>

    <!-- Main Content -->
    <main class="dashboard-main">
      <div class="content-card">
        <div class="card-header">
          <h2 class="card-title">
            {{ statusFilter === 'SentToWorkshop' ? 'سفارش‌های ارسال‌شده به کارگاه' : statusFilter === 'InProduction' ? 'سفارش‌های در حال ساخت' : 'سفارش‌های کارگاه' }}
          </h2>

          <!-- فیلتر وضعیت -->
          <div class="status-filter">
            <button
              class="filter-btn"
              :class="{ active: statusFilter === 'all' }"
              @click="statusFilter = 'all'"
            >
              <i class="pi pi-list"></i>
              همه
              <span class="filter-count">{{ allActiveOrders.length }}</span>
            </button>
            <button
              class="filter-btn sent"
              :class="{ active: statusFilter === 'SentToWorkshop' }"
              @click="statusFilter = 'SentToWorkshop'"
            >
              <i class="pi pi-inbox"></i>
              ارسال‌شده
              <span class="filter-count">{{ sentCount }}</span>
            </button>
            <button
              class="filter-btn production"
              :class="{ active: statusFilter === 'InProduction' }"
              @click="statusFilter = 'InProduction'"
            >
              <i class="pi pi-cog"></i>
              در حال ساخت
              <span class="filter-count">{{ productionCount }}</span>
            </button>
            <button
              class="filter-btn rebuild"
              :class="{ active: statusFilter === 'RebuildRequired' }"
              @click="statusFilter = 'RebuildRequired'"
            >
              <i class="pi pi-refresh"></i>
              ساخت مجدد
              <span class="filter-count">{{ rebuildCount }}</span>
            </button>
          </div>

          <div class="search-box">
            <span class="search-icon pi pi-search"></span>
            <InputText
              v-model="searchQuery"
              placeholder="جستجو بر اساس کد رهگیری..."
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
          :emptyMessage="'سفارشی یافت نشد'"
        >
          <Column field="shortId" header="کد رهگیری" style="font-family: monospace; font-weight: 600;">
            <template #body="{ data }">
              <span class="tracking-code">{{ data.shortId }}</span>
            </template>
          </Column>

          <Column field="patientName" header="نام بیمار">
            <template #body="{ data }">
              <span class="patient-name">{{ data.patientName }}</span>
            </template>
          </Column>

          <Column field="status" header="وضعیت">
            <template #body="{ data }">
              <Tag :value="getStatusLabel(data.status)" :severity="getStatusSeverity(data.status)" />
            </template>
          </Column>

          <Column field="createdAt" header="تاریخ ارسال">
            <template #body="{ data }">
              <span class="date-cell">{{ formatDate(data.createdAt) }}</span>
            </template>
          </Column>

          <Column header="عملیات" style="width: 130px; text-align: center;">
            <template #body="{ data }">
              <div style="display:flex;align-items:center;gap:5px;justify-content:center">
                <Button
                  icon="pi pi-eye"
                  class="view-btn"
                  rounded text
                  @click="openDetails(data)"
                  v-tooltip.top="'مشاهده جزئیات فنی'"
                />
                <div class="ws-chat-btn-wrap">
                  <button
                    class="ws-chat-btn"
                    :class="{ 'has-unread': getUnread(data.id) > 0 }"
                    v-tooltip.top="'گفتگو با کارشناس'"
                    @click="openChat(data)"
                  >
                    <i class="pi pi-comments"></i>
                    <span v-if="getUnread(data.id) > 0" class="ws-unread-badge">{{ getUnread(data.id) }}</span>
                  </button>
                </div>
              </div>
            </template>
          </Column>
        </DataTable>
      </div>
    </main>

    <ChatDialog
      v-model:visible="isChatVisible"
      :order-id="chatOrderId"
      segment="Expert_Workshop"
      @update:visible="onChatClose"
    />

    <!-- دیالوگ کد رهگیری پستی -->
    <Dialog
      v-model:visible="postalDialogVisible"
      header="ثبت شماره رهگیری پستی"
      :modal="true"
      :closable="!actionLoading"
      :style="{ width: '420px', maxWidth: '95vw' }"
      class="postal-dialog"
    >
      <div class="postal-dialog-body">
        <p class="postal-hint">
          <i class="pi pi-info-circle"></i>
          شماره رهگیری مرسوله پستی را وارد کنید تا سفارش برای بازبینی کارشناس ارسال شود.
        </p>
        <div class="postal-field">
          <label>شماره رهگیری پستی</label>
          <InputText
            v-model="postalTrackingCode"
            placeholder="مثال: RH123456789IR"
            class="w-full postal-input"
            @keyup.enter="confirmFinishProduction"
          />
        </div>
      </div>
      <template #footer>
        <div class="postal-footer">
          <Button label="انصراف" icon="pi pi-times" severity="secondary" text :disabled="actionLoading" @click="postalDialogVisible = false" />
          <Button
            label="ثبت و پایان ساخت"
            icon="pi pi-check"
            severity="success"
            :loading="actionLoading"
            :disabled="!postalTrackingCode.trim()"
            @click="confirmFinishProduction"
          />
        </div>
      </template>
    </Dialog>

    <!-- Technical Details Dialog -->
    <Dialog
      v-model:visible="dialogVisible"
      :header="`جزئیات فنی سفارش #${selectedOrder?.shortId}`"
      :modal="true"
      :closable="!actionLoading"
      :style="{ width: '750px', maxWidth: '95vw' }"
      class="technical-dialog"
    >
      <div v-if="detailsLoading" class="loading-container">
        <ProgressSpinner style="width:40px;height:40px" strokeWidth="4" />
        <p>در حال دریافت اطلاعات فنی...</p>
      </div>

      <!-- بنر توضیحات ساخت مجدد — همیشه بالا نمایش داده می‌شود اگر وجود داشته باشد -->
      <div v-if="selectedOrder?.rebuildNotes" class="rebuild-notes-banner">
        <div class="rebuild-notes-header">
          <i class="pi pi-refresh"></i>
          <strong>درخواست ساخت مجدد — توضیحات کارشناس:</strong>
        </div>
        <p class="rebuild-notes-text">{{ selectedOrder.rebuildNotes }}</p>
      </div>

      <div v-if="technicalDetails" class="technical-content">
        <!-- اندازه پا -->
        <div class="details-section">
          <h3 class="section-title">اندازه پا</h3>
          <div class="details-grid">
            <div class="detail-item">
              <span class="detail-label">طول پا</span>
              <span class="detail-value">{{ technicalDetails.footLength ?? '—' }} <span class="unit">cm</span></span>
            </div>
            <div class="detail-item">
              <span class="detail-label">عرض پا</span>
              <span class="detail-value">{{ technicalDetails.footWidth ?? '—' }} <span class="unit">cm</span></span>
            </div>
          </div>
        </div>

        <!-- ارتفاع‌های پای راست -->
        <div class="details-section">
          <h3 class="section-title">ارتفاع‌های پای راست</h3>
          <div class="details-grid">
            <div class="detail-item">
              <span class="detail-label">ارتفاع پاشنه داخلی راست</span>
              <span class="detail-value">{{ technicalDetails.rInnerHeelH ?? '—' }} <span class="unit">mm</span></span>
            </div>
            <div class="detail-item">
              <span class="detail-label">ارتفاع انگشتان داخلی راست</span>
              <span class="detail-value">{{ technicalDetails.rInnerToeH ?? '—' }} <span class="unit">mm</span></span>
            </div>
            <div class="detail-item">
              <span class="detail-label">ارتفاع پاشنه خارجی راست</span>
              <span class="detail-value">{{ technicalDetails.rOuterHeelH ?? '—' }} <span class="unit">mm</span></span>
            </div>
            <div class="detail-item">
              <span class="detail-label">ارتفاع انگشتان خارجی راست</span>
              <span class="detail-value">{{ technicalDetails.rOuterToeH ?? '—' }} <span class="unit">mm</span></span>
            </div>
          </div>
        </div>

        <!-- پاشنه و کوتاهی اندام -->
        <div class="details-section">
          <h3 class="section-title">پاشنه و کوتاهی اندام</h3>
          <div class="details-grid">
            <div class="detail-item">
              <span class="detail-label">ارتفاع پاشنه</span>
              <span class="detail-value">{{ technicalDetails.heelHeight ?? '—' }} <span class="unit">mm</span></span>
            </div>
            <div class="detail-item">
              <span class="detail-label">کوتاهی پای راست</span>
              <span class="detail-value">{{ technicalDetails.rLegShortness ?? '—' }} <span class="unit">mm</span></span>
            </div>
            <div class="detail-item">
              <span class="detail-label">کوتاهی پای چپ</span>
              <span class="detail-value">{{ technicalDetails.lLegShortness ?? '—' }} <span class="unit">mm</span></span>
            </div>
          </div>
        </div>

        <!-- ارتفاع سپورت -->
        <div class="details-section">
          <h3 class="section-title">ارتفاع سپورت</h3>
          <div class="details-grid">
            <div class="detail-item">
              <span class="detail-label">ارتفاع سپورت داخلی راست</span>
              <span class="detail-value">{{ technicalDetails.rInnerSupportH ?? '—' }} <span class="unit">mm</span></span>
            </div>
            <div class="detail-item">
              <span class="detail-label">ارتفاع سپورت خارجی راست</span>
              <span class="detail-value">{{ technicalDetails.rOuterSupportH ?? '—' }} <span class="unit">mm</span></span>
            </div>
            <div class="detail-item">
              <span class="detail-label">ارتفاع سپورت داخلی چپ</span>
              <span class="detail-value">{{ technicalDetails.lInnerSupportH ?? '—' }} <span class="unit">mm</span></span>
            </div>
            <div class="detail-item">
              <span class="detail-label">ارتفاع سپورت خارجی چپ</span>
              <span class="detail-value">{{ technicalDetails.lOuterSupportH ?? '—' }} <span class="unit">mm</span></span>
            </div>
          </div>
        </div>

        <!-- متاتارسال و پارامتاتارسال -->
        <div class="details-section">
          <h3 class="section-title">متاتارسال و پارامتاتارسال</h3>
          <div class="details-grid">
            <div class="detail-item">
              <span class="detail-label">متاتارسال پد راست</span>
              <span class="detail-value">{{ technicalDetails.rMetatarsalPad ?? '—' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">متاتارسال پد چپ</span>
              <span class="detail-value">{{ technicalDetails.lMetatarsalPad ?? '—' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">پارامتاتارسال راست</span>
              <span class="detail-value">{{ technicalDetails.rParametatarsal ?? '—' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">پارامتاتارسال چپ</span>
              <span class="detail-value">{{ technicalDetails.lParametatarsal ?? '—' }}</span>
            </div>
          </div>
        </div>

        <!-- یادداشت فنی -->
        <div class="details-section" v-if="technicalDetails.technicalNotes">
          <h3 class="section-title">یادداشت فنی</h3>
          <div class="notes-box">
            <p class="notes-text">{{ technicalDetails.technicalNotes }}</p>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">

          <!-- دکمه چاپ -->
          <Button label="چاپ" icon="pi pi-print" class="print-btn" @click="printTechnicalDetails" :disabled="!technicalDetails" />

          <!-- دکمه چت با کارشناس -->
          <Button
            :icon="showChat ? 'pi pi-times' : 'pi pi-comments'"
            :label="showChat ? 'بستن چت' : 'چت با کارشناس'"
            :severity="showChat ? 'secondary' : 'info'"
            :class="{ 'chat-btn-active': showChat }"
            @click="showChat = !showChat"
          />

          <!-- ── دکمه‌های عملیاتی بر اساس وضعیت ── -->

          <!-- شروع ساخت: وقتی SentToWorkshop یا RebuildRequired -->
          <Button
            v-if="selectedOrder?.status === 'SentToWorkshop' || selectedOrder?.status === 'RebuildRequired'"
            :label="selectedOrder?.status === 'RebuildRequired' ? 'شروع ساخت مجدد' : 'شروع ساخت'"
            :icon="selectedOrder?.status === 'RebuildRequired' ? 'pi pi-refresh' : 'pi pi-play'"
            :severity="selectedOrder?.status === 'RebuildRequired' ? 'danger' : 'warning'"
            :loading="actionLoading"
            @click="askStartProduction"
          />

          <!-- پایان ساخت: فقط وقتی InProduction -->
          <Button
            v-if="selectedOrder?.status === 'InProduction'"
            label="پایان ساخت"
            icon="pi pi-check-circle"
            severity="success"
            :loading="actionLoading"
            @click="askFinishProduction"
          />

          <!-- نشان وضعیت در بازبینی -->
          <span v-if="selectedOrder?.status === 'UnderReview'" class="status-badge under-review">
            <i class="pi pi-clock"></i> در انتظار بازبینی کارشناس
          </span>

          <Button label="بستن" icon="pi pi-times" class="close-btn" outlined :disabled="actionLoading" @click="dialogVisible = false; showChat = false" />
        </div>
      </template>
    </Dialog>

    <!-- پنل چت شناور کارشناس ↔ کارگاه -->
    <Teleport to="body">
      <transition name="chat-slide">
        <div v-if="showChat && dialogVisible" class="workshop-chat-panel">
          <div class="workshop-chat-header">
            <div class="workshop-chat-title">
              <i class="pi pi-comments"></i>
              <span>چت با کارشناس — سفارش #{{ selectedOrder?.shortId }}</span>
            </div>
            <button class="workshop-chat-close" @click="showChat = false">
              <i class="pi pi-times"></i>
            </button>
          </div>
          <ChatComponent
            :orderId="selectedOrder?.id"
            :currentUserId="currentUserId"
            currentSegment="Expert_Workshop"
          />
        </div>
      </transition>
    </Teleport>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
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
import ChatComponent from '@/components/Chat.vue';
import ChatDialog from '@/dialogs/ChatDialog.vue';
import api from '@/services/api';

const router  = useRouter();
const toast   = useToast();
const confirm = useConfirm();

// State
const orders              = ref([]);
const loading             = ref(false);
const searchQuery         = ref('');
const statusFilter        = ref('all');
const dialogVisible       = ref(false);
const selectedOrder       = ref(null);
const technicalDetails    = ref(null);
const detailsLoading      = ref(false);
const actionLoading       = ref(false);
const postalDialogVisible = ref(false);
const postalTrackingCode  = ref('');
const showChat            = ref(false);

// Chat dialog state
const isChatVisible = ref(false);
const chatOrderId   = ref(null);
const msgCounts     = ref({});

// Unread count helpers
const STORAGE_KEY = (id) => `chat_seen_ws_${id}`;
const getUnread = (orderId) => {
  const total = msgCounts.value[orderId] ?? 0;
  const seen  = parseInt(localStorage.getItem(STORAGE_KEY(orderId)) || '0', 10);
  return Math.max(0, total - seen);
};
const openChat = (order) => {
  chatOrderId.value  = order.id;
  isChatVisible.value = true;
};
const onChatClose = (val) => {
  isChatVisible.value = val;
  if (!val && chatOrderId.value) {
    const total = msgCounts.value[chatOrderId.value] ?? 0;
    localStorage.setItem(STORAGE_KEY(chatOrderId.value), String(total));
  }
};
const fetchMsgCounts = async () => {
  try {
    const res = await api.get('/chat/my-counts');
    const map = {};
    for (const item of res.data) {
      map[item.orderId ?? item.order_id] = parseInt(item.count ?? 0, 10);
    }
    msgCounts.value = map;
  } catch {}
};

let pollTimer = null;

// شناسه و اطلاعات کاربر جاری از توکن
const currentUserId = computed(() => {
  try {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) return null;
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.nameid
      || payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier']
      || null;
  } catch { return null; }
});

// Read user info from JWT token
const fullName = computed(() => {
  try {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) return 'کاربر کارگاه';
    const payload = JSON.parse(atob(token.split('.')[1]));
    return (
      payload.fullName ||
      payload.full_name ||
      payload.name ||
      payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ||
      'کاربر کارگاه'
    );
  } catch {
    return 'کاربر کارگاه';
  }
});

// برچسب و رنگ وضعیت
const getStatusLabel = (s) => ({
  SentToWorkshop:  'ارسال به کارگاه',
  InProduction:    'در حال ساخت',
  UnderReview:     'در بازبینی',
  RebuildRequired: 'ساخت مجدد',
  Delivered:       'در حال ارسال',
})[s] ?? s ?? '—';

const getStatusSeverity = (s) => ({
  SentToWorkshop:  'help',
  InProduction:    'warning',
  UnderReview:     'info',
  RebuildRequired: 'danger',
  Delivered:       'success',
})[s] ?? 'secondary';

// فقط سفارش‌های فعال کارگاه (SentToWorkshop، InProduction و RebuildRequired)
const allActiveOrders = computed(() =>
  orders.value.filter(o =>
    o.status === 'SentToWorkshop' ||
    o.status === 'InProduction' ||
    o.status === 'RebuildRequired'
  )
);

const sentCount = computed(() =>
  orders.value.filter(o => o.status === 'SentToWorkshop').length
);

const productionCount = computed(() =>
  orders.value.filter(o => o.status === 'InProduction').length
);

const rebuildCount = computed(() =>
  orders.value.filter(o => o.status === 'RebuildRequired').length
);

// فیلتر نهایی: وضعیت + جستجو
const filteredOrders = computed(() => {
  let list = allActiveOrders.value;

  // فیلتر بر اساس toggle وضعیت
  if (statusFilter.value !== 'all') {
    list = list.filter(o => o.status === statusFilter.value);
  }

  // فیلتر بر اساس جستجو
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim().toUpperCase();
    list = list.filter((o) => o.shortId?.includes(q) || o.patientName?.includes(searchQuery.value.trim()));
  }

  return list;
});

// Format date with fa-IR locale
const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

// Fetch orders (بک‌اند فیلتر مناسب را اعمال می‌کند)
const fetchOrders = async () => {
  loading.value = true;
  try {
    const response = await api.get('/order');
    const raw = Array.isArray(response.data) ? response.data : response.data?.data ?? [];
    orders.value = raw.map((o) => {
      // هر دو فرمت camelCase و snake_case را پشتیبانی می‌کنیم
      const id           = o.id ?? o.Id;
      const patientName  = o.patientName ?? o.patient_name ?? o.PatientName ?? '—';
      const status       = o.currentStatus ?? o.current_status ?? o.status ?? o.Status;
      const createdAt    = o.createdAt ?? o.created_at ?? o.CreatedAt;
      const rebuildNotes = o.rebuildNotes ?? o.rebuild_notes ?? null;
      return {
        ...o,
        id,
        patientName,
        status,
        createdAt,
        rebuildNotes,
        shortId: (id ?? '').toString().slice(-12).toUpperCase(),
      };
    });

    console.log('[Workshop] orders loaded:', orders.value.map(o => ({ id: o.id, status: o.status })));
  } catch {
    toast.add({ severity: 'error', summary: 'خطا', detail: 'دریافت سفارش‌ها با مشکل مواجه شد.', life: 4000 });
  } finally {
    loading.value = false;
  }
};

// Open technical details dialog
const openDetails = async (order) => {
  selectedOrder.value = order;
  technicalDetails.value = null;
  dialogVisible.value = true;
  showChat.value = false;
  detailsLoading.value = true;
  try {
    const response = await api.get(`/order/technical/${order.id}`);
    technicalDetails.value = response.data;
  } catch (err) {
    toast.add({
      severity: 'error',
      summary: 'خطا',
      detail: 'دریافت جزئیات فنی با مشکل مواجه شد.',
      life: 4000,
    });
    dialogVisible.value = false;
  } finally {
    detailsLoading.value = false;
  }
};

// Print technical details
const printTechnicalDetails = () => {
  const order = selectedOrder.value;
  const d = technicalDetails.value;
  if (!order || !d) return;

  const printDate = new Date().toLocaleDateString('fa-IR');

  const renderRow = (label, value, unit = '') => {
    const display = value !== null && value !== undefined ? `${value}${unit ? ' ' + unit : ''}` : '—';
    return `<tr><td class="label">${label}</td><td class="value">${display}</td></tr>`;
  };

  const v = (val, unit = '') => (val !== null && val !== undefined && val !== '') ? `<b>${val}</b>${unit ? ' <span style="color:#9ca3af;font-size:8px">${unit}</span>' : ''}` : '<span style="color:#d1d5db">—</span>';

  const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>جزئیات فنی #${order.shortId}</title>
  <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A5 portrait;
      margin: 8mm 10mm;
    }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Vazirmatn', Tahoma, sans-serif;
      direction: rtl;
      background: #fff;
      color: #1e1b4b;
      font-size: 9px;
      line-height: 1.5;
    }

    /* ── هدر ─────────────────────────── */
    .ph {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 2px solid #6d28d9;
      padding-bottom: 5px;
      margin-bottom: 7px;
    }
    .ph-brand { font-size: 13px; font-weight: 700; color: #6d28d9; }
    .ph-meta  { text-align: left; font-size: 8.5px; color: #374151; }
    .ph-meta b { color: #1e1b4b; font-size: 10px; display: block; }

    /* ── سکشن ────────────────────────── */
    .sec { margin-bottom: 5px; }
    .sec-title {
      font-size: 9px;
      font-weight: 700;
      color: #fff;
      background: #6d28d9;
      padding: 2px 7px;
      border-radius: 3px;
      margin-bottom: 3px;
      display: inline-block;
    }

    /* ── جدول دو‌ستونه (برچسب|مقدار|برچسب|مقدار) ── */
    table { width: 100%; border-collapse: collapse; }
    td {
      padding: 2.5px 5px;
      border: 1px solid #e5e7eb;
      vertical-align: middle;
      font-size: 8.5px;
    }
    td.lbl {
      background: #f5f3ff;
      color: #4b5563;
      font-weight: 600;
      width: 28%;
    }
    td.val {
      background: #fff;
      color: #111827;
      width: 22%;
    }

    /* ── layout دو‌ستونی برای سکشن‌ها ── */
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 5px;
      margin-bottom: 5px;
    }

    /* ── یادداشت ─────────────────────── */
    .notes {
      border: 1px solid #e5e7eb;
      border-radius: 4px;
      padding: 4px 7px;
      font-size: 8.5px;
      color: #374151;
      white-space: pre-wrap;
      background: #f9fafb;
      min-height: 14px;
    }

    /* ── فوتر ────────────────────────── */
    .pf {
      margin-top: 6px;
      text-align: center;
      font-size: 7.5px;
      color: #9ca3af;
      border-top: 1px solid #e5e7eb;
      padding-top: 4px;
    }

    /* ── دکمه‌های چاپ (قبل از print) ── */
    .no-print {
      display: flex;
      justify-content: center;
      gap: 8px;
      padding: 8px;
      background: #f5f3ff;
      border-bottom: 1px solid #ddd6fe;
    }
    .no-print button {
      font-family: 'Vazirmatn', Tahoma, sans-serif;
      font-size: 12px;
      padding: 6px 18px;
      border-radius: 6px;
      border: none;
      cursor: pointer;
      font-weight: 600;
    }
    .btn-p { background: #6d28d9; color: #fff; }
    .btn-c { background: #f3f4f6; color: #374151; border: 1px solid #d1d5db !important; }

    @media print {
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>

  <div class="no-print">
    <button class="btn-p" onclick="window.print()">🖨 چاپ</button>
    <button class="btn-c" onclick="window.close()">بستن</button>
  </div>

  <!-- هدر -->
  <div class="ph">
    <div class="ph-brand">🦶 ارتوپدی</div>
    <div class="ph-meta">
      <b>سفارش #${order.shortId}</b>
      ${order.patientName ? `بیمار: ${order.patientName} &nbsp;|&nbsp; ` : ''}تاریخ: ${printDate}
    </div>
  </div>

  <!-- ردیف اول: اندازه پا + پاشنه و کوتاهی -->
  <div class="two-col">
    <div class="sec">
      <span class="sec-title">اندازه پا</span>
      <table>
        <tr><td class="lbl">طول پا</td><td class="val">${v(d.footLength,'cm')}</td></tr>
        <tr><td class="lbl">عرض پا</td><td class="val">${v(d.footWidth,'cm')}</td></tr>
      </table>
    </div>
    <div class="sec">
      <span class="sec-title">پاشنه و کوتاهی اندام</span>
      <table>
        <tr><td class="lbl">ارتفاع پاشنه</td><td class="val">${v(d.heelHeight,'mm')}</td></tr>
        <tr><td class="lbl">کوتاهی راست</td><td class="val">${v(d.rLegShortness,'mm')}</td></tr>
        <tr><td class="lbl">کوتاهی چپ</td> <td class="val">${v(d.lLegShortness,'mm')}</td></tr>
      </table>
    </div>
  </div>

  <!-- ردیف دوم: ارتفاع‌های پای راست (۴ ستون در یک جدول) -->
  <div class="sec" style="margin-bottom:5px">
    <span class="sec-title">ارتفاع‌های پای راست</span>
    <table>
      <tr>
        <td class="lbl">پاشنه داخلی</td><td class="val">${v(d.rInnerHeelH,'mm')}</td>
        <td class="lbl">انگشتان داخلی</td><td class="val">${v(d.rInnerToeH,'mm')}</td>
      </tr>
      <tr>
        <td class="lbl">پاشنه خارجی</td><td class="val">${v(d.rOuterHeelH,'mm')}</td>
        <td class="lbl">انگشتان خارجی</td><td class="val">${v(d.rOuterToeH,'mm')}</td>
      </tr>
    </table>
  </div>

  <!-- ردیف سوم: ارتفاع سپورت (۴ ستون) -->
  <div class="sec" style="margin-bottom:5px">
    <span class="sec-title">ارتفاع سپورت</span>
    <table>
      <tr>
        <td class="lbl">داخلی راست</td><td class="val">${v(d.rInnerSupportH,'mm')}</td>
        <td class="lbl">خارجی راست</td><td class="val">${v(d.rOuterSupportH,'mm')}</td>
      </tr>
      <tr>
        <td class="lbl">داخلی چپ</td> <td class="val">${v(d.lInnerSupportH,'mm')}</td>
        <td class="lbl">خارجی چپ</td> <td class="val">${v(d.lOuterSupportH,'mm')}</td>
      </tr>
    </table>
  </div>

  <!-- ردیف چهارم: متاتارسال و پارامتاتارسال (۴ ستون) -->
  <div class="sec" style="margin-bottom:5px">
    <span class="sec-title">متاتارسال و پارامتاتارسال</span>
    <table>
      <tr>
        <td class="lbl">متاتارسال پد راست</td><td class="val">${v(d.rMetatarsalPad)}</td>
        <td class="lbl">متاتارسال پد چپ</td> <td class="val">${v(d.lMetatarsalPad)}</td>
      </tr>
      <tr>
        <td class="lbl">پارامتاتارسال راست</td><td class="val">${v(d.rParametatarsal)}</td>
        <td class="lbl">پارامتاتارسال چپ</td> <td class="val">${v(d.lParametatarsal)}</td>
      </tr>
    </table>
  </div>

  <!-- یادداشت فنی -->
  <div class="sec">
    <span class="sec-title">یادداشت فنی</span>
    <div class="notes">${d.technicalNotes || '—'}</div>
  </div>

  <div class="pf">این سند توسط سیستم مدیریت ارتوپدی تولید شده است.</div>

  <script>
    window.onload = function () { window.print(); };
  <\/script>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  } else {
    toast.add({
      severity: 'warn',
      summary: 'هشدار',
      detail: 'مرورگر پنجره جدید را مسدود کرد. لطفاً پاپ‌آپ را فعال کنید.',
      life: 5000,
    });
  }
};

// ── شروع ساخت ───────────────────────────────────
const askStartProduction = () => {
  const isRebuild = selectedOrder.value?.status === 'RebuildRequired';
  confirm.require({
    message:     isRebuild
      ? `آیا از شروع ساخت مجدد سفارش #${selectedOrder.value?.shortId} اطمینان دارید؟`
      : `آیا از شروع ساخت سفارش #${selectedOrder.value?.shortId} اطمینان دارید؟`,
    header:      isRebuild ? 'تایید شروع ساخت مجدد' : 'تایید شروع ساخت',
    icon:        isRebuild ? 'pi pi-refresh' : 'pi pi-play-circle',
    acceptLabel: 'بله، شروع کن',
    rejectLabel: 'انصراف',
    acceptClass: isRebuild ? 'p-button-danger' : 'p-button-warning',
    rejectClass: 'p-button-text p-button-secondary',
    accept:      () => doStartProduction(),
  });
};

const doStartProduction = async () => {
  actionLoading.value = true;
  const orderId = selectedOrder.value.id;
  try {
    await api.post(`/order/${orderId}/start-production`);
    // آپدیت در لیست
    const idx = orders.value.findIndex(o => o.id === orderId);
    if (idx !== -1) orders.value[idx] = { ...orders.value[idx], status: 'InProduction' };
    // آپدیت selectedOrder (باید بعد از لیست باشد تا v-if دیالوگ re-render شود)
    selectedOrder.value = { ...selectedOrder.value, status: 'InProduction' };
    toast.add({ severity: 'success', summary: 'شروع شد', detail: 'ساخت سفارش شروع شد.', life: 3000 });
  } catch (err) {
    const msg = err.response?.data?.message || err.response?.data || 'خطا در شروع ساخت.';
    toast.add({ severity: 'error', summary: 'خطا', detail: msg, life: 4000 });
  } finally {
    actionLoading.value = false;
  }
};

// ── پایان ساخت ──────────────────────────────────
const askFinishProduction = () => {
  postalTrackingCode.value = '';
  postalDialogVisible.value = true;
};

const confirmFinishProduction = () => {
  if (!postalTrackingCode.value.trim()) return;
  postalDialogVisible.value = false;

  confirm.require({
    message:     `شماره رهگیری: ${postalTrackingCode.value}\nآیا از پایان ساخت و ارسال به بازبینی اطمینان دارید؟`,
    header:      'تایید پایان ساخت',
    icon:        'pi pi-check-circle',
    acceptLabel: 'بله، ثبت شود',
    rejectLabel: 'انصراف',
    acceptClass: 'p-button-success',
    rejectClass: 'p-button-text p-button-secondary',
    accept:      () => doFinishProduction(),
    reject:      () => { postalDialogVisible.value = true; },
  });
};

const doFinishProduction = async () => {
  actionLoading.value = true;
  const orderId = selectedOrder.value.id;
  try {
    await api.post(`/order/${orderId}/finish-production`, {
      postalTrackingCode: postalTrackingCode.value.trim(),
    });
    const idx = orders.value.findIndex(o => o.id === orderId);
    if (idx !== -1) orders.value[idx] = { ...orders.value[idx], status: 'UnderReview' };
    selectedOrder.value = { ...selectedOrder.value, status: 'UnderReview' };
    toast.add({ severity: 'success', summary: 'ثبت شد', detail: 'ساخت پایان یافت و برای بازبینی کارشناس ارسال شد.', life: 4000 });
  } catch (err) {
    const msg = err.response?.data?.message || err.response?.data || 'خطا در ثبت پایان ساخت.';
    toast.add({ severity: 'error', summary: 'خطا', detail: msg, life: 4000 });
  } finally {
    actionLoading.value = false;
  }
};

// Logout
const logout = () => {
  localStorage.removeItem('token');
  sessionStorage.removeItem('token');
  router.push('/login');
};

onMounted(() => {
  fetchOrders();
  fetchMsgCounts();
  pollTimer = setInterval(fetchMsgCounts, 30_000);
});

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer);
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;600;700&display=swap');

.workshop-dashboard {
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif;
  direction: rtl;
  min-height: 100vh;
  background: #f5f3ff;
  color: #1e1b4b;
}

/* Header */
.dashboard-header {
  background: linear-gradient(135deg, #6d28d9 0%, #4c1d95 100%);
  color: #fff;
  padding: 0 32px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 12px rgba(109, 40, 217, 0.3);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-icon {
  font-size: 22px;
}

.header-title {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.header-user {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  opacity: 0.92;
}

.logout-btn {
  background: rgba(255, 255, 255, 0.15) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  color: #fff !important;
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif !important;
  font-size: 13px !important;
  padding: 6px 14px !important;
  border-radius: 8px !important;
  transition: background 0.2s;
}

.logout-btn:hover {
  background: rgba(255, 255, 255, 0.25) !important;
}

/* Main */
.dashboard-main {
  padding: 28px 32px;
  max-width: 1200px;
  margin: 0 auto;
}

/* Content Card */
.content-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(109, 40, 217, 0.08);
  overflow: hidden;
}

.card-header {
  padding: 20px 24px;
  border-bottom: 1px solid #ede9fe;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

/* ── فیلتر تاگل وضعیت ── */
.status-filter {
  display: flex;
  gap: 6px;
  background: #f5f3ff;
  padding: 4px;
  border-radius: 12px;
  border: 1px solid #ede9fe;
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border: none;
  border-radius: 9px;
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  background: transparent;
  color: #6b7280;
}

.filter-btn:hover {
  background: #ede9fe;
  color: #4c1d95;
}

.filter-btn.active {
  background: #6d28d9;
  color: #fff;
  box-shadow: 0 2px 8px rgba(109, 40, 217, 0.3);
}

.filter-btn.sent.active       { background: #7c3aed; }
.filter-btn.production.active { background: #d97706; box-shadow: 0 2px 8px rgba(217, 119, 6, 0.3); }
.filter-btn.rebuild.active    { background: #dc2626; box-shadow: 0 2px 8px rgba(220, 38, 38, 0.3); }

.filter-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.25);
}

.filter-btn:not(.active) .filter-count {
  background: #ddd6fe;
  color: #4c1d95;
}

.card-title {
  font-size: 17px;
  font-weight: 700;
  color: #4c1d95;
  margin: 0;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  right: 12px;
  color: #8b5cf6;
  font-size: 14px;
  z-index: 1;
  pointer-events: none;
}

.search-input {
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif !important;
  padding: 9px 36px 9px 14px !important;
  border-radius: 10px !important;
  border: 1.5px solid #ddd6fe !important;
  font-size: 13px !important;
  width: 260px;
  direction: rtl;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search-input:focus {
  border-color: #8b5cf6 !important;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.12) !important;
  outline: none !important;
}

/* Loading */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  gap: 14px;
  color: #7c3aed;
  font-size: 14px;
}

/* Table */
.orders-table {
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif;
}

.tracking-code {
  font-family: monospace;
  font-size: 13px;
  font-weight: 700;
  color: #6d28d9;
  background: #f5f3ff;
  padding: 4px 10px;
  border-radius: 6px;
  letter-spacing: 1px;
}

.patient-name {
  font-weight: 500;
  color: #1e1b4b;
}

.date-cell {
  font-size: 13px;
  color: #6b7280;
}

.view-btn {
  color: #7c3aed !important;
  width: 36px !important;
  height: 36px !important;
}

.view-btn:hover {
  background: #f5f3ff !important;
  color: #4c1d95 !important;
}

/* ── بنر توضیحات ساخت مجدد ── */
.rebuild-notes-banner {
  background: #fff7ed;
  border: 2px solid #fb923c;
  border-radius: 10px;
  padding: 14px 18px;
  margin-bottom: 16px;
  direction: rtl;
}

.rebuild-notes-header {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #9a3412;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 8px;
}

.rebuild-notes-header i {
  font-size: 14px;
  color: #ea580c;
}

.rebuild-notes-text {
  color: #431407;
  font-size: 13px;
  line-height: 1.8;
  white-space: pre-wrap;
  margin: 0;
  padding: 8px 12px;
  background: #ffedd5;
  border-radius: 6px;
  border-right: 3px solid #ea580c;
}

/* Dialog */
.technical-dialog :deep(.p-dialog-header) {
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif;
  direction: rtl;
  background: linear-gradient(135deg, #6d28d9, #4c1d95);
  color: #fff;
  padding: 18px 24px;
  border-radius: 14px 14px 0 0;
}

.technical-dialog :deep(.p-dialog-content) {
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif;
  direction: rtl;
  padding: 20px 24px;
  max-height: 65vh;
  overflow-y: auto;
}

.technical-dialog :deep(.p-dialog-footer) {
  padding: 14px 24px;
  border-top: 1px solid #ede9fe;
}

.technical-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.details-section {
  border: 1px solid #ede9fe;
  border-radius: 10px;
  overflow: hidden;
}

.section-title {
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(90deg, #7c3aed, #6d28d9);
  padding: 9px 16px;
  margin: 0;
  border-right: 4px solid #4c1d95;
}

.details-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  border-bottom: 1px solid #f3f0ff;
  border-left: 1px solid #f3f0ff;
  transition: background 0.15s;
}

.detail-item:hover {
  background: #faf7ff;
}

.detail-label {
  font-size: 13px;
  font-weight: 600;
  color: #4b5563;
}

.detail-value {
  font-size: 14px;
  font-weight: 700;
  color: #1e1b4b;
  direction: ltr;
  text-align: left;
}

.unit {
  font-size: 11px;
  font-weight: 400;
  color: #8b5cf6;
  margin-right: 3px;
}

.notes-box {
  padding: 14px 16px;
  background: #faf9ff;
  color: #374151;
  font-size: 14px;
  line-height: 1.8;
  white-space: pre-wrap;
}

/* Dialog Footer */
.dialog-footer {
  display: flex;
  justify-content: flex-start;
  gap: 10px;
}

.print-btn {
  background: #6d28d9 !important;
  border-color: #6d28d9 !important;
  color: #fff !important;
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif !important;
  font-weight: 600 !important;
  border-radius: 8px !important;
}

.print-btn:hover {
  background: #5b21b6 !important;
  border-color: #5b21b6 !important;
}

.close-btn {
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif !important;
  font-weight: 600 !important;
  border-radius: 8px !important;
  color: #6d28d9 !important;
  border-color: #c4b5fd !important;
}

.close-btn:hover {
  background: #f5f3ff !important;
}

/* DataTable overrides */
:deep(.p-datatable) {
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif;
}

:deep(.p-datatable .p-datatable-thead > tr > th) {
  background: #f5f3ff;
  color: #4c1d95;
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif;
  font-weight: 700;
  font-size: 13px;
  padding: 13px 16px;
  border-bottom: 2px solid #ddd6fe;
  text-align: right;
}

:deep(.p-datatable .p-datatable-tbody > tr > td) {
  padding: 12px 16px;
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif;
  font-size: 13px;
  text-align: right;
  border-bottom: 1px solid #f3f0ff;
}

:deep(.p-datatable .p-datatable-tbody > tr:hover) {
  background: #faf7ff !important;
}

:deep(.p-datatable .p-datatable-tbody > tr.p-row-odd) {
  background: #fdfcff;
}

:deep(.p-paginator) {
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif;
  direction: rtl;
  border-top: 1px solid #ede9fe;
  padding: 10px 16px;
}

:deep(.p-paginator .p-paginator-current) {
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif;
  color: #6d28d9;
}

/* ── پنل چت شناور کارگاه ── */
.workshop-chat-panel {
  position: fixed;
  bottom: 20px;
  left: 24px;
  width: 360px;
  height: 500px;
  z-index: 10100;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 40px rgba(109, 40, 217, 0.25);
  border: 1.5px solid #ddd6fe;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.workshop-chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: linear-gradient(135deg, #7c3aed, #4c1d95);
  color: #fff;
  flex-shrink: 0;
}

.workshop-chat-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: 'Vazirmatn', Tahoma, Arial, sans-serif;
  font-size: 13px;
  font-weight: 600;
  direction: rtl;
}

.workshop-chat-close {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  transition: background 0.15s;
  flex-shrink: 0;
}
.workshop-chat-close:hover { background: rgba(239, 68, 68, 0.6); }

/* انیمیشن ورود/خروج چت */
.chat-slide-enter-active,
.chat-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.chat-slide-enter-from,
.chat-slide-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

.chat-btn-active {
  background: #ede9fe !important;
  border-color: #8b5cf6 !important;
  color: #5b21b6 !important;
}

/* ── Chat button in table actions ── */
.ws-chat-btn-wrap {
  display: inline-flex;
  align-items: center;
}

.ws-chat-btn {
  position: relative;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1.5px solid #ddd6fe;
  background: #f5f3ff;
  color: #7c3aed;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  transition: background 0.15s, border-color 0.15s, transform 0.15s;
}
.ws-chat-btn:hover {
  background: #ede9fe;
  border-color: #8b5cf6;
  transform: scale(1.05);
}
.ws-chat-btn.has-unread {
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  border-color: #7c3aed;
  color: #fff;
  animation: chat-pulse 2s infinite;
}

.ws-unread-badge {
  position: absolute;
  top: -6px;
  left: -6px;
  min-width: 16px;
  height: 16px;
  border-radius: 8px;
  background: #ef4444;
  color: #fff;
  font-size: 9px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 3px;
  border: 1.5px solid #fff;
  line-height: 1;
}

@keyframes chat-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(124, 58, 237, 0.5); }
  50%       { box-shadow: 0 0 0 6px rgba(124, 58, 237, 0); }
}

/* Responsive */
@media (max-width: 768px) {
  .dashboard-main {
    padding: 16px;
  }

  .card-header {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .search-input {
    width: 100% !important;
  }

  .details-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-header {
    padding: 0 16px;
  }

  .header-title {
    font-size: 15px;
  }

  .workshop-chat-panel {
    left: 8px;
    right: 8px;
    width: auto;
    bottom: 10px;
    height: 420px;
  }
}
</style>
