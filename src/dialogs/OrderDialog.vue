<template>
  <Dialog 
    :visible="visible" 
    @update:visible="$emit('update:visible', $event)"
    modal 
    class="industrial-dialog"
    :style="{ width: '95vw', maxWidth: '1000px' }"
    :closable="!loading">
    
    <template #header>
      <div class="dialog-header-toolbar center-header">
        <div class="header-main-info">
          <i class="pi pi-file-edit text-primary"></i>
          <span class="header-text vazir-font">
            {{ isExpert ? 'بررسی تخصصی پرونده سفارش' : (isEdit ? (canCustomerEdit ? 'ویرایش پرونده سفارش' : 'مشاهده پرونده سفارش') : 'ثبت سفارش جدید') }}
          </span>
        </div>
        
        <div v-if="isEdit || orderId || isExpert" class="tracking-code-wrapper">
          <span class="tracking-label vazir-font">کد رهگیری:</span>
          <span class="tracking-value-box mono-font">
            {{ orderId?.toString().slice(-12).toUpperCase() }}
          </span>
        </div>
      </div>
    </template>

    <div v-if="cameraMode" class="camera-viewport">
      <video ref="videoPlayer" autoplay playsinline class="video-feed" @loadedmetadata="onVideoReady"></video>
      <div class="camera-overlay">
        <img :src="`/img/${activeOverlay}.png`" class="overlay-guide" />
        <div class="overlay-badge">{{ getActiveLabel() }}</div>
      </div>
      <div class="camera-actions">
        <Button icon="pi pi-times" class="p-button-danger action-btn" @click="stopCamera" />
        <Button icon="pi pi-camera" class="p-button-success capture-btn" @click="capturePhoto" :disabled="!isVideoReady" />
      </div>
      <canvas ref="photoCanvas" style="display: none;"></canvas>
    </div>

    <form v-else @submit.prevent="saveOrder" class="industrial-form">
      
      <fieldset class="form-group" :disabled="isExpert || !canCustomerEdit">
        <legend><i class="pi pi-user"></i> مشخصات اصلی</legend>
        <div class="field-checkbox mb-4">
          <Checkbox v-model="form.isForSelf" :binary="true" inputId="isSelf" />
          <label for="isSelf" class="mr-2 font-bold cursor-pointer">سفارش برای خودم است</label>
        </div>
        
        <div class="data-grid">
          <template v-if="!form.isForSelf">
            <div class="field">
              <label>نام و نام خانوادگی بیمار</label>
              <InputText v-model="form.patientName" class="w-full industrial-input" />
            </div>
            <div class="field">
              <label>تاریخ تولد (شمسی)</label>
              <PersianDatePicker 
                v-model="form.patientBirthDate" 
                format="YYYY-MM-DD" 
                display-format="jYYYY/jMM/jDD"
                inputClass="p-inputtext p-component w-full"
                placeholder="انتخاب تاریخ"
                :disabled="isExpert"
              />
            </div>
          </template>

          <div class="field">
            <label>مشخصات فیزیکی (الزامی)</label>
            <div class="physical-inputs">
              <div class="p-inputgroup">
                <span class="p-inputgroup-addon">قد</span>
                <InputNumber v-model="form.height" :min="30" placeholder="cm" :disabled="isExpert" />
              </div>
              <div class="p-inputgroup">
                <span class="p-inputgroup-addon">وزن</span>
                <InputNumber v-model="form.weight" :min="2" :minFractionDigits="1" placeholder="kg" :disabled="isExpert" />
              </div>
            </div>
          </div>
        </div>
      </fieldset>

      <fieldset class="form-group mt-4">
        <legend><i class="pi pi-images"></i> تصاویر ارزیابی</legend>
        <div class="photo-grid">
          <div v-for="slot in photoSlots" :key="slot.key" class="photo-slot">
            <div class="slot-header">{{ slot.label }}</div>
            
            <div v-if="isExpert" class="slot-body-expert flex flex-col h-full bg-slate-800">
              <div class="relative flex-grow flex items-center justify-center p-2 min-h-[150px] overflow-hidden">
                <img 
                  :src="getFileUrl(form[slot.key]) || '/img/placeholder.png'" 
                  class="w-full h-full object-cover rounded"
                  :class="{ 'opacity-50': isImageRejected(slot.key) }"
                />
                <!-- overlay تایید -->
                <img v-if="isImageApproved(slot.key)" src="/img/verified.png" class="status-overlay-img pointer-events-none" />
                <!-- overlay بازبینی -->
                <img v-else-if="isImageRejected(slot.key)" src="/img/review.png" class="status-overlay-img pointer-events-none" />
              </div>
              
              <div class="p-2 bg-slate-900 border-t border-slate-700 flex justify-between items-center gap-2">
                <!-- دکمه مشاهده تمام صفحه -->
                <button type="button" class="slot-action-btn view-btn-dark" @click="openImageFullscreen(form[slot.key])">
                  <i class="pi pi-eye"></i>
                </button>
                <!-- دکمه‌های تایید / بازبینی -->
                <div class="flex gap-1">
                  <Button 
                    icon="pi pi-check" 
                    :severity="isImageApproved(slot.key) ? 'success' : 'secondary'" 
                    rounded 
                    v-tooltip="'تایید عکس'"
                    @click="updateImageStatus(slot.key, 'Approved')" 
                  />
                  <Button 
                    icon="pi pi-refresh" 
                    :severity="isImageRejected(slot.key) ? 'danger' : 'secondary'" 
                    rounded 
                    v-tooltip="'نیاز به عکس مجدد'"
                    @click="updateImageStatus(slot.key, 'Rejected')" 
                  />
                </div>
              </div>
            </div>

            <div v-else class="slot-body" :class="{ 'cursor-pointer': !isImageApproved(slot.key) }" @click="!isImageApproved(slot.key) && startCamera(slot)">
              <template v-if="form[slot.key]">
                <img :src="getFileUrl(form[slot.key])" class="preview-img w-full h-full object-cover" />
                <img v-if="isImageApproved(slot.key)" src="/img/verified.png" class="status-overlay-img pointer-events-none" />
                <img v-else-if="isImageRejected(slot.key)" src="/img/review.png" class="status-overlay-img pointer-events-none" />
                <div class="slot-actions" @click.stop>
                  <button type="button" class="slot-action-btn view-btn" @click="openImageFullscreen(form[slot.key])">
                    <i class="pi pi-eye"></i>
                  </button>
                  <button v-if="!isImageApproved(slot.key)" type="button" class="slot-action-btn delete-btn" @click="confirmRemoveImage(slot.key)">
                    <i class="pi pi-trash"></i>
                  </button>
                </div>
                <div v-if="isImageApproved(slot.key)" class="approved-lock">
                  <i class="pi pi-lock"></i>
                </div>
              </template>
              <div v-else class="empty-state text-center py-6 text-gray-500">
                <i class="pi pi-camera text-2xl mb-2"></i>
                <span class="block">ثبت عکس</span>
              </div>
            </div>
          </div>
        </div>
      </fieldset>

      <fieldset class="form-group mt-4">
        <legend><i class="pi pi-paperclip"></i> مستندات تکمیلی</legend>
        <div class="media-grid">
          
          <div class="media-card">
            <label>فایل (PDF/Doc)</label>
            <div class="media-action-row mt-2">
              <FileUpload v-if="!isExpert" mode="basic" accept=".pdf,.doc,.docx" @select="onFileSelect($event, 'attachmentFile')" chooseLabel="انتخاب" class="hide-native-label" />
              <div v-if="form.attachmentFile" class="file-quick-actions flex gap-2">
                <Button icon="pi pi-download" class="p-button-rounded p-button-info" @click="openFile(form.attachmentFile)" v-tooltip="'دانلود فایل'" />
                <Button v-if="!isExpert" icon="pi pi-trash" class="p-button-rounded p-button-danger p-button-text" @click="form.attachmentFile = null" />
              </div>
              <span v-else-if="isExpert" class="text-sm text-gray-500">فایلی پیوست نشده</span>
            </div>
          </div>

          <div class="media-card professional-audio-card">
            <label class="media-label">توضیحات صوتی</label>
            <div class="audio-action-row mt-2" v-if="!isExpert">
              <Button 
                type="button"
                :icon="isRecordingAudio ? 'pi pi-stop' : 'pi pi-microphone'" 
                :label="isRecordingAudio ? 'توقف ضبط' : 'ضبط صدا'" 
                :class="[isRecordingAudio ? 'p-button-danger' : 'p-button-secondary', 'w-full p-button-sm']"
                @click="toggleAudio"
              />
            </div>
            <div v-if="form.attachmentAudio" class="audio-player-row mt-2 flex items-center gap-2">
              <audio :src="getFileUrl(form.attachmentAudio)" controls class="mini-player w-full"></audio>
              <Button v-if="!isExpert" icon="pi pi-trash" class="p-button-rounded p-button-danger p-button-text p-button-sm" @click="form.attachmentAudio = null" v-tooltip.top="'حذف فایل صوتی'" />
            </div>
            <span v-else-if="isExpert" class="text-sm text-gray-500 mt-2 block">صدایی پیوست نشده</span>
          </div>

          <div class="media-card">
            <label>ویدیوی راه رفتن</label>
            <div class="media-action-row mt-2">
              <template v-if="!form.attachmentVideo && !isExpert">
                <Button type="button" icon="pi pi-video" class="p-button-info w-full" label="ضبط/انتخاب" @click="videoInput.click()" />
                <input type="file" ref="videoInput" hidden accept="video/*" capture="environment" @change="handleVideoUpload" />
              </template>
              <div v-else-if="form.attachmentVideo" class="file-quick-actions flex gap-2">
                <Button icon="pi pi-play" class="p-button-rounded p-button-info" v-tooltip.top="'نمایش ویدیو'" @click="openFile(form.attachmentVideo)" />
                <Button v-if="!isExpert" icon="pi pi-trash" class="p-button-rounded p-button-danger p-button-text" v-tooltip.top="'حذف ویدیو'" @click="form.attachmentVideo = null" />
              </div>
              <span v-else-if="isExpert" class="text-sm text-gray-500">ویدیویی پیوست نشده</span>
            </div>
          </div>
        </div>
      </fieldset>

      <fieldset v-if="isExpert" class="form-group mt-4 border border-blue-400 bg-slate-800">
        <legend class="bg-blue-600"><i class="pi pi-comment"></i> نظریه کارشناسی</legend>
        <div class="p-2">
          <label class="block text-sm mb-2 text-gray-300">توضیحات و دلایل درخواست عکس مجدد (برای مشاهده مشتری):</label>
          <Textarea 
            v-model="form.expert_notes" 
            rows="4" 
            class="w-full bg-slate-900 text-white border-slate-600 focus:border-blue-500" 
            placeholder="در صورتی که عکسی نیاز به بازبینی دارد، دلیل آن را اینجا ذکر کنید..." 
          />
        </div>
      </fieldset>

      <div class="action-footer mt-6 flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button label="انصراف" icon="pi pi-times" class="p-button-text p-button-secondary" @click="$emit('update:visible', false)" />
        
        <template v-if="isExpert">
          <Button type="button" label="ارجاع به بازبینی" icon="pi pi-exclamation-triangle" severity="warning" :loading="loading" @click="submitExpertReview('RevisionRequired')" />
          <Button type="button" label="تایید نهایی سفارش" icon="pi pi-check-circle" severity="success" :loading="loading" :disabled="hasRejectedImages" @click="submitExpertReview('Confirmed')" />
        </template>
        
        <template v-else>
          <Button v-if="canCustomerEdit" type="submit" label="ثبت نهایی سفارش" icon="pi pi-check-circle" class="submit-btn bg-slate-900" :loading="loading" />
        </template>
      </div>
    </form>
  </Dialog>

  <!-- نمایش‌دهنده تمام‌صفحه عکس -->
  <Teleport to="body">
    <div v-if="fullscreenImage" class="fullscreen-viewer" @click="fullscreenImage = null">
      <button class="fullscreen-close" @click="fullscreenImage = null">
        <i class="pi pi-times"></i>
      </button>
      <img :src="fullscreenImage" class="fullscreen-img" @click.stop />
    </div>
  </Teleport>
