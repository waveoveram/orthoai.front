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
        
        <div v-if="draftOrderId && !isEdit" class="draft-badge">
          <i class="pi pi-save"></i>
          <span>پیش‌نویس — تصاویر همین‌جا ذخیره می‌شوند</span>
        </div>
        <div v-else-if="isEdit || orderId || isExpert" class="tracking-code-wrapper">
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

        <!-- کارت اطلاعات کارگاه سازنده -->
        <div v-if="showWorkshopInfo" class="workshop-info-card">
          <div class="workshop-info-icon">
            <i class="pi pi-wrench"></i>
          </div>
          <div class="workshop-info-body">
            <span class="workshop-info-label">کارگاه سازنده:</span>
            <span class="workshop-info-name">
              {{ workshopInfo.first_name ?? workshopInfo.firstName }}
              {{ workshopInfo.last_name ?? workshopInfo.lastName }}
            </span>
          </div>
          <div class="workshop-info-divider"></div>
          <div class="workshop-info-body">
            <span class="workshop-info-label">تلفن:</span>
            <a
              :href="`tel:${workshopInfo.phone_number ?? workshopInfo.phoneNumber}`"
              class="workshop-info-phone"
            >
              {{ workshopInfo.phone_number ?? workshopInfo.phoneNumber }}
            </a>
          </div>
          <div class="workshop-info-status">
            <Tag
              :value="currentOrderStatus === 'InProduction' ? 'در حال ساخت' : currentOrderStatus === 'UnderReview' ? 'در بازبینی' : currentOrderStatus === 'RebuildRequired' ? 'ساخت مجدد' : 'تحویل شده'"
              :severity="currentOrderStatus === 'InProduction' ? 'warn' : currentOrderStatus === 'UnderReview' ? 'info' : currentOrderStatus === 'RebuildRequired' ? 'danger' : 'success'"
            />
          </div>
        </div>

        <!-- بنر فقط‌نمایش برای سفارش‌های قفل‌شده -->
        <div v-if="isExpert && isOrderLocked" class="order-locked-banner">
          <i class="pi pi-lock"></i>
          <span>
            این سفارش در وضعیت
            <strong>{{
              currentOrderStatus === 'Confirmed'     ? 'تایید شده' :
              currentOrderStatus === 'SentToWorkshop' ? 'ارسال به کارگاه' :
              currentOrderStatus === 'InProduction'   ? 'در حال ساخت' :
              currentOrderStatus === 'UnderReview'    ? 'در بازبینی کارشناس' :
              currentOrderStatus === 'Delivered'      ? 'تحویل داده شده' : currentOrderStatus
            }}</strong>
            است — امکان تغییر وضعیت تصاویر وجود ندارد.
          </span>
        </div>

        <div class="photo-grid" :class="{ 'locked-grid': isExpert && isOrderLocked }">
          <div v-for="slot in photoSlots" :key="slot.key" class="photo-slot">
            <div class="slot-header">{{ slot.label }}</div>
            
            <div v-if="isExpert" class="slot-body-expert">
              <div class="expert-img-wrapper">
                <img
                  :src="getFileUrl(form[slot.key]) || '/img/placeholder.png'"
                  class="expert-main-img"
                  :class="{ 'opacity-50': isImageRejected(slot.key) }"
                />
                <img v-if="isImageApproved(slot.key)" src="/img/verified.png" class="status-overlay-img pointer-events-none" />
                <img v-else-if="isImageRejected(slot.key)" src="/img/review.png" class="status-overlay-img pointer-events-none" />
              </div>

              <!-- action bar: در حالت قفل فقط دکمه نمایش — در غیر این صورت تایید/رد هم هست -->
              <div class="expert-action-bar">
                <button type="button" class="slot-action-btn view-btn-dark" @click="openImageFullscreen(form[slot.key])">
                  <i class="pi pi-eye"></i>
                </button>
                <div v-if="!isOrderLocked" style="display:flex; gap:4px;">
                  <Button
                    :icon="imageStatusLoading[slot.key] ? 'pi pi-spin pi-spinner' : 'pi pi-check'"
                    :severity="isImageApproved(slot.key) ? 'success' : 'secondary'"
                    :disabled="!!imageStatusLoading[slot.key]"
                    rounded
                    v-tooltip="'تایید عکس'"
                    @click="updateImageStatus(slot.key, 'Approved')"
                  />
                  <Button
                    :icon="imageStatusLoading[slot.key] ? 'pi pi-spin pi-spinner' : 'pi pi-refresh'"
                    :severity="isImageRejected(slot.key) ? 'danger' : 'secondary'"
                    :disabled="!!imageStatusLoading[slot.key]"
                    rounded
                    v-tooltip="'نیاز به عکس مجدد'"
                    @click="updateImageStatus(slot.key, 'Rejected')"
                  />
                </div>
              </div>
            </div>

            <div v-else class="slot-body" :class="{ 'cursor-pointer': !isImageApproved(slot.key) }" @click="!isImageApproved(slot.key) && startCamera(slot)">
              <template v-if="form[slot.key]">
                <img :src="getFileUrl(form[slot.key])" class="preview-img" />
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

          <!-- ── حالت ۱: در انتظار بررسی (Pending / RevisionRequired) ── -->
          <template v-if="!currentOrderStatus || currentOrderStatus === 'Pending' || currentOrderStatus === 'RevisionRequired'">
            <span class="approved-progress">
              <i class="pi pi-images"></i>
              {{ approvedCount }} / 6 تصویر تایید شده
            </span>
            <Button
              type="button"
              label="ارجاع به بازبینی"
              icon="pi pi-exclamation-triangle"
              severity="warning"
              :loading="loading"
              @click="submitExpertReview('RevisionRequired')"
            />
            <Button
              type="button"
              :label="allImagesApproved ? 'تایید نهایی سفارش' : `تایید نهایی (${approvedCount}/6)`"
              icon="pi pi-check-circle"
              severity="success"
              :loading="loading"
              :disabled="!allImagesApproved"
              v-tooltip.top="!allImagesApproved ? 'همه ۶ تصویر باید تایید شوند' : ''"
              @click="submitExpertReview('Confirmed')"
            />
          </template>

          <!-- ── حالت ۲: تایید شده — آماده ثبت مشخصات فنی ── -->
          <template v-else-if="currentOrderStatus === 'Confirmed'">
            <span class="confirmed-badge">
              <i class="pi pi-check-circle"></i>
              سفارش تایید شده
            </span>
            <Button
              type="button"
              label="ثبت مشخصات فنی ساخت"
              icon="pi pi-wrench"
              severity="help"
              @click="openTechnicalDialog"
            />
          </template>

          <!-- ── حالت ۳: ارسال به کارگاه / در حال ساخت — فقط مشاهده ── -->
          <template v-else-if="currentOrderStatus === 'SentToWorkshop' || currentOrderStatus === 'InProduction'">
            <span class="sent-workshop-badge">
              <i class="pi pi-send"></i>
              {{ currentOrderStatus === 'InProduction' ? 'در حال ساخت در کارگاه' : 'ارسال شده به کارگاه' }}
            </span>
            <Button
              type="button"
              label="مشاهده مشخصات فنی"
              icon="pi pi-eye"
              severity="secondary"
              @click="openTechnicalDialog"
            />
          </template>

          <!-- ── حالت ۴: در بازبینی — تایید تحویل یا ارسال ساخت مجدد ── -->
          <template v-else-if="currentOrderStatus === 'UnderReview'">
            <span class="under-review-badge">
              <i class="pi pi-clock"></i>
              در انتظار بازبینی کارشناس
            </span>
            <Button
              type="button"
              label="ارسال جهت ساخت مجدد"
              icon="pi pi-refresh"
              severity="warning"
              :loading="loading"
              @click="openRebuildDialog"
            />
            <Button
              type="button"
              label="تایید تحویل نهایی"
              icon="pi pi-check-double"
              severity="success"
              :loading="loading"
              @click="askApproveDelivery"
            />
          </template>

          <!-- ── حالت ۵: ساخت مجدد ارسال شده به کارگاه ── -->
          <template v-else-if="currentOrderStatus === 'RebuildRequired'">
            <span class="rebuild-badge">
              <i class="pi pi-refresh"></i>
              در صف ساخت مجدد
            </span>
          </template>

          <!-- ── حالت ۶: در حال ارسال به مشتری ── -->
          <template v-else-if="currentOrderStatus === 'Delivered'">
            <span class="delivered-badge">
              <i class="pi pi-truck"></i>
              در حال ارسال به مشتری
            </span>
          </template>

          <!-- ── حالت ۷: ارسال شده ── -->
          <template v-else-if="currentOrderStatus === 'Shipped'">
            <span class="shipped-badge">
              <i class="pi pi-check-circle"></i>
              سفارش ارسال شده است
            </span>
          </template>

        </template>
        
        <template v-else>
          <Button v-if="canCustomerEdit" type="submit" label="ثبت نهایی سفارش" icon="pi pi-check-circle" class="submit-btn bg-slate-900" :loading="loading" />
        </template>
      </div>
    </form>
  
  
  
  <div v-if="isEdit || orderId" class="chat-toggle-wrapper mr-2">
  <Button 
    icon="pi pi-comments" 
    rounded 
    v-tooltip.top="'گفتگوی مستقیم'"
    @click="showChat = !showChat" 
    :class="{'p-button-info': !showChat, 'p-button-danger': showChat}"
  />
