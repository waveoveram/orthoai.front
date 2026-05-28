<template>
  <Dialog
    :visible="visible"
    @update:visible="$emit('update:visible', $event)"
    modal
    :style="{ width: '95vw', maxWidth: '860px' }"
    :closable="!saving && !sendingToWorkshop"
    class="tech-dialog"
  >
    <template #header>
      <div class="tech-dialog-header">
        <div class="tech-header-main">
          <i class="pi pi-cog text-primary"></i>
          <span>{{ isReadOnly ? 'مشاهده مشخصات فنی ساخت' : 'مشخصات فنی ساخت' }}</span>
        </div>
        <div class="tech-header-badges">
          <span class="tech-order-code">
            کد: {{ orderId?.toString().slice(-12).toUpperCase() }}
          </span>
          <!-- نشان فقط‌خواندنی -->
          <span v-if="isReadOnly" class="readonly-badge">
            <i class="pi pi-lock"></i>
            {{
              orderStatus === 'InProduction'   ? 'در حال ساخت — فقط مشاهده' :
              orderStatus === 'SentToWorkshop' ? 'ارسال شده به کارگاه — فقط مشاهده' :
              orderStatus === 'RebuildRequired'? 'ساخت مجدد — فقط مشاهده' :
              orderStatus === 'Delivered'      ? 'تحویل شده — فقط مشاهده' :
              'فقط مشاهده'
            }}
          </span>
        </div>
      </div>
    </template>

    <!-- بنر فقط‌خواندنی بالای فرم -->
    <div v-if="isReadOnly" class="readonly-banner">
      <i class="pi pi-info-circle"></i>
      {{
        orderStatus === 'InProduction'    ? 'سفارش در حال ساخت است. امکان ویرایش مشخصات فنی وجود ندارد.' :
        orderStatus === 'SentToWorkshop'  ? 'سفارش به کارگاه ارسال شده است. امکان ویرایش مشخصات فنی وجود ندارد.' :
        orderStatus === 'RebuildRequired' ? 'سفارش در صف ساخت مجدد است. امکان ویرایش مشخصات فنی وجود ندارد.' :
        orderStatus === 'Delivered'       ? 'سفارش تحویل داده شده است. امکان ویرایش مشخصات فنی وجود ندارد.' :
        'امکان ویرایش مشخصات فنی در وضعیت فعلی وجود ندارد.'
      }}
    </div>

    <form @submit.prevent="save" class="tech-form">

      <!-- ── اندازه پا ───────────────────────────────────── -->
      <fieldset class="tech-group" :class="{ 'readonly-group': isReadOnly }">
        <legend>
          <i class="pi pi-arrows-h"></i> اندازه پا
          <span v-if="lastLocalMeasurement" class="tech-measure-badge">
            <i class="pi pi-check-circle"></i> از اندازه‌گیری دیجیتال
          </span>
        </legend>
        <div class="tech-grid-2">
          <div class="tech-field">
            <label>طول پا <span class="unit">(cm)</span></label>
            <InputNumber v-model="form.footLength" :minFractionDigits="1" :maxFractionDigits="2"
              placeholder="0.00" class="w-full" :disabled="isReadOnly"
              :class="{ 'tech-field-measured': !!lastLocalMeasurement }" />
          </div>
          <div class="tech-field">
            <label>عرض پا <span class="unit">(cm)</span></label>
            <InputNumber v-model="form.footWidth" :minFractionDigits="1" :maxFractionDigits="2"
              placeholder="0.00" class="w-full" :disabled="isReadOnly"
              :class="{ 'tech-field-measured': !!lastLocalMeasurement }" />
          </div>
        </div>

        <!-- دکمه باز کردن اندازه‌گیری دیجیتال -->
        <div v-if="!isReadOnly && imageUrl" class="tech-measure-action">
          <button type="button" class="tech-measure-btn" @click="openMeasureDialog">
            <i class="pi pi-arrows-h"></i>
            اندازه‌گیری دیجیتال پا
          </button>
          <span v-if="lastLocalMeasurement" class="tech-measure-hint">
            طول: <strong>{{ lastLocalMeasurement.lengthCm.toFixed(1) }} cm</strong>
            &nbsp;|&nbsp;
            عرض: <strong>{{ lastLocalMeasurement.widthCm.toFixed(1) }} cm</strong>
          </span>
        </div>
      </fieldset>

      <!-- ── ارتفاع‌های داخلی / خارجی پای راست ─────────── -->
      <fieldset class="tech-group" :class="{ 'readonly-group': isReadOnly }">
        <legend><i class="pi pi-sort-amount-up"></i> ارتفاع‌های پای راست <span class="unit">(mm)</span></legend>
        <div class="tech-grid-2">
          <div class="tech-side-block">
            <div class="side-title inside">داخلی</div>
            <div class="tech-grid-2-inner">
              <div class="tech-field">
                <label>پاشنه</label>
                <InputNumber v-model="form.rInnerHeelH" :minFractionDigits="1" :maxFractionDigits="2"
                  placeholder="0.00" class="w-full" :disabled="isReadOnly" />
              </div>
              <div class="tech-field">
                <label>انگشتان</label>
                <InputNumber v-model="form.rInnerToeH" :minFractionDigits="1" :maxFractionDigits="2"
                  placeholder="0.00" class="w-full" :disabled="isReadOnly" />
              </div>
            </div>
          </div>
          <div class="tech-side-block">
            <div class="side-title outside">خارجی</div>
            <div class="tech-grid-2-inner">
              <div class="tech-field">
                <label>پاشنه</label>
                <InputNumber v-model="form.rOuterHeelH" :minFractionDigits="1" :maxFractionDigits="2"
                  placeholder="0.00" class="w-full" :disabled="isReadOnly" />
              </div>
              <div class="tech-field">
                <label>انگشتان</label>
                <InputNumber v-model="form.rOuterToeH" :minFractionDigits="1" :maxFractionDigits="2"
                  placeholder="0.00" class="w-full" :disabled="isReadOnly" />
              </div>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- ── پاشنه + کوتاهی اندام ───────────────────────── -->
      <fieldset class="tech-group" :class="{ 'readonly-group': isReadOnly }">
        <legend><i class="pi pi-minus-circle"></i> پاشنه و کوتاهی اندام <span class="unit">(mm)</span></legend>
        <div class="tech-grid-3">
          <div class="tech-field">
            <label>ارتفاع پاشنه</label>
            <InputNumber v-model="form.heelHeight" :minFractionDigits="1" :maxFractionDigits="2"
              placeholder="0.00" class="w-full" :disabled="isReadOnly" />
          </div>
          <div class="tech-field">
            <label>کوتاهی پای راست</label>
            <InputNumber v-model="form.rLegShortness" :minFractionDigits="1" :maxFractionDigits="2"
              placeholder="0.00" class="w-full" :disabled="isReadOnly" />
          </div>
          <div class="tech-field">
            <label>کوتاهی پای چپ</label>
            <InputNumber v-model="form.lLegShortness" :minFractionDigits="1" :maxFractionDigits="2"
              placeholder="0.00" class="w-full" :disabled="isReadOnly" />
          </div>
        </div>
      </fieldset>

      <!-- ── ارتفاع سپورت ───────────────────────────────── -->
      <fieldset class="tech-group" :class="{ 'readonly-group': isReadOnly }">
        <legend><i class="pi pi-sort-amount-down"></i> ارتفاع سپورت <span class="unit">(mm)</span></legend>
        <div class="tech-grid-2">
          <div class="tech-side-block">
            <div class="side-title right-foot">پای راست</div>
            <div class="tech-grid-2-inner">
              <div class="tech-field">
                <label>داخلی</label>
                <InputNumber v-model="form.rInnerSupportH" :minFractionDigits="1" :maxFractionDigits="2"
                  placeholder="0.00" class="w-full" :disabled="isReadOnly" />
              </div>
              <div class="tech-field">
                <label>خارجی</label>
                <InputNumber v-model="form.rOuterSupportH" :minFractionDigits="1" :maxFractionDigits="2"
                  placeholder="0.00" class="w-full" :disabled="isReadOnly" />
              </div>
            </div>
          </div>
          <div class="tech-side-block">
            <div class="side-title left-foot">پای چپ</div>
            <div class="tech-grid-2-inner">
              <div class="tech-field">
                <label>داخلی</label>
                <InputNumber v-model="form.lInnerSupportH" :minFractionDigits="1" :maxFractionDigits="2"
                  placeholder="0.00" class="w-full" :disabled="isReadOnly" />
              </div>
              <div class="tech-field">
                <label>خارجی</label>
                <InputNumber v-model="form.lOuterSupportH" :minFractionDigits="1" :maxFractionDigits="2"
                  placeholder="0.00" class="w-full" :disabled="isReadOnly" />
              </div>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- ── متاتارسال و پارامتاتارسال ─────────────────── -->
      <fieldset class="tech-group" :class="{ 'readonly-group': isReadOnly }">
        <legend><i class="pi pi-th-large"></i> متاتارسال و پارامتاتارسال</legend>
        <div class="tech-grid-2">
          <div class="tech-side-block">
            <div class="side-title right-foot">پای راست</div>
            <div class="tech-grid-2-inner">
              <div class="tech-field">
                <label>متاتارسال پد</label>
                <InputText v-model="form.rMetatarsalPad" placeholder="توضیح..." class="w-full"
                  :disabled="isReadOnly" />
              </div>
              <div class="tech-field">
                <label>پارامتاتارسال</label>
                <InputText v-model="form.rParametatarsal" placeholder="توضیح..." class="w-full"
                  :disabled="isReadOnly" />
              </div>
            </div>
          </div>
          <div class="tech-side-block">
            <div class="side-title left-foot">پای چپ</div>
            <div class="tech-grid-2-inner">
              <div class="tech-field">
                <label>متاتارسال پد</label>
                <InputText v-model="form.lMetatarsalPad" placeholder="توضیح..." class="w-full"
                  :disabled="isReadOnly" />
              </div>
              <div class="tech-field">
                <label>پارامتاتارسال</label>
                <InputText v-model="form.lParametatarsal" placeholder="توضیح..." class="w-full"
                  :disabled="isReadOnly" />
              </div>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- ── یادداشت فنی ────────────────────────────────── -->
      <fieldset class="tech-group" :class="{ 'readonly-group': isReadOnly }">
        <legend><i class="pi pi-pencil"></i> یادداشت فنی کارگاه</legend>
        <Textarea
          v-model="form.technicalNotes"
          rows="4"
          class="w-full"
          placeholder="دستورالعمل‌ها و توضیحات فنی برای کارگاه..."
          autoResize
          :disabled="isReadOnly"
        />
      </fieldset>

      <!-- ── footer ────────────────────────────────────── -->
      <div class="tech-footer">
        <Button
          label="بستن"
          icon="pi pi-times"
          class="p-button-text p-button-secondary"
          type="button"
          :disabled="saving || sendingToWorkshop"
          @click="$emit('update:visible', false)"
        />

        <!-- دکمه‌های ویرایش — فقط در حالت قابل ویرایش -->
        <template v-if="!isReadOnly">
          <Button
            type="submit"
            label="ذخیره مشخصات"
            icon="pi pi-save"
            severity="secondary"
            :loading="saving"
            :disabled="sendingToWorkshop || orderSentToWorkshop"
          />
          <Button
            type="button"
            label="ثبت نهایی و ارسال به کارگاه"
            icon="pi pi-send"
            severity="success"
            :loading="sendingToWorkshop"
            :disabled="saving || !detailsSaved || orderSentToWorkshop"
            v-tooltip.top="!detailsSaved ? 'ابتدا مشخصات را ذخیره کنید' : ''"
            @click="sendToWorkshop"
          />
        </template>
      </div>

      <!-- نشان وضعیت ارسال شده (بعد از کلیک در همین session) -->
      <div v-if="orderSentToWorkshop" class="workshop-sent-banner">
        <i class="pi pi-check-circle"></i>
        سفارش با موفقیت به کارگاه ارسال شد
      </div>

    </form>
  </Dialog>

  <!-- ── دیالوگ اندازه‌گیری دیجیتال (nested) ── -->
  <FootMeasurementDialog
    v-model="isMeasureDialogVisible"
    :image-url="imageUrl"
    :order-id="String(orderId || '')"
    @measured="onMeasured"
  />
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import api from '@/services/api';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';
import FootMeasurementDialog from '@/dialogs/FootMeasurementDialog.vue';

