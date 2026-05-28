<template>
  <Dialog
    :visible="visible"
    @update:visible="$emit('update:visible', $event)"
    modal
    class="addr-dialog"
    :style="{ width: '96vw', maxWidth: '640px' }"
    :closable="!saving"
  >
    <template #header>
      <div class="addr-header">
        <div class="addr-header-icon"><i class="pi pi-map-marker"></i></div>
        <div class="addr-header-meta">
          <span class="addr-title">آدرس‌های من</span>
          <span class="addr-sub">مدیریت آدرس‌های تحویل</span>
        </div>
      </div>
    </template>

    <div class="addr-body">
      <!-- ══ List view ══ -->
      <template v-if="!formMode">
        <div class="addr-toolbar">
          <button class="addr-add-btn" @click="openAdd">
            <i class="pi pi-plus"></i> افزودن آدرس جدید
          </button>
        </div>

        <div v-if="loading" class="addr-loading">
          <i class="pi pi-spin pi-spinner"></i> در حال بارگذاری...
        </div>

        <div v-else-if="addresses.length === 0" class="addr-empty">
          <i class="pi pi-map"></i>
          <span>هنوز آدرسی ثبت نشده است.</span>
        </div>

        <div v-else class="addr-list">
          <div
            v-for="addr in addresses"
            :key="addr.id"
            class="addr-card"
            :class="{ 'is-default': addr.is_default }"
          >
            <div class="addr-card-top">
              <div class="addr-card-title">
                <i class="pi pi-home"></i>
                {{ addr.title }}
                <span v-if="addr.is_default" class="addr-default-badge">
                  <i class="pi pi-star-fill"></i> پیش‌فرض
                </span>
              </div>
              <div class="addr-card-actions">
                <button v-if="!addr.is_default" class="addr-act star" v-tooltip.top="'تعیین پیش‌فرض'" @click="setDefault(addr.id)">
                  <i class="pi pi-star"></i>
                </button>
                <button class="addr-act edit" v-tooltip.top="'ویرایش'" @click="openEdit(addr)">
                  <i class="pi pi-pencil"></i>
                </button>
                <button class="addr-act del" v-tooltip.top="'حذف'" @click="deleteAddr(addr.id)">
                  <i class="pi pi-trash"></i>
                </button>
              </div>
            </div>
            <div class="addr-card-body">
              <div class="addr-row"><i class="pi pi-user"></i> {{ addr.recipient_name }}</div>
              <div class="addr-row"><i class="pi pi-phone"></i> {{ addr.phone }}</div>
              <div class="addr-row addr-full">
                <i class="pi pi-map-marker"></i>
                {{ addr.province }}، {{ addr.city_village }}،
                <template v-if="addr.street"> خ {{ addr.street }}،</template>
                <template v-if="addr.alley"> ک {{ addr.alley }}،</template>
                <template v-if="addr.plaque"> پ {{ addr.plaque }}</template>
                <template v-if="addr.unit">، و {{ addr.unit }}</template>
              </div>
              <div class="addr-row"><i class="pi pi-tag"></i> کد پستی: {{ addr.postal_code }}</div>
            </div>
          </div>
        </div>
      </template>

      <!-- ══ Form view ══ -->
      <template v-else>
        <div class="addr-form-header">
          <button class="addr-back-btn" @click="formMode = false">
            <i class="pi pi-arrow-right"></i> بازگشت
          </button>
          <span class="addr-form-title">{{ editingId ? 'ویرایش آدرس' : 'افزودن آدرس جدید' }}</span>
        </div>

        <div class="addr-form">
          <!-- ردیف ۱ -->
          <div class="addr-fg">
            <label class="addr-label">نام آدرس <span class="req">*</span></label>
            <InputText v-model="form.title" class="addr-input" placeholder="مثال: خانه، محل کار" />
          </div>

          <div class="addr-grid-2">
            <div class="addr-fg">
              <label class="addr-label">نام گیرنده <span class="req">*</span></label>
              <InputText v-model="form.recipientName" class="addr-input" placeholder="نام و نام خانوادگی" />
            </div>
            <div class="addr-fg">
              <label class="addr-label">تلفن گیرنده <span class="req">*</span></label>
              <InputText v-model="form.phone" class="addr-input" placeholder="09xxxxxxxxx" dir="ltr" />
            </div>
          </div>

          <div class="addr-grid-2">
            <div class="addr-fg">
              <label class="addr-label">استان <span class="req">*</span></label>
              <InputText v-model="form.province" class="addr-input" placeholder="استان" />
            </div>
            <div class="addr-fg">
              <label class="addr-label">شهر / روستا <span class="req">*</span></label>
              <InputText v-model="form.cityVillage" class="addr-input" placeholder="شهر یا روستا" />
            </div>
          </div>

          <div class="addr-grid-2">
            <div class="addr-fg">
              <label class="addr-label">شهرستان</label>
              <InputText v-model="form.county" class="addr-input" placeholder="شهرستان (اختیاری)" />
            </div>
            <div class="addr-fg">
              <label class="addr-label">منطقه / محله</label>
              <InputText v-model="form.district" class="addr-input" placeholder="منطقه (اختیاری)" />
            </div>
          </div>

          <div class="addr-grid-3">
            <div class="addr-fg">
              <label class="addr-label">خیابان</label>
              <InputText v-model="form.street" class="addr-input" placeholder="خیابان" />
            </div>
            <div class="addr-fg">
              <label class="addr-label">کوچه</label>
              <InputText v-model="form.alley" class="addr-input" placeholder="کوچه" />
            </div>
            <div class="addr-fg">
              <label class="addr-label">پلاک</label>
              <InputText v-model="form.plaque" class="addr-input" placeholder="پلاک" />
            </div>
          </div>

          <div class="addr-grid-3">
            <div class="addr-fg">
              <label class="addr-label">نام ساختمان</label>
              <InputText v-model="form.buildingName" class="addr-input" placeholder="ساختمان" />
            </div>
            <div class="addr-fg">
              <label class="addr-label">طبقه</label>
              <InputText v-model="form.floor" class="addr-input" placeholder="طبقه" />
            </div>
            <div class="addr-fg">
              <label class="addr-label">واحد</label>
              <InputText v-model="form.unit" class="addr-input" placeholder="واحد" />
            </div>
          </div>

          <div class="addr-grid-2">
            <div class="addr-fg">
              <label class="addr-label">کد پستی <span class="req">*</span></label>
              <InputText v-model="form.postalCode" class="addr-input" placeholder="۱۰ رقم" dir="ltr" maxlength="10" />
            </div>
            <div class="addr-fg addr-fg-check">
              <label class="addr-check-label">
                <Checkbox v-model="form.isDefault" :binary="true" inputId="isDefault" />
                <span>آدرس پیش‌فرض</span>
              </label>
            </div>
          </div>

          <div class="addr-form-footer">
            <button class="addr-cancel-btn" @click="formMode = false" :disabled="saving">انصراف</button>
            <button class="addr-save-btn" @click="saveAddress" :disabled="saving">
              <i :class="saving ? 'pi pi-spin pi-spinner' : 'pi pi-check'"></i>
              {{ saving ? 'در حال ذخیره...' : 'ذخیره آدرس' }}
            </button>
          </div>
        </div>
      </template>
    </div>
  </Dialog>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useToast } from 'primevue/usetoast';