</div>

<Teleport to="body">
  <transition name="chat-fade">
    <div v-if="showChat && visible" class="floating-chat-container">
      <div class="chat-card-wrapper shadow-8">
        <div class="chat-mini-header flex justify-content-between p-2 bg-gray-800 border-bottom-1 border-gray-700">
          <div v-if="isExpert" class="chat-segment-wrapper">
          <SelectButton
            v-model="chatSegment"
            :options="segmentOptions"
            optionLabel="label"
            optionValue="value"
            optionDisabled="disabled"
            class="chat-segment-selector"
          />
          <span v-if="!workshopChatAvailable" class="workshop-chat-hint">
            <i class="pi pi-info-circle"></i>
            پس از شروع ساخت فعال می‌شود
          </span>
        </div>
          <span v-else class="text-xs vazir-font p-2 text-blue-300">گفتگوی مستقیم با کارشناس</span>
          <Button icon="pi pi-times" class="p-button-text p-button-rounded p-button-sm text-white" @click="showChat = false" />
        </div>
        
        <ChatComponent 
          :orderId="orderId" 
          :currentUserId="currentUserId" 
          :currentSegment="chatSegment"
        />
      </div>
    </div>
  </transition>
</Teleport>
  
  
  </Dialog>

  <!-- دیالوگ تایید عملیات -->
  <ConfirmDialog />

  <!-- دیالوگ ارسال جهت ساخت مجدد -->
  <Dialog
    v-model:visible="rebuildDialogVisible"
    header="ارسال جهت ساخت مجدد"
    :modal="true"
    :closable="!loading"
    :style="{ width: '480px', maxWidth: '95vw' }"
    class="rebuild-dialog"
  >
    <div class="rebuild-dialog-body">
      <div class="rebuild-warning">
        <i class="pi pi-exclamation-triangle"></i>
        <span>سفارش به همان کارگاه سازنده برگشت داده می‌شود. کارگاه این توضیحات را می‌بیند.</span>
      </div>
      <div class="rebuild-field">
        <label>توضیحات برای کارگاه <span class="required">*</span></label>
        <Textarea
          v-model="rebuildNotes"
          rows="5"
          class="w-full rebuild-textarea"
          placeholder="مشکل را شرح دهید تا کارگاه برای ساخت مجدد راهنمایی شود..."
          :disabled="loading"
        />
      </div>
    </div>
    <template #footer>
      <div class="rebuild-footer">
        <Button label="انصراف" icon="pi pi-times" severity="secondary" text :disabled="loading" @click="rebuildDialogVisible = false" />
        <Button
          label="تایید و ارسال به کارگاه"
          icon="pi pi-refresh"
          severity="warning"
          :loading="loading"
          :disabled="!rebuildNotes.trim()"
          @click="doRequestRebuild"
        />
      </div>
    </template>
  </Dialog>

  <!-- دیالوگ جزئیات فنی کارگاه -->
  <TechnicalDetailsDialog
    v-model:visible="isTechDialogVisible"
    :order-id="activeOrderId"
    :order-status="currentOrderStatus"
    @sent-to-workshop="onSentToWorkshop"
  />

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
import { ref,onMounted, reactive, watch, computed, nextTick } from 'vue';
import api from '@/services/api';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';
import PersianDatePicker from 'vue3-persian-datetime-picker';
import ChatComponent from '@/components/Chat.vue';
import TechnicalDetailsDialog from '@/dialogs/TechnicalDetailsDialog.vue';