const props = defineProps({
  visible:     Boolean,
  orderId:     [String, Number],
  orderStatus: { type: String, default: null },  // وضعیت جاری سفارش
  measurement: { type: Object,  default: null }, // آخرین اندازه‌گیری از والد { lengthCm, widthCm }
  imageUrl:    { type: String,  default: '' },   // آدرس عکس از بالا برای اندازه‌گیری
});
const emit = defineEmits(['update:visible', 'saved', 'sentToWorkshop', 'measured']);

const toast               = useToast();
const confirm             = useConfirm();
const saving              = ref(false);
const sendingToWorkshop   = ref(false);
const detailsSaved        = ref(false);
const orderSentToWorkshop = ref(false);

// ── اندازه‌گیری دیجیتال ─────────────────────────────────────────────────
const isMeasureDialogVisible = ref(false);
// ترکیب آخرین اندازه‌گیری: از والد (props.measurement) یا از داخل این دیالوگ
const lastLocalMeasurement   = ref(null);

// وقتی والد measurement جدید می‌فرستد، local را هم آپدیت کن
watch(() => props.measurement, (m) => { if (m) lastLocalMeasurement.value = m }, { immediate: true });

function openMeasureDialog() {
  isMeasureDialogVisible.value = true;
}

function onMeasured({ lengthCm, widthCm }) {
  // آپدیت فوری فیلدهای فرم
  form.value.footLength = lengthCm;
  form.value.footWidth  = widthCm;
  // کش local
  lastLocalMeasurement.value = { lengthCm, widthCm };
  // اطلاع به والد (OrderDialog) تا lastMeasurement آن هم آپدیت شود
  emit('measured', { lengthCm, widthCm });
}

