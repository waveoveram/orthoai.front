<template>
  <Dialog
    :visible="visible"
    @update:visible="$emit('update:visible', $event)"
    modal
    :style="{ width: '560px', maxWidth: '96vw' }"
    class="timeline-dialog"
  >
    <template #header>
      <div class="tl-dialog-header">
        <i class="pi pi-list-check"></i>
        <span class="tl-dialog-title">گردش کار سفارش</span>
        <span class="tl-order-code">{{ shortId }}</span>
      </div>
    </template>

    <!-- loading -->
    <div v-if="loading" class="tl-center">
      <ProgressSpinner style="width:44px;height:44px" strokeWidth="4" />
      <span class="tl-loading-text">در حال بارگذاری...</span>
    </div>

    <!-- empty -->
    <div v-else-if="!items.length" class="tl-center tl-empty">
      <i class="pi pi-inbox"></i>
      <span>تاریخچه‌ای ثبت نشده است</span>
    </div>

    <!-- timeline -->
    <div v-else class="tl-wrap">
      <div
        v-for="(item, idx) in items"
        :key="idx"
        class="tl-item"
      >
        <!-- ستون چپ: خط + دایره -->
        <div class="tl-track">
          <div
            class="tl-dot"
            :style="{ background: getColor(item.newStatus), boxShadow: `0 0 0 3px ${getColor(item.newStatus)}33` }"
          >
            <i :class="['pi', getIcon(item.newStatus)]"></i>
          </div>
          <div v-if="idx < items.length - 1" class="tl-connector"></div>
        </div>

        <!-- ستون راست: محتوا -->
        <div class="tl-body" :class="{ 'tl-body-last': idx === items.length - 1 }">
          <!-- ردیف عنوان -->
          <div class="tl-row-top">
            <span class="tl-status-label" :style="{ background: getColor(item.newStatus) + '20', color: getColor(item.newStatus), border: `1px solid ${getColor(item.newStatus)}50` }">
              {{ getLabel(item.newStatus) }}
            </span>
            <span class="tl-datetime">
              <i class="pi pi-calendar"></i>&nbsp;{{ formatDate(item.createdAt) }}
              &nbsp;<i class="pi pi-clock"></i>&nbsp;{{ formatTime(item.createdAt) }}
            </span>
          </div>

          <!-- توضیحات -->
          <p v-if="item.description" class="tl-desc">{{ item.description }}</p>

          <!-- بازیگر -->
          <div v-if="item.firstName || item.actorRole" class="tl-actor">
            <i class="pi pi-user"></i>
            <span v-if="item.firstName" class="tl-actor-name">{{ item.firstName }} {{ item.lastName }}</span>
            <span v-else class="tl-actor-name tl-actor-anon">کاربر سیستم</span>
            <span class="tl-role-chip" :style="{ background: getRoleColor(item.actorRole) + '20', color: getRoleColor(item.actorRole) }">
              {{ getRoleLabel(item.actorRole) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div style="display:flex; justify-content:flex-end;">
        <Button label="بستن" icon="pi pi-times" severity="secondary" text @click="$emit('update:visible', false)" />
      </div>
    </template>
  </Dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import api from '@/services/api';
import ProgressSpinner from 'primevue/progressspinner';

const props = defineProps({
  visible: Boolean,
  orderId: [String, Number],
});
defineEmits(['update:visible']);

const loading = ref(false);
const items   = ref([]);

const shortId = computed(() =>
  props.orderId ? String(props.orderId).slice(-12).toUpperCase() : '—'
);

watch(() => props.visible, async (val) => {
  if (val && props.orderId) await loadTimeline();
  else items.value = [];
});

const loadTimeline = async () => {
  loading.value = true;
  try {
    const res = await api.get(`/order/${props.orderId}/timeline`);
    items.value = res.data ?? [];
  } catch {
    items.value = [];
  } finally {
    loading.value = false;
  }
};

// ── نگاشت وضعیت → آیکون ────────────────────────────────
const getIcon = (s) => ({
  Pending:          'pi-clock',
  RevisionRequired: 'pi-replay',
  Rejected:         'pi-times-circle',
  Confirmed:        'pi-verified',
  SentToWorkshop:   'pi-send',
  InProduction:     'pi-cog',
  UnderReview:      'pi-eye',
  RebuildRequired:  'pi-refresh',
  Delivered:        'pi-truck',
  Shipped:          'pi-check-circle',
}[s] ?? 'pi-circle');

// ── نگاشت وضعیت → رنگ ──────────────────────────────────
const getColor = (s) => ({
  Pending:          '#3b82f6',
  RevisionRequired: '#f59e0b',
  Rejected:         '#ef4444',
  Confirmed:        '#10b981',
  SentToWorkshop:   '#8b5cf6',
  InProduction:     '#f97316',
  UnderReview:      '#06b6d4',
  RebuildRequired:  '#ef4444',
  Delivered:        '#3b82f6',
  Shipped:          '#10b981',
}[s] ?? '#94a3b8');

// ── نگاشت وضعیت → برچسب ────────────────────────────────
const getLabel = (s) => ({
  Pending:          'ثبت سفارش',
  RevisionRequired: 'نیاز به اصلاح',
  Rejected:         'رد شده',
  Confirmed:        'تایید شده',
  SentToWorkshop:   'ارسال به کارگاه',
  InProduction:     'شروع ساخت',
  UnderReview:      'ارسال جهت بازبینی',
  RebuildRequired:  'درخواست ساخت مجدد',
  Delivered:        'تایید تحویل',
  Shipped:          'ارسال به مشتری',
}[s] ?? s ?? '—');

// ── نقش ────────────────────────────────────────────────
const getRoleLabel = (r) => ({
  Customer: 'مشتری',
  Expert:   'کارشناس',
  Admin:    'مدیر',
  Workshop: 'کارگاه',
  Shipper:  'ارسال‌کننده',
}[r] ?? r ?? '—');

const getRoleColor = (r) => ({
  Customer: '#3b82f6',
  Expert:   '#8b5cf6',
  Admin:    '#ef4444',
  Workshop: '#f97316',
  Shipper:  '#0d9488',
}[r] ?? '#64748b');

// ── تاریخ و ساعت شمسی ──────────────────────────────────
const formatDate = (d) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }); }
  catch { return d; }
};
const formatTime = (d) => {
  if (!d) return '';
  try { return new Date(d).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }); }
  catch { return ''; }
};
</script>

