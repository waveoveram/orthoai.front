<template>
  <div class="order-page p-4">
    <div class="toolbar mb-4">
      <h2 class="page-title">لیست سفارشات کفی پا</h2>
      <Button 
        label="ثبت سفارش جدید" 
        icon="pi pi-plus-circle" 
        class="btn-new" 
        @click="openNewOrder" 
      />
    </div>

    <div class="orders-grid">
      <div v-for="order in orders" :key="order.id" class="order-card">
        <div class="order-header">
          <span class="order-id">کد: {{ order.id.split('-')[0] }}</span>
          <Tag :value="getStatusLabel(order.currentStatus)" :severity="getStatusSeverity(order.currentStatus)" />
        </div>
        
        <div class="order-body">
          <div class="info-row">
            <i class="pi pi-user"></i>
            <span><strong>بیمار:</strong> {{ order.isForSelf ? 'خودم' : order.patientName }}</span>
          </div>
          <div class="info-row">
            <i class="pi pi-calendar"></i>
            <span><strong>تاریخ:</strong> {{ toPersianDate(order.createdAt) }}</span>
          </div>
        </div>

        <div class="order-footer">
          <Button icon="pi pi-pencil" class="p-button-rounded p-button-text" v-tooltip.top="'ویرایش'" @click="editOrder(order)" />
          <Button icon="pi pi-list-check" class="p-button-rounded p-button-text" severity="help" v-tooltip.top="'گردش کار سفارش'" @click="openTimeline(order)" />
          <Button icon="pi pi-trash" class="p-button-rounded p-button-text p-button-danger" v-tooltip.top="'حذف'" @click="confirmDelete(order.id)" />
        </div>
      </div>
    </div>

    <OrderDialog
      v-model:visible="displayDialog"
      :is-edit="isEdit"
      :order-id="currentOrderId"
      :form-data="selectedOrderData"
      @saved="fetchOrders"
    />

    <OrderTimelineDialog
      v-model:visible="isTimelineVisible"
      :order-id="timelineOrderId"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '@/services/api';
import { v4 as uuidv4 } from 'uuid';
import OrderDialog from '@/dialogs/OrderDialog.vue';
import OrderTimelineDialog from '@/dialogs/OrderTimelineDialog.vue';
import Tag from 'primevue/tag';
import { useToast } from 'primevue/usetoast';     // اضافه شد
import { useConfirm } from 'primevue/useconfirm';

const orders = ref([]);
const displayDialog = ref(false);
const isEdit = ref(false);
const currentOrderId = ref(null);
const selectedOrderData = ref({});

const isTimelineVisible = ref(false);
const timelineOrderId = ref(null);

const openTimeline = (order) => {
  timelineOrderId.value = order.id;
  isTimelineVisible.value = true;
};

const toast = useToast();
const confirm = useConfirm();

const fetchOrders = async () => {
  const res = await api.get('/order/my-orders');
  orders.value = res.data;
};

const confirmDelete = (orderId) => {
  confirm.require({
    message: 'آیا از حذف این سفارش اطمینان دارید؟ این عملیات غیرقابل بازگشت است.',
    header: 'تایید حذف سفارش',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    acceptLabel: 'بله، حذف شود',
    rejectLabel: 'انصراف',
    accept: async () => {
      try {
        await api.delete(`/order/${orderId}`); // فرض بر این است که متد Delete در بک‌اِند دارید
        toast.add({ 
          severity: 'success', 
          summary: 'حذف موفق', 
          detail: 'سفارش با موفقیت از سیستم حذف شد', 
          life: 3000 
        });
        await fetchOrders(); // نوسازی لیست
      } catch (error) {
        toast.add({ 
          severity: 'error', 
          summary: 'خطا', 
          detail: 'حذف سفارش با خطا مواجه شد', 
          life: 4000 
        });
      }
    }
  });
};

const openNewOrder = () => {
  isEdit.value = false;
  currentOrderId.value = uuidv4();
  selectedOrderData.value = { isForSelf: true }; // مقادیر اولیه
  displayDialog.value = true;
};

const editOrder = (order) => {
  isEdit.value = true;
  currentOrderId.value = order.id;
  selectedOrderData.value = { ...order };
  displayDialog.value = true;
};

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
})[s] ?? s ?? '—';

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
})[s] ?? 'secondary';
const toPersianDate = (d) => new Date(d).toLocaleDateString('fa-IR');

onMounted(fetchOrders);
</script>

<style scoped>
.order-page { background-color: var(--bg-main); min-height: 100vh; direction: rtl; }
.toolbar { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid var(--border-color); padding-bottom: 15px; }
.page-title { color: var(--primary-blue); font-weight: 800; margin: 0; }
.orders-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.5rem; margin-top: 1rem; }
.order-card { background: var(--card-bg); border-radius: 16px; border: 1px solid var(--border-color); padding: 20px; transition: all 0.3s ease; }
.order-card:hover { transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,0,0,0.05); }
.order-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
.info-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; color: #64748b; }
.order-footer { display: flex; justify-content: flex-end; gap: 5px; border-top: 1px solid var(--border-color); pt: 10px; margin-top: 10px; }
</style>