// فقط وقتی سفارش «تایید شده» یا «در بازبینی» است کارشناس می‌تواند ویرایش کند
const isReadOnly = computed(() => {
  if (orderSentToWorkshop.value) return true;
  return props.orderStatus !== 'Confirmed' && props.orderStatus !== 'UnderReview';
});

const initForm = () => ({
  footLength:       null,
  footWidth:        null,
  rInnerHeelH:      null,
  rInnerToeH:       null,
  rOuterHeelH:      null,
  rOuterToeH:       null,
  heelHeight:       null,
  rLegShortness:    null,
  lLegShortness:    null,
  lInnerSupportH:   null,
  rInnerSupportH:   null,
  lOuterSupportH:   null,
  rOuterSupportH:   null,
  rMetatarsalPad:   '',
  lMetatarsalPad:   '',
  rParametatarsal:  '',
  lParametatarsal:  '',
  technicalNotes:   '',
});

const form = ref(initForm());

// بارگذاری داده‌های موجود هنگام باز شدن دیالوگ
watch(() => props.visible, async (val) => {
  if (!val || !props.orderId) return;

  detailsSaved.value        = false;
  orderSentToWorkshop.value = false;
  // بازنشانی measurement local به مقدار پراپ فعلی
  lastLocalMeasurement.value = props.measurement ?? null;

  try {
    const res = await api.get(`/order/technical/${props.orderId}`);
    if (res.data) {
      const d = res.data;
      form.value = {
        // طول و عرض: اگر اندازه‌گیری انجام شده باشد آن را اولویت بده،
        // در غیر این صورت مقدار ذخیره‌شده در DB را بارگذاری کن
        footLength:      props.measurement?.lengthCm ?? d.footLength ?? null,
        footWidth:       props.measurement?.widthCm  ?? d.footWidth  ?? null,
        rInnerHeelH:     d.rInnerHeelH     ?? null,
        rInnerToeH:      d.rInnerToeH      ?? null,
        rOuterHeelH:     d.rOuterHeelH     ?? null,
        rOuterToeH:      d.rOuterToeH      ?? null,
        heelHeight:      d.heelHeight      ?? null,
        rLegShortness:   d.rLegShortness   ?? null,
        lLegShortness:   d.lLegShortness   ?? null,
        lInnerSupportH:  d.lInnerSupportH  ?? null,
        rInnerSupportH:  d.rInnerSupportH  ?? null,
        lOuterSupportH:  d.lOuterSupportH  ?? null,
        rOuterSupportH:  d.rOuterSupportH  ?? null,
        rMetatarsalPad:  d.rMetatarsalPad  ?? '',
        lMetatarsalPad:  d.lMetatarsalPad  ?? '',
        rParametatarsal: d.rParametatarsal ?? '',
        lParametatarsal: d.lParametatarsal ?? '',
        technicalNotes:  d.technicalNotes  ?? '',
      };
      detailsSaved.value = true;
    } else {
      form.value = {
        ...initForm(),
        // اگر DB خالی بود ولی اندازه‌گیری وجود دارد، آن را پیش‌پر کن
        footLength: props.measurement?.lengthCm ?? null,
        footWidth:  props.measurement?.widthCm  ?? null,
      };
    }
  } catch {
    form.value = initForm();
  }
});