</template>

<script setup>
import { ref, reactive, watch, computed } from 'vue';
import api from '@/services/api';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';
import PersianDatePicker from 'vue3-persian-datetime-picker';

// پراپ جدید isExpert اضافه شد
const props = defineProps({
  visible: Boolean,
  isEdit: Boolean,
  orderId: [String, Number],
  formData: Object,
  isExpert: { type: Boolean, default: false },
  orderStatus: { type: String, default: null }
});

const currentUserRole = ref('Customer');
const isExpert = computed(() => {
  return currentUserRole.value === 'Expert' || currentUserRole.value === 'Admin';
});

// مشتری فقط در حالت Pending یا RevisionRequired مجاز به ویرایش است
const canCustomerEdit = computed(() => {
  if (isExpert.value) return false;
  if (!props.isEdit) return true; // سفارش جدید
  return props.orderStatus === 'Pending' || props.orderStatus === 'RevisionRequired';
});

const emit = defineEmits(['update:visible', 'saved']);

const toast = useToast();
const confirm = useConfirm();

const loading = ref(false);
const cameraMode = ref(false);
const videoPlayer = ref(null);
const photoCanvas = ref(null);
const activeSlot = ref(null);
const activeOverlay = ref('');
const isVideoReady = ref(false);
const fullscreenImage = ref(null);