// پراپ جدید isExpert اضافه شد
const props = defineProps({
  visible: Boolean,
  isEdit: Boolean,
  orderId: [String, Number],
  formData: Object,
  isExpert: { type: Boolean, default: false },
  orderStatus: { type: String, default: null }
});

const currentOrderStatus = ref(null);
const workshopInfo = ref(null); // نام و تلفن کارگاه
const canCustomerEdit = computed(() => {
  // پیش‌نویس / سفارش جدید → همیشه قابل ویرایش
  if (draftOrderId.value) return true;
  if (!props.isEdit && !props.orderId) return true;

  const status = currentOrderStatus.value || props.orderStatus;
  if (!status) return false;

  const normalizedStatus = status.toLowerCase();
  return normalizedStatus === 'pending' || normalizedStatus === 'revisionrequired';
});

const showChat = ref(false);
const chatSegment = ref('Customer_Expert');
const isTechDialogVisible = ref(false);
const openTechnicalDialog = () => { isTechDialogVisible.value = true; };

// وقتی سفارش به کارگاه ارسال شد → وضعیت محلی را آپدیت کن + داشبورد را رفرش کن
const onSentToWorkshop = () => {
  currentOrderStatus.value = 'SentToWorkshop';
  emit('saved'); // داشبورد را وادار می‌کند لیست را رفرش کند
};

// ── ارسال جهت ساخت مجدد ────────────────────────────────────────────────────
const rebuildDialogVisible = ref(false);
const rebuildNotes = ref('');

const openRebuildDialog = () => {
  rebuildNotes.value = '';
  rebuildDialogVisible.value = true;
};

const doRequestRebuild = async () => {
  if (!rebuildNotes.value.trim()) return;
  loading.value = true;
  try {
    await api.post(`/order/${props.orderId}/request-rebuild`, {
      rebuildNotes: rebuildNotes.value.trim(),
    });
    rebuildDialogVisible.value = false;
    currentOrderStatus.value = 'RebuildRequired';
    toast.add({ severity: 'warn', summary: 'ارسال شد', detail: 'سفارش برای ساخت مجدد به کارگاه ارسال شد.', life: 4000 });
    emit('saved');
  } catch (err) {
    toast.add({ severity: 'error', summary: 'خطا', detail: err.response?.data || 'عملیات با شکست مواجه شد.', life: 4000 });
  } finally {
    loading.value = false;
  }
};