// بروزرسانی live از والد: وقتی کاربر محاسبه‌ای در OrderDialog انجام داد
watch(() => props.measurement, (m) => {
  if (!m || !props.visible || isReadOnly.value) return;
  form.value.footLength      = m.lengthCm;
  form.value.footWidth       = m.widthCm;
  lastLocalMeasurement.value = m;
}, { deep: true });

// ذخیره مشخصات فنی (بدون بستن دیالوگ)
const save = async () => {
  if (isReadOnly.value) return;
  saving.value = true;
  try {
    await api.post(`/order/technical/${props.orderId}`, form.value);
    detailsSaved.value = true;
    toast.add({ severity: 'success', summary: 'ذخیره شد', detail: 'مشخصات فنی ذخیره شد. اکنون می‌توانید به کارگاه ارسال کنید.', life: 3500 });
    emit('saved');
  } catch (err) {
    const msg = err.response?.data?.message || 'خطا در ذخیره اطلاعات.';
    toast.add({ severity: 'error', summary: 'خطا', detail: msg, life: 4000 });
  } finally {
    saving.value = false;
  }
};

// ارسال نهایی به کارگاه — با تایید قبلی
const sendToWorkshop = () => {
  if (isReadOnly.value) return;

  confirm.require({
    message:       'پس از ارسال به کارگاه، امکان ویرایش مشخصات فنی وجود نخواهد داشت. آیا مطمئن هستید؟',
    header:        'تایید ارسال به کارگاه',
    icon:          'pi pi-exclamation-triangle',
    acceptLabel:   'بله، ارسال شود',
    rejectLabel:   'انصراف',
    acceptClass:   'p-button-success',
    rejectClass:   'p-button-text p-button-secondary',
    accept:        () => doSendToWorkshop(),
  });
};