const isRecordingAudio = ref(false);
const audioRecorder = ref(null);
const audioChunks = ref([]);
const videoInput = ref(null);

const photoSlots = [
  { key: 'imgFrontView', label: 'نمای روبرو', overlay: 'front' },
  { key: 'imgBackView', label: 'نمای پشت', overlay: 'back' },
  { key: 'imgRightInnerSide', label: 'جانبی داخلی راست', overlay: 'right-inside' },
  { key: 'imgLeftInnerSide', label: 'جانبی داخلی چپ', overlay: 'left-inside' },
  { key: 'imgRightSole', label: 'کف پای راست', overlay: 'right-sole' },
  { key: 'imgLeftSole', label: 'کف پای چپ', overlay: 'left-sole' }
];

// نگاشت کلید عکس به فیلد وضعیت در دیتابیس
const statusFieldMapping = {
  'imgFrontView': 'status_img_front',
  'imgBackView': 'status_img_back',
  'imgRightInnerSide': 'status_img_r_inner',
  'imgLeftInnerSide': 'status_img_l_inner',
  'imgRightSole': 'status_img_r_sole',
  'imgLeftSole': 'status_img_l_sole'
};

const updateUserRoleFromToken = () => {
  const token = localStorage.getItem('token'); // نام کلیدی که در لاگین ذخیره کردید
  if (!token) return;

  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    const payload = JSON.parse(jsonPayload);
    
    // مطابق با AuthController.cs شما که Role را در توکن می‌گذارد
    // معمولاً کلید آن 'role' یا آدرس استاندارد مایکروسافت است
    const role = payload['role'] || payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
    
    if (role) {
      currentUserRole.value = role;
    }
  } catch (error) {
    console.error("خطا در رمزگشایی توکن:", error);
  }
};

