<template>
  <Dialog
    :visible="visible"
    @update:visible="$emit('update:visible', $event)"
    modal
    :style="{ width: '480px', maxWidth: '96vw', padding: 0 }"
    class="cd-dialog"
    :closable="true"
  >
    <template #header>
      <div class="cd-header">
        <div class="cd-header-icon"><i class="pi pi-comments"></i></div>
        <div class="cd-header-meta">
          <span class="cd-title">گفتگوی مستقیم</span>
          <span class="cd-sub">سفارش #{{ shortId }}</span>
        </div>
      </div>
    </template>

    <div class="cd-body">
      <ChatComponent
        v-if="visible && orderId"
        :orderId="orderId"
        :currentUserId="currentUserId"
        :currentSegment="segment"
      />
    </div>
  </Dialog>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import ChatComponent from '@/components/Chat.vue';

const props = defineProps({
  visible:   Boolean,
  orderId:   [String, Number],
  segment:   { type: String, default: 'Customer_Expert' },
});
defineEmits(['update:visible']);

const currentUserId = ref(null);

const shortId = computed(() =>
  props.orderId ? String(props.orderId).slice(-8).toUpperCase() : '—'
);

onMounted(() => {
  try {
    const token = localStorage.getItem('token');
    if (token) {
      const p = JSON.parse(atob(token.split('.')[1]));
      currentUserId.value =
        p.nameid ||
        p['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
    }
  } catch {}
});
</script>

<style scoped>
:deep(.cd-dialog .p-dialog-header) {
  background: #0f172a !important;
  padding: 0 !important;
  border-radius: 14px 14px 0 0 !important;
}
:deep(.cd-dialog .p-dialog-content) {
  padding: 0 !important;
  height: 520px;
  display: flex;
  flex-direction: column;
}
:deep(.cd-dialog) {
  border-radius: 14px !important;
  overflow: hidden !important;
  font-family: 'Vazirmatn', sans-serif !important;
}

.cd-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0.9rem 1.2rem;
  direction: rtl;
  width: 100%;
}
.cd-header-icon {
  width: 38px; height: 38px; border-radius: 10px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1rem;
}
.cd-header-meta { display: flex; flex-direction: column; }
.cd-title { font-size: 0.95rem; font-weight: 700; color: #f8fafc; }
.cd-sub   { font-size: 0.72rem; color: #64748b; margin-top: 1px; font-family: monospace; }

.cd-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
}
</style>