const doSendToWorkshop = async () => {
  sendingToWorkshop.value = true;
  try {
    await api.post(`/order/technical/${props.orderId}/send-to-workshop`);
    orderSentToWorkshop.value = true;
    toast.add({ severity: 'success', summary: 'ارسال شد', detail: 'سفارش با موفقیت به کارگاه ارسال شد.', life: 4000 });
    emit('sentToWorkshop');
    setTimeout(() => emit('update:visible', false), 2000);
  } catch (err) {
    const msg = err.response?.data?.message || err.response?.data || 'خطا در ارسال به کارگاه.';
    toast.add({ severity: 'error', summary: 'خطا', detail: msg, life: 4000 });
  } finally {
    sendingToWorkshop.value = false;
  }
};
</script>

<style scoped>
.tech-dialog :deep(.p-dialog-content) { padding: 20px; }

/* ── هدر ──────────────────────────────────── */
.tech-dialog-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 0;
}
.tech-header-main {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.1rem;
  font-weight: 700;
  color: #1e293b;
  font-family: 'Vazirmatn', sans-serif;
}
.tech-header-badges {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}
.tech-order-code {
  font-size: 0.82rem;
  color: #64748b;
  background: #f1f5f9;
  padding: 3px 10px;
  border-radius: 20px;
  letter-spacing: 1px;
}
.readonly-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.78rem;
  font-weight: 700;
  color: #92400e;
  background: #fef3c7;
  border: 1px solid #fcd34d;
  padding: 3px 10px;
  border-radius: 20px;
}

/* ── بنر فقط‌خواندنی ──────────────────────── */
.readonly-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: #fffbeb;
  border: 1px solid #fcd34d;
  border-radius: 10px;
  color: #78350f;
  font-size: 0.88rem;
  font-weight: 600;
  margin-bottom: 4px;
  font-family: 'Vazirmatn', sans-serif;
  direction: rtl;
}

/* ── فرم ──────────────────────────────────── */
.tech-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  font-family: 'Vazirmatn', sans-serif;
  direction: rtl;
}

.tech-group {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 16px 18px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0,0,0,0.03);
  transition: background 0.2s;
}

/* حالت فقط‌خواندنی: زمینه کمی خاکستری‌تر */
.readonly-group {
  background: #f8fafc;
}
.readonly-group legend {
  background: #64748b !important;
}