const initialFormState = () => ({
  isForSelf: true,
  patientName: '',
  patientBirthDate: null,
  patientGender: 'Male',
  height: null,
  weight: null,
  diseases: [],
  imgFrontView: '',
  imgBackView: '',
  imgRightInnerSide: '',
  imgLeftInnerSide: '',
  imgRightSole: '',
  imgLeftSole: '',
  description: '',
  attachmentFile: null,
  attachmentAudio: null,
  attachmentVideo: null,
  // فیلدهای کارشناسی
  status_img_front: 'Pending',
  status_img_back: 'Pending',
  status_img_r_inner: 'Pending',
  status_img_l_inner: 'Pending',
  status_img_r_sole: 'Pending',
  status_img_l_sole: 'Pending',
  expert_notes: ''
});

const form = reactive(initialFormState());

const resetForm = () => {
  Object.assign(form, initialFormState());
};

defineExpose({ resetForm });

watch(() => props.formData, (val) => {
  if (val) Object.assign(form, val);
}, { immediate: true });

watch(() => props.visible, (newVal) => {
  if (newVal && !props.isEdit && !props.isExpert) {
    resetForm();
  }
});

// ================= توابع کمکی فایل =================
const getFileUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;

  // اگر baseURL مثلا http://localhost:5222/api باشد
  // آن را به http://localhost:5222 تبدیل می‌کنیم تا با مسیر فیزیکی فایل‌ها جور شود
  const baseUrl = api.defaults.baseURL || '';
  const serverUrl = baseUrl.replace(/\/api$/, ''); 
  
  return `${serverUrl}/${path}`;
};

const openFile = (path) => {
  if (!path) return;
  window.open(getFileUrl(path), '_blank');
};

const openImageFullscreen = (path) => {
  if (!path) return;
  fullscreenImage.value = getFileUrl(path);
};