// ── تایید تحویل نهایی ──────────────────────────────────────────────────────
const askApproveDelivery = () => {
  confirm.require({
    message: 'آیا از تایید سفارش و ارسال به مشتری اطمینان دارید؟ پس از تایید، وضعیت سفارش به «در حال ارسال» تغییر می‌کند.',
    header: 'تایید و ارسال به مشتری',
    icon: 'pi pi-truck',
    acceptLabel: 'بله، تایید و ارسال',
    rejectLabel: 'انصراف',
    acceptClass: 'p-button-success',
    accept: doApproveDelivery,
  });
};

const doApproveDelivery = async () => {
  loading.value = true;
  try {
    await api.post(`/order/${props.orderId}/approve-delivery`);
    currentOrderStatus.value = 'Delivered';
    toast.add({ severity: 'success', summary: 'تایید شد', detail: 'سفارش تایید شد و در حال ارسال به مشتری است.', life: 3000 });
    emit('saved');
  } catch (err) {
    toast.add({ severity: 'error', summary: 'خطا', detail: err.response?.data || 'عملیات با شکست مواجه شد.', life: 4000 });
  } finally {
    loading.value = false;
  }
};
const currentUserId = ref(null);

// گزینه‌ها برای کارشناس — تب کارگاه فقط وقتی ساخت شروع شده فعال است
const segmentOptions = computed(() => [
  { label: 'مشتری', value: 'Customer_Expert', disabled: false },
  {
    label: workshopChatAvailable.value ? 'کارگاه' : 'کارگاه 🔒',
    value: 'Expert_Workshop',
    disabled: !workshopChatAvailable.value,
  },
]);

// استخراج ID کاربر از توکن
const setUserIdFromToken = () => {
  const token = localStorage.getItem('token');
  if (token) {
    const payload = JSON.parse(atob(token.split('.')[1]));
    currentUserId.value = payload.nameid || payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
    
    // تعیین سگمنت پیش‌فرض
    if (currentUserRole.value === 'Workshop') chatSegment.value = 'Expert_Workshop';
    else chatSegment.value = 'Customer_Expert';
  }
};


const currentUserRole = ref('Customer');
const isExpert = computed(() => {
  return currentUserRole.value === 'Expert' || currentUserRole.value === 'Admin';
});

// چت کارگاه فقط زمانی در دسترس است که کارگاه ساخت را شروع کرده باشد
const workshopChatAvailable = computed(() =>
  ['InProduction', 'UnderReview', 'RebuildRequired', 'Delivered'].includes(currentOrderStatus.value)
);

// نمایش اطلاعات کارگاه برای کارشناس
const showWorkshopInfo = computed(() =>
  isExpert.value && workshopInfo.value && workshopChatAvailable.value
);

// مشتری فقط در حالت Pending یا RevisionRequired مجاز به ویرایش است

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

// ── Draft Order ──────────────────────────────────────────
// آی‌دی پیش‌نویس سفارش جدید (بلافاصله پس از باز کردن دیالوگ ساخته می‌شود)
const draftOrderId = ref(null);
const draftCreating = ref(false);

// شناسه فعال: پیش‌نویس جدید یا سفارش موجود
const activeOrderId = computed(() => draftOrderId.value || props.orderId);

const createDraft = async () => {
  draftCreating.value = true;
  try {
    const res = await api.post('/order/create-draft');
    draftOrderId.value = res.data?.orderId || res.data?.id;
  } catch (err) {
    console.error('خطا در ساخت پیش‌نویس:', err);
    toast.add({ severity: 'error', summary: 'خطا', detail: 'خطا در شروع ثبت سفارش. دوباره تلاش کنید.', life: 4000 });
  } finally {
    draftCreating.value = false;
  }
};

const deleteDraft = async () => {
  if (!draftOrderId.value) return;
  const idToDelete = draftOrderId.value;
  draftOrderId.value = null;
  try { await api.delete(`/order/draft/${idToDelete}`); } catch {}
};
// ─────────────────────────────────────────────────────────

const resetForm = () => {
  Object.assign(form, initialFormState());
};

defineExpose({ resetForm });

watch(() => props.formData, (val) => {
  if (val) Object.assign(form, val);
}, { immediate: true });