import api from '@/services/api';
import InputText from 'primevue/inputtext';
import Checkbox from 'primevue/checkbox';

const props = defineProps({ visible: Boolean });
const emit  = defineEmits(['update:visible']);
const toast = useToast();

const loading   = ref(false);
const saving    = ref(false);
const addresses = ref([]);
const formMode  = ref(false);
const editingId = ref(null);

const emptyForm = () => ({
  title: '', recipientName: '', phone: '',
  province: '', county: '', cityVillage: '', district: '',
  street: '', alley: '', plaque: '', buildingName: '', floor: '', unit: '',
  postalCode: '', isDefault: false
});
const form = ref(emptyForm());

watch(() => props.visible, (v) => {
  if (v) { formMode.value = false; fetchAddresses(); }
});

const fetchAddresses = async () => {
  loading.value = true;
  try {
    const res = await api.get('/address');
    addresses.value = res.data;
  } catch { toast.add({ severity: 'error', summary: 'خطا', detail: 'بارگذاری آدرس‌ها ناموفق بود.', life: 3000 }); }
  finally { loading.value = false; }
};

const openAdd = () => {
  editingId.value = null;
  form.value = emptyForm();
  formMode.value = true;
};

const openEdit = (addr) => {
  editingId.value = addr.id;
  form.value = {
    title:         addr.title         ?? '',
    recipientName: addr.recipient_name ?? '',
    phone:         addr.phone         ?? '',
    province:      addr.province      ?? '',
    county:        addr.county        ?? '',
    cityVillage:   addr.city_village  ?? '',
    district:      addr.district      ?? '',
    street:        addr.street        ?? '',
    alley:         addr.alley         ?? '',
    plaque:        addr.plaque        ?? '',
    buildingName:  addr.building_name ?? '',
    floor:         addr.floor         ?? '',
    unit:          addr.unit          ?? '',
    postalCode:    addr.postal_code   ?? '',
    isDefault:     addr.is_default    ?? false,
  };
  formMode.value = true;
};