// ================= منطق کارشناس (وضعیت عکس‌ها) =================
const isImageApproved = (slotKey) => form[statusFieldMapping[slotKey]] === 'Approved';
const isImageRejected = (slotKey) => form[statusFieldMapping[slotKey]] === 'Rejected';

const hasRejectedImages = computed(() => {
  return Object.values(statusFieldMapping).some(field => form[field] === 'Rejected');
});

const getImageSrc = (slotKey) => {
  if (props.isExpert && isImageRejected(slotKey)) {
    return '/img/request-renew.png';
  }
  return getFileUrl(form[slotKey]) || '/img/placeholder.png'; // تصویر پیشفرض در صورت خالی بودن
};

const updateImageStatus = async (slotKey, newStatus) => {
  const dbField = statusFieldMapping[slotKey];
  try {
    await api.post(`/Order/expert/${props.orderId}/images`, {
      imageField: dbField,
      status: newStatus
    });
    form[dbField] = newStatus;
    toast.add({ severity: 'success', summary: 'وضعیت ثبت شد', detail: 'وضعیت تصویر با موفقیت تغییر کرد.', life: 2000 });
  } catch (error) {
    toast.add({ severity: 'error', summary: 'خطا', detail: 'خطا در ثبت وضعیت تصویر.', life: 3000 });
  }
};

const submitExpertReview = async (finalStatus) => {
  if (finalStatus === 'RevisionRequired' && !form.expert_notes) {
    toast.add({ severity: 'warn', summary: 'اخطار', detail: 'برای ارجاع به مشتری، ثبت نظریه کارشناس الزامی است.', life: 4000 });
    return;
  }

  loading.value = true;
  try {
    await api.post(`/Order/expert/${props.orderId}/submit-review`, {
      newStatus: finalStatus,
      expertNotes: form.expert_notes || ''
    });
    toast.add({ severity: 'success', summary: 'موفق', detail: 'وضعیت نهایی با موفقیت ثبت شد.', life: 3000 });
    emit('saved');
    emit('update:visible', false);
  } catch (error) {
    toast.add({ severity: 'error', summary: 'خطا', detail: 'ثبت نهایی با مشکل روبرو شد.', life: 3000 });
  } finally {
    loading.value = false;
  }
};

// ================= سایر منطق‌های آپلود و دوربین =================

const confirmRemoveImage = (key) => {
  confirm.require({
    message: 'آیا از حذف این تصویر اطمینان دارید؟',
    header: 'تایید حذف',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    acceptLabel: 'بله، حذف کن',
    rejectLabel: 'انصراف',
    accept: () => {
      form[key] = null;
      toast.add({ severity: 'info', summary: 'حذف شد', detail: 'تصویر از فرم پاک شد.', life: 3000 });
    }
  });
};

const startCamera = async (slot) => {
  if (props.isExpert) return; // کارشناس دسترسی به دوربین ندارد
  activeSlot.value = slot.key;
  activeOverlay.value = slot.overlay;
  cameraMode.value = true;
  isVideoReady.value = false;
  
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ 
      video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }, 
      audio: false 
    });
    setTimeout(() => {
        if (videoPlayer.value) {
          videoPlayer.value.srcObject = stream;
          videoPlayer.value.play();
        }
    }, 50);
  } catch (err) {
    toast.add({ severity: 'error', summary: 'خطای دوربین', detail: 'دسترسی به دوربین مسدود است.', life: 4000 });
    cameraMode.value = false;
  }
};

const onVideoReady = () => isVideoReady.value = true;

const stopCamera = () => {
  if (videoPlayer.value && videoPlayer.value.srcObject) {
    videoPlayer.value.srcObject.getTracks().forEach(track => track.stop());
  }
  cameraMode.value = false;
};

const capturePhoto = () => {
  if (!isVideoReady.value) return;
  const video = videoPlayer.value;
  const canvas = photoCanvas.value;
  const ctx = canvas.getContext('2d');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  
  canvas.toBlob(async (blob) => {
    if (!blob) return;
    try {
      const fd = new FormData();
      fd.append('file', blob, 'capture.jpg');
      const res = await api.post(`/upload/order-file/${props.orderId}?type=images`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data && res.data.path) {
        form[activeSlot.value] = res.data.path;
        toast.add({ severity: 'success', summary: 'موفق', detail: 'تصویر با موفقیت ثبت شد.', life: 3000 });
      }
    } catch (err) {
      toast.add({ severity: 'error', summary: 'خطای آپلود', detail: 'مشکلی در ذخیره تصویر پیش آمد.', life: 4000 });
    } finally {
      stopCamera();
    }
  }, 'image/jpeg', 0.9);
};