/* ── badge اندازه‌گیری دیجیتال ── */
.tech-measure-badge {
  display: inline-flex; align-items: center; gap: 4px;
  margin-right: 10px;
  font-size: 0.7rem; font-weight: 500;
  color: #4ade80;
  background: rgba(74,222,128,0.12);
  border: 1px solid rgba(74,222,128,0.3);
  padding: 2px 8px; border-radius: 10px;
  font-family: 'Vazirmatn', sans-serif;
}
.tech-measure-badge .pi { font-size: 0.65rem; }

/* هایلایت فیلدهای پر‌شده از اندازه‌گیری */
.tech-field-measured :deep(.p-inputnumber-input) {
  border-color: rgba(74,222,128,0.4) !important;
  background: rgba(74,222,128,0.04) !important;
}

/* ── دکمه اندازه‌گیری دیجیتال ── */
.tech-measure-action {
  display: flex; align-items: center; gap: 14px; flex-wrap: wrap;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #e2e8f0;
}
.tech-measure-btn {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 8px 18px; border-radius: 9px;
  border: 1.5px solid #6366f1;
  background: linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.06));
  color: #6366f1; font-family: 'Vazirmatn', sans-serif;
  font-size: 0.84rem; font-weight: 600; cursor: pointer;
  transition: all 0.18s; white-space: nowrap;
}
.tech-measure-btn:hover {
  background: linear-gradient(135deg, rgba(99,102,241,0.18), rgba(139,92,246,0.14));
  border-color: #8b5cf6; color: #8b5cf6;
  box-shadow: 0 2px 12px rgba(99,102,241,0.2);
  transform: translateY(-1px);
}
.tech-measure-btn .pi { font-size: 0.9rem; }

.tech-measure-hint {
  font-size: 0.8rem; color: #64748b;
  font-family: 'Vazirmatn', sans-serif;
  background: #f8fafc; border: 1px solid #e2e8f0;
  padding: 5px 12px; border-radius: 8px;
}
.tech-measure-hint strong { color: #1e293b; font-weight: 700; }

.tech-group legend {
  background: #1e293b;
  color: #ffffff;
  padding: 5px 14px;
  border-radius: 6px;
  font-size: 0.88rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 7px;
}
.unit {
  font-size: 0.75rem;
  font-weight: 400;
  opacity: 0.75;
}

/* ── grid layouts ─────────────────────────── */
.tech-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-top: 12px;
}
.tech-grid-3 {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 14px;
  margin-top: 12px;
}
.tech-grid-2-inner {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 8px;
}

@media (max-width: 640px) {
  .tech-grid-2      { grid-template-columns: 1fr; }
  .tech-grid-3      { grid-template-columns: 1fr 1fr; }
  .tech-grid-2-inner { grid-template-columns: 1fr; }
}

/* ── side block ───────────────────────────── */
.tech-side-block {
  border: 1px solid #f1f5f9;
  border-radius: 8px;
  padding: 10px 12px;
  background: #fafafa;
}

.side-title {
  font-size: 0.78rem;
  font-weight: 700;
  border-radius: 4px;
  padding: 2px 10px;
  display: inline-block;
  margin-bottom: 4px;
}
.inside      { background: #dbeafe; color: #1d4ed8; }
.outside     { background: #fce7f3; color: #9d174d; }
.right-foot  { background: #d1fae5; color: #065f46; }
.left-foot   { background: #fef3c7; color: #92400e; }

/* ── فیلد ─────────────────────────────────── */
.tech-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.tech-field label {
  font-size: 0.82rem;
  font-weight: 600;
  color: #475569;
}
.tech-field :deep(.p-inputnumber),
.tech-field :deep(.p-inputnumber-input),
.tech-field :deep(.p-inputtext) {
  width: 100%;
}

/* ── footer ───────────────────────────────── */
.tech-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid #e2e8f0;
  flex-wrap: wrap;
}

/* ── بنر تایید ارسال به کارگاه ────────────── */
.workshop-sent-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 14px;
  padding: 12px 20px;
  background: #d1fae5;
  border: 1px solid #6ee7b7;
  border-radius: 10px;
  color: #065f46;
  font-size: 0.95rem;
  font-weight: 700;
  animation: fadeSlideIn 0.4s ease;
}

@keyframes fadeSlideIn {
  from { opacity: 0; transform: translateY(-8px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