// ================= توابع کمکی فایل =================
const getFileUrl = (dbPath) => {
  if (!dbPath) return '';
  
  // ۱. تبدیل تمام بَک‌اسلش‌ها (\) به اسلش استاندارد (/)
  let cleanPath = dbPath.replace(/\\/g, '/');
  
  // ۲. حذف پروتکل‌ها و آدرس دامنه‌های اشتباه هاردکد شده (مانند https://uploads یا دامنه‌های دیگر)
  cleanPath = cleanPath.replace(/^(https?:\/\/[^\/]+)/, '');
  
  // ۳. پاک‌سازی اسلش‌های تکراری و متوالی در ابتدای مسیر
  cleanPath = cleanPath.replace(/^\/+/, '');
  
  // ۴. قرار دادن یک اسلش واحد در ابتدای مسیر برای ارجاع به ریشه هاست جاری فرانت (پورت 5173)
  return '/' + cleanPath;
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

// تایید نهایی فقط وقتی همه ۶ عکس Approved باشند ممکن است
const allImagesApproved = computed(() =>
  Object.values(statusFieldMapping).every(field => form[field] === 'Approved')
);

// سفارش قفل‌شده: تایید‌شده یا بالاتر → فقط نمایش
const isOrderLocked = computed(() =>
  ['Confirmed', 'SentToWorkshop', 'InProduction', 'UnderReview', 'RebuildRequired', 'Delivered', 'Shipped']
    .includes(currentOrderStatus.value)
);

// تعداد عکس‌های تایید شده (برای نمایش progress به کارشناس)
const approvedCount = computed(() =>
  Object.values(statusFieldMapping).filter(field => form[field] === 'Approved').length
);

const getImageSrc = (slotKey) => {
  if (props.isExpert && isImageRejected(slotKey)) {
    return '/img/request-renew.png';
  }
  return getFileUrl(form[slotKey]) || '/img/placeholder.png'; // تصویر پیشفرض در صورت خالی بودن
};

// نگه‌داشتن وضعیت loading هر اسلات به صورت جداگانه
const imageStatusLoading = reactive({});

const updateImageStatus = async (slotKey, newStatus) => {
  const dbField = statusFieldMapping[slotKey];
  const prevStatus = form[dbField]; // ذخیره وضعیت قبلی برای برگشت در صورت خطا

  // ── Optimistic Update: overlay را فوری نمایش بده ──
  form[dbField] = newStatus;
  imageStatusLoading[slotKey] = true;

  try {
    await api.post(`/Order/expert/${props.orderId}/images`, {
      imageField: dbField,
      status: newStatus
    });
    toast.add({ severity: 'success', summary: 'ذخیره شد', detail: 'وضعیت تصویر ثبت شد.', life: 2000 });
  } catch (error) {
    // در صورت خطا، وضعیت را برگردان
    form[dbField] = prevStatus;
    toast.add({ severity: 'error', summary: 'خطا در ذخیره', detail: 'وضعیت تصویر ذخیره نشد. دوباره امتحان کنید.', life: 3000 });
  } finally {
    imageStatusLoading[slotKey] = false;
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

    if (finalStatus === 'Confirmed') {
      // دیالوگ را نبند — فقط وضعیت را عوض کن تا دکمه «سفارش کارگاه» ظاهر شود
      currentOrderStatus.value = 'Confirmed';
      toast.add({ severity: 'success', summary: 'تایید شد', detail: 'سفارش تایید نهایی شد. اکنون می‌توانید مشخصات فنی را ثبت کنید.', life: 4000 });
      emit('saved');
    } else {
      // ارجاع به بازبینی → دیالوگ را ببند
      toast.add({ severity: 'info', summary: 'ارجاع داده شد', detail: 'سفارش برای بازبینی به مشتری ارجاع شد.', life: 3000 });
      emit('saved');
      emit('update:visible', false);
    }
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
      if (form[key]?.startsWith?.('blob:')) URL.revokeObjectURL(form[key]);
      delete pendingBlobs[key];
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
      const res = await api.post(`/upload/order-file/${activeOrderId.value}?type=images`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data && res.data.path) {
        form[activeSlot.value] = res.data.path;
        toast.add({ severity: 'success', summary: 'موفق', detail: 'تصویر ثبت شد.', life: 2500 });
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
          const res = await api.post(`/upload/order-file/${activeOrderId.value}?type=audio`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
          if (res.data && res.data.path) {
            form.attachmentAudio = res.data.path;
            toast.add({ severity: 'success', summary: 'موفق', detail: 'صدا پیوست شد.', life: 2500 });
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
    const res = await api.post(`/upload/order-file/${activeOrderId.value}?type=docs`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    form[type] = res.data.path;
    toast.add({ severity: 'success', summary: 'آپلود موفق', detail: 'فایل ضمیمه شد.', life: 2500 });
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
    const res = await api.post(`/upload/order-file/${activeOrderId.value}?type=videos`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    if (res.data && res.data.path) {
      form.attachmentVideo = res.data.path;
      toast.add({ severity: 'success', summary: 'موفق', detail: 'ویدیو آپلود شد.', life: 2500 });
    }
  } catch (err) {
    toast.add({ severity: 'error', summary: 'خطای آپلود', detail: 'خطا در بارگذاری ویدیو.', life: 5000 });
  } finally {
    e.target.value = '';
  }
};

// اعتبارسنجی پیش از ثبت نهایی
const validateBeforeFinalize = () => {
  const missing = [];
  if (!form.height || form.height <= 0) missing.push('قد');
  if (!form.weight || form.weight <= 0) missing.push('وزن');

  const imageLabels = {
    imgFrontView: 'نمای روبرو', imgBackView: 'نمای پشت',
    imgRightInnerSide: 'جانبی داخلی راست', imgLeftInnerSide: 'جانبی داخلی چپ',
    imgRightSole: 'کف پای راست', imgLeftSole: 'کف پای چپ'
  };
  Object.entries(imageLabels).forEach(([key, label]) => {
    if (!form[key]) missing.push(label);
  });

  return missing;
};

const saveOrder = async () => {
  if (props.isExpert) return;

  if (props.isEdit) {
    // ── ویرایش سفارش موجود ──
    loading.value = true;
    try {
      await api.put(`/order/re-submit/${props.orderId}`, { ...form, id: props.orderId });
      toast.add({ severity: 'success', summary: 'بروزرسانی', detail: 'سفارش ویرایش شد.', life: 3000 });
      emit('saved');
      emit('update:visible', false);
    } catch {
      toast.add({ severity: 'error', summary: 'خطا', detail: 'مشکلی در سیستم رخ داده است.', life: 4000 });
    } finally {
      loading.value = false;
    }
    return;
  }

  // ── ثبت نهایی سفارش جدید ──

  // اعتبارسنجی
  const missing = validateBeforeFinalize();
  if (missing.length > 0) {
    toast.add({
      severity: 'warn',
      summary: 'اطلاعات ناقص',
      detail: `موارد زیر را تکمیل کنید: ${missing.join('، ')}`,
      life: 5000
    });
    return;
  }

  loading.value = true;
  try {
    // مرحله ۱: ذخیره اطلاعات فرم در پیش‌نویس
    await api.put(`/order/update-draft/${draftOrderId.value}`, { ...form, id: draftOrderId.value });

    // مرحله ۲: ثبت نهایی (تغییر وضعیت Draft → Pending)
    await api.post(`/order/finalize/${draftOrderId.value}`);

    draftOrderId.value = null; // پیش‌نویس با موفقیت نهایی شد، نیازی به حذف نیست
    toast.add({ severity: 'success', summary: 'ثبت شد', detail: 'سفارش با موفقیت ثبت شد.', life: 3000 });
    emit('saved');
    emit('update:visible', false);
  } catch (error) {
    const msg = error.response?.data?.message || 'مشکلی در سیستم رخ داده است.';
    toast.add({ severity: 'error', summary: 'خطا', detail: msg, life: 4000 });
  } finally {
    loading.value = false;
  }
};


// اگر وضعیت به حالتی رسید که کارگاه در چت نیست، segment را به مشتری برگردان
watch(workshopChatAvailable, (available) => {
  if (!available && chatSegment.value === 'Expert_Workshop') {
    chatSegment.value = 'Customer_Expert';
  }
});

onMounted(() => {
  updateUserRoleFromToken();
  setUserIdFromToken();
});


const loadOrder = async () => {
  if (!props.orderId) return;
  
  loading.value = true;
  try {
    // فراخوانی اندپوینت اصلاح‌شده سفارش
    const response = await api.get(`/Order/${props.orderId}`);
    
    // چون بک‌آند شیء ترکیبی { Order: ..., History: ..., WorkshopInfo: ... } برمی‌گرداند:
    const orderData = response.data.order || response.data.Order;
    workshopInfo.value = response.data.workshopInfo || response.data.WorkshopInfo || null;
    
    if (!orderData) {
      throw new Error("اطلاعات سفارش در پاسخ سرور یافت نشد.");
    }

    // ۱. پر کردن اطلاعات متنی و فیلدهای بیمار (سازگار با هر دو فرمت نام‌گذاری)
    form.isForSelf = orderData.isForSelf ?? orderData.is_for_self ?? true;
    form.patientName = orderData.patientName ?? orderData.patient_name ?? '';
    form.patientBirthDate = orderData.patientBirthDate ?? orderData.patient_birth_date ?? null;
    form.height = orderData.height ?? null;
    form.weight = orderData.weight ?? null;
    form.diseases = orderData.diseases ?? orderData.Diseases ?? '';
    form.description = orderData.description ?? orderData.Description ?? '';
    
    // ۲. بارگذاری تصاویر ارزیابی از طریق اندپوینت اختصاصی آپلود شما (getFileUrl)
    form.imgFrontView = getFileUrl(orderData.imgFrontView ?? orderData.img_front_view);
    form.imgBackView = getFileUrl(orderData.imgBackView ?? orderData.img_back_view);
    form.imgRightInnerSide = getFileUrl(orderData.imgRightInnerSide ?? orderData.img_right_inner_side);
    form.imgLeftInnerSide = getFileUrl(orderData.imgLeftInnerSide ?? orderData.img_left_inner_side);
    form.imgRightSole = getFileUrl(orderData.imgRightSole ?? orderData.img_right_sole);
    form.imgLeftSole = getFileUrl(orderData.imgLeftSole ?? orderData.img_left_sole);

    // ۳. بارگذاری مستندات و فایل‌های ضمیمه ارزیابی
    form.attachmentFile = getFileUrl(orderData.attachmentFile ?? orderData.attachment_file);
    form.attachmentAudio = getFileUrl(orderData.attachmentAudio ?? orderData.attachment_audio);
    form.attachmentVideo = getFileUrl(orderData.attachmentVideo ?? orderData.attachment_video);

    // ۴. وضعیت‌های بررسی تصاویر (هر دو فرمت snake_case و camelCase پشتیبانی می‌شود)
    form.status_img_front  = orderData.status_img_front  ?? orderData.statusImgFront  ?? 'Pending';
    form.status_img_back   = orderData.status_img_back   ?? orderData.statusImgBack   ?? 'Pending';
    form.status_img_r_inner = orderData.status_img_r_inner ?? orderData.statusImgRInner ?? 'Pending';
    form.status_img_l_inner = orderData.status_img_l_inner ?? orderData.statusImgLInner ?? 'Pending';
    form.status_img_r_sole = orderData.status_img_r_sole ?? orderData.statusImgRSole  ?? 'Pending';
    form.status_img_l_sole = orderData.status_img_l_sole ?? orderData.statusImgLSole  ?? 'Pending';
    form.expert_notes = orderData.expertNotes ?? orderData.expert_notes ?? '';


    currentOrderStatus.value =
      orderData.currentStatus   ??
      orderData.CurrentStatus   ??
      orderData.status          ??
      orderData.Status          ??
      null;

    console.log('[OrderDialog] orderData keys:', Object.keys(orderData));
    console.log('[OrderDialog] currentOrderStatus =', currentOrderStatus.value);

    // اگر نیاز به ذخیره تاریخچه اقدامات در یک متغیر لوکال دارید:
    // const orderHistory = response.data.history || response.data.History || [];

  } catch (error) {
    console.error('خطا در متد loadOrder دیالوگ:', error);
    toast.add({ 
      severity: 'error', 
      summary: 'خطا در بارگذاری', 
      detail: 'موفق به بازخوانی تصاویر و اطلاعات قبلی پرونده نشدیم.', 
      life: 4000 
    });
  } finally {
    loading.value = false;
  }
};

watch(() => props.visible, async (newVal) => {
  if (newVal) {
    if (props.isEdit || props.isExpert || props.orderId) {
      // ویرایش / کارشناسی → لود اطلاعات از سرور
      loadOrder();
    } else {
      // سفارش جدید → ریست فرم + ساخت پیش‌نویس روی سرور
      resetForm();
      await createDraft();
    }
  } else {
    showChat.value = false;
    workshopInfo.value = null;
    // بسته شدن بدون ثبت نهایی → حذف پیش‌نویس از سرور
    if (draftOrderId.value) {
      await deleteDraft();
    }
  }
});



</script>

<style scoped>
.industrial-dialog :deep(.p-dialog-content) { padding: 20px; }
.center-header { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; gap: 8px; padding: 10px 0; }
.vazir-font { font-family: 'Vazirmatn', sans-serif !important; }
.header-text { font-size: 1.1rem; font-weight: 600; color: #1e293b; }
.tracking-code-wrapper { display: flex; align-items: center; gap: 10px; }
.draft-badge { display: flex; align-items: center; gap: 6px; background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; border-radius: 20px; padding: 4px 14px; font-size: 0.85rem; font-weight: 600; }
.tracking-label { font-size: 0.9rem; color: #64748b; }
.tracking-value-box { background: #f1f5f9; color: #1e293b; font-weight: bold; padding: 4px 8px; border-radius: 4px; letter-spacing: 1px; }
.form-group { border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; background: #ffffff; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
.form-group legend { background: #1e293b; color: #ffffff; padding: 6px 16px; border-radius: 6px; font-size: 0.95rem; font-weight: bold; display: flex; align-items: center; gap: 8px; }
.data-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.physical-inputs { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; width: 100%; }
.physical-inputs .p-inputgroup { width: 100%; min-width: 0; }
.physical-inputs :deep(.p-inputnumber) { width: 100%; }
.physical-inputs :deep(.p-inputnumber-input) { width: 100%; min-width: 0; }
.industrial-input { width: 100%; border: 1px solid #94a3b8 !important; border-radius: 4px; }
.photo-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; }
@media (max-width: 768px) { .photo-grid { grid-template-columns: repeat(2, 1fr); } .data-grid { grid-template-columns: 1fr; } }
.photo-slot { border: 1px solid #cbd5e1; border-radius: 6px; overflow: hidden; background: #f1f5f9; position: relative; }
.slot-header { background: #e2e8f0; text-align: center; padding: 8px; font-weight: bold; font-size: 0.85rem; color: #334155; border-bottom: 1px solid #cbd5e1; }
.slot-body { height: 180px; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
.preview-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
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

/* ───── کادر کارشناس ───── */
.slot-body-expert {
  height: 230px;
  display: flex;
  flex-direction: column;
  background: #1e293b;
}

.expert-img-wrapper {
  flex: 1;
  position: relative;
  overflow: hidden;
  min-height: 0;
}

.expert-main-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.approved-progress {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #475569;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  padding: 5px 14px;
  white-space: nowrap;
}

.confirmed-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 700;
  color: #065f46;
  background: #d1fae5;
  border: 1px solid #6ee7b7;
  border-radius: 20px;
  padding: 5px 14px;
  white-space: nowrap;
}

.sent-workshop-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 700;
  color: #5b21b6;
  background: #ede9fe;
  border: 1px solid #c4b5fd;
  border-radius: 20px;
  padding: 5px 14px;
  white-space: nowrap;
}

.under-review-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 700;
  color: #92400e;
  background: #fef3c7;
  border: 1px solid #fcd34d;
  border-radius: 20px;
  padding: 5px 14px;
  white-space: nowrap;
}

.delivered-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 700;
  color: #1e3a5f;
  background: #dbeafe;
  border: 1px solid #93c5fd;
  border-radius: 20px;
  padding: 5px 14px;
  white-space: nowrap;
}

.rebuild-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 700;
  color: #7c2d12;
  background: #ffedd5;
  border: 1px solid #fdba74;
  border-radius: 20px;
  padding: 5px 14px;
  white-space: nowrap;
}

.shipped-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 700;
  color: #065f46;
  background: #d1fae5;
  border: 1px solid #6ee7b7;
  border-radius: 20px;
  padding: 5px 14px;
  white-space: nowrap;
}

/* ── دیالوگ ساخت مجدد ── */
.rebuild-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 4px 0;
  font-family: 'Vazirmatn', sans-serif;
  direction: rtl;
}

.rebuild-warning {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  background: #fef3c7;
  border: 1px solid #fcd34d;
  border-radius: 8px;
  color: #92400e;
  font-size: 0.85rem;
  line-height: 1.6;
}

.rebuild-warning i {
  flex-shrink: 0;
  font-size: 1rem;
  color: #d97706;
  margin-top: 2px;
}

.rebuild-field label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 8px;
}

.rebuild-field .required {
  color: #ef4444;
  margin-right: 2px;
}

.rebuild-textarea {
  font-family: 'Vazirmatn', sans-serif !important;
  direction: rtl;
  resize: vertical;
}

.rebuild-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* ── کارت اطلاعات کارگاه ───────────────────── */
.workshop-info-card {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px 16px;
  padding: 10px 16px;
  margin-bottom: 12px;
  background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%);
  border: 1.5px solid #c4b5fd;
  border-radius: 10px;
  direction: rtl;
}

.workshop-info-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #7c3aed;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  flex-shrink: 0;
}

.workshop-info-body {
  display: flex;
  align-items: center;
  gap: 6px;
}

.workshop-info-label {
  font-size: 0.78rem;
  color: #6d28d9;
  font-weight: 600;
}

.workshop-info-name {
  font-size: 0.88rem;
  font-weight: 700;
  color: #1e1b4b;
}

.workshop-info-phone {
  font-size: 0.88rem;
  font-weight: 700;
  color: #1e1b4b;
  text-decoration: none;
  direction: ltr;
  letter-spacing: 0.5px;
  transition: color 0.2s;
}
.workshop-info-phone:hover {
  color: #7c3aed;
  text-decoration: underline;
}

.workshop-info-divider {
  width: 1px;
  height: 24px;
  background: #c4b5fd;
  flex-shrink: 0;
}

.workshop-info-status {
  margin-right: auto;
}

/* ── بنر قفل سفارش ───────────────────────── */
.order-locked-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  margin-bottom: 14px;
  background: #fefce8;
  border: 1px solid #fde047;
  border-radius: 8px;
  color: #713f12;
  font-size: 0.85rem;
  font-family: 'Vazirmatn', sans-serif;
  direction: rtl;
}
.order-locked-banner i {
  font-size: 1rem;
  flex-shrink: 0;
  color: #ca8a04;
}

/* گرید قفل‌شده: کمی کم‌رنگ‌تر */
.locked-grid .photo-slot {
  opacity: 0.92;
}

.expert-action-bar {
  flex-shrink: 0;
  padding: 8px;
  background: #0f172a;
  border-top: 1px solid #374151;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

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

/* chat */
/* پنجره شناور چت */
.floating-chat-container {
  position: fixed;
  bottom: 85px;
  left: 25px;
  width: 380px;
  height: 520px;
  z-index: 11000; /* بالاتر از دیالوگ */
}

.chat-card-wrapper {
  background: #111827;
  border-radius: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
  border: 1px solid #374151;
  overflow: hidden;
}

.chat-mini-header {
  border-top-left-radius: 16px;
  border-top-right-radius: 16px;
}

/* انیمیشن باز شدن چت */
.chat-fade-enter-active, .chat-fade-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.chat-fade-enter-from, .chat-fade-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

/* استایل سلکتور سگمنت برای کارشناس */
.chat-segment-wrapper {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
}

.chat-segment-selector :deep(.p-button) {
  padding: 4px 10px;
  font-size: 10px;
}

.chat-segment-selector :deep(.p-button.p-disabled) {
  opacity: 0.45;
  cursor: not-allowed;
}

.workshop-chat-hint {
  font-size: 10px;
  color: #94a3b8;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 2px;
}

/* دکمه باز کردن در هدر */
.chat-toggle-wrapper {
  position: relative;
}
</style>