const getActiveLabel = () => photoSlots.find(s => s.key === activeSlot.value)?.label;

const toggleAudio = async () => {
  if (isRecordingAudio.value) {
    audioRecorder.value.stop();
    isRecordingAudio.value = false;
  } else {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioRecorder.value = new MediaRecorder(stream);
      audioChunks.value = [];
      audioRecorder.value.ondataavailable = (e) => { if (e.data.size > 0) audioChunks.value.push(e.data); };
      audioRecorder.value.onstop = async () => {
        const audioBlob = new Blob(audioChunks.value, { type: 'audio/webm' });
        const fd = new FormData();
        fd.append('file', audioBlob, 'voice_note.webm');
        try {
          const res = await api.post(`/upload/order-file/${props.orderId}?type=audio`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
          if (res.data && res.data.path) {
            form.attachmentAudio = res.data.path;
            toast.add({ severity: 'success', summary: 'موفق', detail: 'صدای شما با موفقیت پیوست شد.', life: 3000 });
          }
        } catch (err) {
          toast.add({ severity: 'error', summary: 'خطای آپلود صدا', detail: 'فایل صوتی ذخیره نشد.', life: 4000 });
        } finally {
          stream.getTracks().forEach(track => track.stop());
        }
      };
      audioRecorder.value.start();
      isRecordingAudio.value = true;
    } catch (err) {
      toast.add({ severity: 'error', summary: 'خطای دسترسی', detail: 'اجازه دسترسی به میکروفون داده نشده است.', life: 4000 });
    }
  }
};