const saveAddress = async () => {
  if (!form.value.title.trim() || !form.value.recipientName.trim() ||
      !form.value.phone.trim() || !form.value.province.trim() ||
      !form.value.cityVillage.trim() || !form.value.postalCode.trim()) {
    toast.add({ severity: 'warn', summary: 'فیلدهای اجباری', detail: 'لطفاً همه فیلدهای ستاره‌دار را پر کنید.', life: 3000 });
    return;
  }
  saving.value = true;
  const payload = {
    title:         form.value.title,
    recipientName: form.value.recipientName,
    phone:         form.value.phone,
    province:      form.value.province,
    county:        form.value.county,
    cityVillage:   form.value.cityVillage,
    district:      form.value.district,
    street:        form.value.street,
    alley:         form.value.alley,
    plaque:        form.value.plaque,
    buildingName:  form.value.buildingName,
    floor:         form.value.floor,
    unit:          form.value.unit,
    postalCode:    form.value.postalCode,
    isDefault:     form.value.isDefault,
  };
  try {
    if (editingId.value) {
      await api.put(`/address/${editingId.value}`, payload);
      toast.add({ severity: 'success', summary: 'بروزرسانی', detail: 'آدرس ویرایش شد.', life: 2500 });
    } else {
      await api.post('/address', payload);
      toast.add({ severity: 'success', summary: 'ثبت موفق', detail: 'آدرس جدید اضافه شد.', life: 2500 });
    }
    formMode.value = false;
    await fetchAddresses();
  } catch {
    toast.add({ severity: 'error', summary: 'خطا', detail: 'ذخیره آدرس ناموفق بود.', life: 3000 });
  } finally { saving.value = false; }
};

const deleteAddr = async (id) => {
  if (!confirm('آیا از حذف این آدرس مطمئن هستید؟')) return;
  try {
    await api.delete(`/address/${id}`);
    toast.add({ severity: 'success', summary: 'حذف شد', detail: 'آدرس حذف شد.', life: 2000 });
    await fetchAddresses();
  } catch {
    toast.add({ severity: 'error', summary: 'خطا', detail: 'حذف ناموفق بود.', life: 3000 });
  }
};

const setDefault = async (id) => {
  try {
    await api.patch(`/address/${id}/set-default`);
    await fetchAddresses();
  } catch {
    toast.add({ severity: 'error', summary: 'خطا', detail: 'عملیات ناموفق بود.', life: 3000 });
  }
};
</script>

<style scoped>
:deep(.addr-dialog .p-dialog-header) {
  background: #0f172a !important; padding: 0 !important;
  border-radius: 14px 14px 0 0 !important;
}
:deep(.addr-dialog .p-dialog-content) {
  padding: 0 !important; background: #f8fafc !important;
  overflow-y: auto; max-height: 80dvh;
}
:deep(.addr-dialog) {
  border-radius: 14px !important; overflow: hidden !important;
  font-family: 'Vazirmatn', sans-serif !important;
}