<style scoped>
/* ── هدر ───────────────────────────────────────────── */
.tl-dialog-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: 'Vazirmatn', sans-serif;
  direction: rtl;
}
.tl-dialog-header .pi { color: #6366f1; font-size: 1.2rem; }
.tl-dialog-title  { font-size: 1.05rem; font-weight: 700; color: #1e293b; }
.tl-order-code    {
  font-family: monospace;
  font-size: 0.8rem;
  background: #f1f5f9;
  color: #64748b;
  padding: 3px 10px;
  border-radius: 20px;
  letter-spacing: 1px;
}

/* ── حالت‌های مرکزی ────────────────────────────────── */
.tl-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 50px 20px;
  color: #94a3b8;
  font-size: 0.9rem;
  font-family: 'Vazirmatn', sans-serif;
}
.tl-empty .pi { font-size: 2.5rem; opacity: 0.4; }
.tl-loading-text { color: #94a3b8; }

/* ── محفظه اصلی تایم‌لاین ──────────────────────────── */
.tl-wrap {
  display: flex;
  flex-direction: column;
  padding: 8px 4px 4px;
  direction: rtl;
  font-family: 'Vazirmatn', sans-serif;
  max-height: 65vh;
  overflow-y: auto;
}

/* ── یک آیتم ───────────────────────────────────────── */
.tl-item {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}

/* ── ستون ردیف (دایره + خط) ────────────────────────── */
.tl-track {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  width: 36px;
}

.tl-dot {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 0.85rem;
  flex-shrink: 0;
  z-index: 1;
}

.tl-connector {
  width: 2px;
  flex: 1;
  min-height: 28px;
  background: linear-gradient(to bottom, #cbd5e1, #e2e8f0);
  margin: 4px 0;
}

/* ── بدنه آیتم ─────────────────────────────────────── */
.tl-body {
  flex: 1;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 12px 14px;
  margin-bottom: 12px;
  transition: box-shadow 0.2s;
}
.tl-body:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.tl-body-last { margin-bottom: 4px; }

/* ردیف عنوان */
.tl-row-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 6px;
}

.tl-status-label {
  font-size: 0.82rem;
  font-weight: 700;
  border-radius: 20px;
  padding: 3px 12px;
  white-space: nowrap;
}

.tl-datetime {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 0.78rem;
  color: #94a3b8;
  white-space: nowrap;
}
.tl-datetime .pi { font-size: 0.7rem; }

/* توضیحات */
.tl-desc {
  font-size: 0.85rem;
  color: #475569;
  line-height: 1.6;
  margin: 4px 0 8px;
  background: #fff;
  border-right: 3px solid #e2e8f0;
  padding: 6px 10px;
  border-radius: 0 6px 6px 0;
}

/* بازیگر */
.tl-actor {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
}
.tl-actor .pi { color: #94a3b8; font-size: 0.8rem; }
.tl-actor-name {
  font-size: 0.82rem;
  font-weight: 600;
  color: #334155;
}
.tl-actor-anon { color: #94a3b8; font-style: italic; }
.tl-role-chip {
  font-size: 0.73rem;
  font-weight: 700;
  border-radius: 20px;
  padding: 2px 9px;
}

/* اسکرول‌بار سبک */
.tl-wrap::-webkit-scrollbar { width: 5px; }
.tl-wrap::-webkit-scrollbar-track { background: transparent; }
.tl-wrap::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
</style>