const onFileSelect = async (e, type) => {
  const file = e.files[0];
  const fd = new FormData();
  fd.append('file', file);
  try {
    const res = await api.post(`/upload/order-file/${props.orderId}?type=docs`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    form[type] = res.data.path;
    toast.add({ severity: 'success', summary: 'آپلود موفق', detail: 'فایل ضمیمه شد.', life: 3000 });
  } catch (err) {
    toast.add({ severity: 'error', summary: 'خطا', detail: 'آپلود فایل شکست خورد.', life: 4000 });
  }
};

const handleVideoUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const fd = new FormData();
  fd.append('file', file);
  try {
    const res = await api.post(`/upload/order-file/${props.orderId}?type=videos`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    if (res.data && res.data.path) {
      form.attachmentVideo = res.data.path;
      toast.add({ severity: 'success', summary: 'موفق', detail: 'ویدیوی ارزیابی آپلود شد.', life: 3000 });
    }
  } catch (err) {
    toast.add({ severity: 'error', summary: 'خطای آپلود', detail: 'خطا در بارگذاری ویدیو.', life: 5000 });
  } finally {
    e.target.value = '';
  }
};

const saveOrder = async () => {
  if (props.isExpert) return; // کارشناس متد مخصوص به خودش را دارد
  loading.value = true;
  try {
    const payload = { ...form, id: props.orderId };
    if (props.isEdit) {
      await api.put(`/order/re-submit/${props.orderId}`, payload);
      toast.add({ severity: 'success', summary: 'بروزرسانی', detail: 'سفارش ویرایش شد.', life: 3000 });
    } else {
      await api.post('/order/submit', payload);
      toast.add({ severity: 'success', summary: 'ثبت جدید', detail: 'سفارش جدید ثبت شد.', life: 3000 });
    }
    emit('saved');
    emit('update:visible', false);
  } catch (error) {
    toast.add({ severity: 'error', summary: 'خطا', detail: 'مشکلی در سیستم رخ داده است.', life: 4000 });
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.industrial-dialog :deep(.p-dialog-content) { padding: 20px; }
.center-header { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; gap: 8px; padding: 10px 0; }
.vazir-font { font-family: 'Vazirmatn', sans-serif !important; }
.header-text { font-size: 1.1rem; font-weight: 600; color: #1e293b; }
.tracking-code-wrapper { display: flex; align-items: center; gap: 10px; }
.tracking-label { font-size: 0.9rem; color: #64748b; }
.tracking-value-box { background: #f1f5f9; color: #1e293b; font-weight: bold; padding: 4px 8px; border-radius: 4px; letter-spacing: 1px; }
.form-group { border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; background: #ffffff; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
.form-group legend { background: #1e293b; color: #ffffff; padding: 6px 16px; border-radius: 6px; font-size: 0.95rem; font-weight: bold; display: flex; align-items: center; gap: 8px; }
.data-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.industrial-input { width: 100%; border: 1px solid #94a3b8 !important; border-radius: 4px; }
.photo-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; }
@media (max-width: 768px) { .photo-grid { grid-template-columns: repeat(2, 1fr); } .data-grid { grid-template-columns: 1fr; } }
.photo-slot { border: 1px solid #cbd5e1; border-radius: 6px; overflow: hidden; background: #f1f5f9; position: relative; }
.slot-header { background: #e2e8f0; text-align: center; padding: 8px; font-weight: bold; font-size: 0.85rem; color: #334155; border-bottom: 1px solid #cbd5e1; }
.slot-body { height: 180px; display: flex; align-items: center; justify-content: center; position: relative; }
.media-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; width: 100%; }
.media-card { min-width: 0; overflow: hidden; display: flex; flex-direction: column; gap: 8px; padding: 15px; border: 1px solid #cbd5e1; background: #f8fafc; border-radius: 6px; }
.media-card label { font-weight: bold; font-size: 0.85rem; color: #334155; }
.camera-viewport { position: relative; width: 100%; height: 60vh; background: #000; border-radius: 8px; overflow: hidden; }
.video-feed { width: 100%; height: 100%; object-fit: cover; }
.camera-overlay { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
.overlay-guide { max-width: 80%; max-height: 80%; opacity: 0.6; }
.overlay-badge { background: rgba(0,0,0,0.6); color: white; padding: 8px 16px; border-radius: 20px; margin-top: 20px; font-weight: bold; }
.camera-actions { position: absolute; bottom: 20px; left: 0; right: 0; display: flex; justify-content: center; gap: 20px; }
.action-btn { width: 50px; height: 50px; border-radius: 50% !important; }
.capture-btn { width: 70px; height: 70px; border-radius: 50% !important; }
:deep(.hide-native-label .p-fileupload-basic-contents span:last-child) { display: none !important; }

/* ───── overlay وضعیت تصویر ───── */
.status-overlay-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  z-index: 10;
  padding: 12px;
  filter: drop-shadow(0 2px 8px rgba(0,0,0,0.4));
}

/* ───── دکمه‌های عملیات روی عکس ───── */
.slot-actions {
  position: absolute;
  bottom: 8px;
  left: 8px;
  display: flex;
  gap: 6px;
  z-index: 20;
}

.slot-action-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  transition: transform 0.15s, opacity 0.15s;
  backdrop-filter: blur(4px);
}

.slot-action-btn:hover { transform: scale(1.1); }

.view-btn {
  background: rgba(59, 130, 246, 0.85);
  color: #fff;
}

.delete-btn {
  background: rgba(239, 68, 68, 0.85);
  color: #fff;
}

.view-btn-dark {
  background: rgba(59, 130, 246, 0.9);
  color: #fff;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  transition: transform 0.15s;
}
.view-btn-dark:hover { transform: scale(1.1); }

/* ───── نشان قفل تصویر تایید شده ───── */
.approved-lock {
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(34, 197, 94, 0.9);
  color: white;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  z-index: 20;
}

/* ───── نمایش‌دهنده تمام‌صفحه ───── */
.fullscreen-viewer {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.92);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: zoom-out;
  animation: fadeInViewer 0.2s ease;
}

@keyframes fadeInViewer {
  from { opacity: 0; }
  to   { opacity: 1; }
}

.fullscreen-img {
  max-width: 92vw;
  max-height: 92vh;
  object-fit: contain;
  border-radius: 8px;
  cursor: default;
  box-shadow: 0 8px 40px rgba(0,0,0,0.6);
}

.fullscreen-close {
  position: absolute;
  top: 20px;
  left: 20px;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: rgba(255,255,255,0.15);
  border: 1px solid rgba(255,255,255,0.3);
  color: white;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
  z-index: 10;
}
.fullscreen-close:hover { background: rgba(239,68,68,0.7); }
</style>