.addr-header {
  display: flex; align-items: center; gap: 12px;
  padding: 0.9rem 1.2rem; direction: rtl; width: 100%;
}
.addr-header-icon {
  width: 38px; height: 38px; border-radius: 10px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1rem;
}
.addr-header-meta { display: flex; flex-direction: column; }
.addr-title { font-size: 0.95rem; font-weight: 700; color: #f8fafc; }
.addr-sub   { font-size: 0.72rem; color: #64748b; margin-top: 1px; }

.addr-body { padding: 1rem; direction: rtl; font-family: 'Vazirmatn', sans-serif; }

.addr-toolbar { margin-bottom: 1rem; display: flex; justify-content: flex-end; }
.addr-add-btn {
  display: flex; align-items: center; gap: 6px;
  padding: 0.55rem 1.1rem; border-radius: 9px; border: none;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff; font-family: 'Vazirmatn', sans-serif;
  font-size: 0.88rem; font-weight: 600; cursor: pointer;
  box-shadow: 0 3px 10px rgba(99,102,241,0.3);
  transition: transform 0.15s;
}
.addr-add-btn:hover { transform: translateY(-1px); }

.addr-loading, .addr-empty {
  text-align: center; padding: 2rem; color: #94a3b8;
  display: flex; flex-direction: column; align-items: center; gap: 10px;
}
.addr-empty .pi { font-size: 2.5rem; color: #cbd5e1; }

.addr-list { display: flex; flex-direction: column; gap: 0.7rem; }

.addr-card {
  background: #fff; border: 1.5px solid #e2e8f0;
  border-radius: 12px; overflow: hidden;
  transition: border-color 0.2s;
}
.addr-card.is-default { border-color: #a5b4fc; }

.addr-card-top {
  display: flex; justify-content: space-between; align-items: center;
  padding: 0.6rem 0.9rem;
  background: #f8fafc; border-bottom: 1px solid #e2e8f0;
}
.addr-card-title {
  display: flex; align-items: center; gap: 7px;
  font-size: 0.88rem; font-weight: 700; color: #1e293b;
}
.addr-default-badge {
  display: inline-flex; align-items: center; gap: 3px;
  font-size: 0.7rem; font-weight: 700;
  background: #ede9fe; color: #6d28d9;
  border: 1px solid #c4b5fd; border-radius: 20px;
  padding: 2px 8px;
}
.addr-card-actions { display: flex; gap: 5px; }
.addr-act {
  width: 30px; height: 30px; border-radius: 7px; border: none;
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  font-size: 0.78rem; transition: all 0.15s;
}
.addr-act.star  { background: #fef3c7; color: #d97706; }
.addr-act.star:hover  { background: #d97706; color: #fff; }
.addr-act.edit  { background: #eff6ff; color: #2563eb; }
.addr-act.edit:hover  { background: #2563eb; color: #fff; }
.addr-act.del   { background: #fef2f2; color: #dc2626; }
.addr-act.del:hover   { background: #dc2626; color: #fff; }

.addr-card-body {
  padding: 0.6rem 0.9rem;
  display: flex; flex-direction: column; gap: 4px;
}
.addr-row {
  display: flex; align-items: flex-start; gap: 6px;
  font-size: 0.82rem; color: #475569;
}
.addr-row .pi { font-size: 0.78rem; color: #94a3b8; margin-top: 2px; flex-shrink: 0; }
.addr-full { flex-wrap: wrap; }

/* ── Form ── */
.addr-form-header {
  display: flex; align-items: center; gap: 10px;
  margin-bottom: 1rem; padding-bottom: 0.75rem;
  border-bottom: 1px solid #e2e8f0;
}
.addr-back-btn {
  display: flex; align-items: center; gap: 5px;
  background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 8px;
  padding: 5px 10px; font-size: 0.82rem; color: #475569; cursor: pointer;
  font-family: 'Vazirmatn', sans-serif;
}
.addr-back-btn:hover { background: #e2e8f0; }
.addr-form-title { font-size: 0.92rem; font-weight: 700; color: #0f172a; }

.addr-form { display: flex; flex-direction: column; gap: 0.75rem; }
.addr-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
.addr-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 0.75rem; }
@media (max-width: 480px) {
  .addr-grid-2 { grid-template-columns: 1fr; }
  .addr-grid-3 { grid-template-columns: 1fr 1fr; }
}

.addr-fg { display: flex; flex-direction: column; gap: 5px; }
.addr-fg-check { justify-content: flex-end; padding-bottom: 2px; }
.addr-label { font-size: 0.78rem; font-weight: 600; color: #64748b; }
.req { color: #ef4444; }
.addr-input { width: 100% !important; font-family: 'Vazirmatn', sans-serif !important; font-size: 0.88rem !important; }
.addr-check-label {
  display: flex; align-items: center; gap: 8px;
  font-size: 0.88rem; font-weight: 600; color: #334155; cursor: pointer;
}

.addr-form-footer {
  display: flex; justify-content: flex-end; gap: 8px;
  padding-top: 0.5rem; border-top: 1px solid #e2e8f0; margin-top: 0.25rem;
}
.addr-cancel-btn {
  padding: 0.5rem 1rem; border-radius: 8px;
  border: 1.5px solid #e2e8f0; background: #f8fafc;
  color: #64748b; font-family: 'Vazirmatn', sans-serif;
  font-size: 0.88rem; cursor: pointer;
}
.addr-save-btn {
  display: flex; align-items: center; gap: 6px;
  padding: 0.55rem 1.3rem; border-radius: 9px; border: none;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff; font-family: 'Vazirmatn', sans-serif;
  font-size: 0.88rem; font-weight: 700; cursor: pointer;
  box-shadow: 0 3px 10px rgba(99,102,241,0.3);
}
.addr-save-btn:disabled { opacity: 0.6; cursor: not-allowed; }
</style>
