<template>
  <Dialog
    :visible="visible"
    @update:visible="$emit('update:visible', $event)"
    modal
    class="od-dialog"
    :style="{ width: '96vw', maxWidth: '1020px' }"
    :closable="!loading"
  >
    <!-- ══ Header ══════════════════════════════════════════ -->
    <template #header>
      <div class="od-header">
        <div class="od-header-left">
          <div class="od-header-icon">
            <i class="pi pi-file-edit"></i>
          </div>
          <div class="od-header-meta">
            <span class="od-header-title">
              {{ isExpert
                ? 'بررسی تخصصی پرونده'
                : (isEdit ? (canCustomerEdit ? 'ویرایش سفارش' : 'مشاهده پرونده') : 'ثبت سفارش جدید') }}
            </span>
            <span class="od-header-sub">سیستم مدیریت کفی طبی OrthoAI</span>
          </div>
        </div>
        <div class="od-header-right">
          <div v-if="draftOrderId || currentOrderStatus === 'Draft'" class="od-draft-chip">
            <i class="pi pi-save"></i> پیش‌نویس
          </div>
          <div v-else-if="currentOrderStatus === 'ReturnedToCustomer'" class="od-draft-chip returned">
            <i class="pi pi-reply"></i> عودت به مشتری
          </div>
          <div v-else-if="isEdit || orderId || isExpert" class="od-code-chip">
            <span class="od-code-label">کد رهگیری</span>
            <span class="od-code-value">{{ (orderId || activeOrderId)?.toString().slice(-12).toUpperCase() }}</span>
          </div>
        </div>
      </div>
    </template>

    <!-- ══ Camera mode ════════════════════════════════════ -->
    <div v-if="cameraMode" class="od-camera">
      <video ref="videoPlayer" autoplay playsinline class="od-video" @loadedmetadata="onVideoReady"></video>

      <!-- راهنمای موقعیت پا -->
      <div class="od-camera-overlay" v-show="!photoUploading">
        <img :src="`/img/${activeOverlay}.png`" class="od-overlay-img" />
        <span class="od-overlay-label">{{ getActiveLabel() }}</span>
      </div>

      <!-- ── Overlay آپلود ── -->
      <Transition name="od-upload-fade">
        <div v-if="photoUploading" class="od-upload-overlay">
          <div class="od-upload-card">
            <div class="od-upload-ring">
              <div class="od-upload-spinner"></div>
              <i class="pi pi-cloud-upload od-upload-icon"></i>
            </div>
            <span class="od-upload-title">در حال ثبت تصویر…</span>
            <span class="od-upload-sub">لطفاً صبر کنید</span>
            <div class="od-upload-dots">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>
      </Transition>

      <div class="od-camera-bar" v-show="!photoUploading">
        <button type="button" class="od-cam-btn od-cam-cancel" @click="stopCamera">
          <i class="pi pi-times"></i>
        </button>
        <button type="button" class="od-cam-btn od-cam-capture" @click="capturePhoto" :disabled="!isVideoReady">
          <i class="pi pi-camera"></i>
        </button>
      </div>
      <canvas ref="photoCanvas" style="display:none"></canvas>
    </div>

    <!-- ══ Form ═══════════════════════════════════════════ -->
    <form v-else @submit.prevent="saveOrder" class="od-form">

      <!-- ── Section 1: مشخصات اصلی ─────────────────── -->
      <div class="od-section">
        <div class="od-section-head">
          <div class="od-section-icon blue"><i class="pi pi-user"></i></div>
          <span class="od-section-title">مشخصات بیمار</span>
          <div v-if="!isExpert && canCustomerEdit" class="od-section-badge editable">قابل ویرایش</div>
          <div v-else-if="!canCustomerEdit && !isExpert" class="od-section-badge locked"><i class="pi pi-lock"></i> فقط مشاهده</div>
        </div>

        <div class="od-section-body" :class="{ 'od-disabled': isExpert || !canCustomerEdit }">
          <div class="od-self-toggle">
            <label class="od-toggle-label" for="isSelf">
              <Checkbox v-model="form.isForSelf" :binary="true" inputId="isSelf" :disabled="isExpert || !canCustomerEdit" />
              <span>سفارش برای خودم است</span>
            </label>
            <i class="pi pi-info-circle od-field-info"
               v-tooltip.top="'اگر کفی طبی برای شخص دیگری (مثلاً فرزند یا همسر) سفارش می‌دهید، این تیک را بردارید تا فیلدهای نام و تاریخ تولد بیمار ظاهر شوند.'"
            ></i>
          </div>

          <div class="od-fields-grid">
            <template v-if="!form.isForSelf">
              <div class="od-field">
                <label class="od-label">
                  نام و نام خانوادگی بیمار
                  <i class="pi pi-info-circle od-field-info"
                     v-tooltip.top="'نام کامل فردی که کفی طبی برای او سفارش داده می‌شود را وارد کنید. این نام در پرونده بیمار ثبت می‌شود.'"
                  ></i>
                </label>
                <InputText v-model="form.patientName" class="od-input" placeholder="نام کامل بیمار" :disabled="isExpert || !canCustomerEdit" />
              </div>
              <div class="od-field">
                <label class="od-label">
                  تاریخ تولد (شمسی)
                  <i class="pi pi-info-circle od-field-info"
                     v-tooltip.top="'تاریخ تولد بیمار را به تقویم شمسی وارد کنید. این اطلاعات برای تنظیم دقیق‌تر کفی بر اساس سن بیمار استفاده می‌شود.'"
                  ></i>
                </label>
                <PersianDatePicker
                  v-model="form.patientBirthDate"
                  format="YYYY-MM-DD"
                  display-format="jYYYY/jMM/jDD"
                  inputClass="p-inputtext p-component od-input w-full"
                  placeholder="انتخاب تاریخ"
                  :disabled="isExpert || !canCustomerEdit"
                />
              </div>
            </template>

            <div class="od-field">
              <label class="od-label">
                مشخصات فیزیکی <span class="od-required">*</span>
                <i class="pi pi-info-circle od-field-info"
                   v-tooltip.top="'قد و وزن بیمار الزامی است و برای محاسبه دقیق توزیع فشار و انتخاب متریال مناسب کفی استفاده می‌شود. بدون این اطلاعات سفارش قابل ثبت نیست.'"
                ></i>
              </label>
              <div class="od-physical-row">
                <div class="od-measure-box">
                  <span class="od-measure-unit">
                    قد / cm
                    <i class="pi pi-info-circle od-field-info sm"
                       v-tooltip.top="'قد بیمار را به سانتی‌متر وارد کنید — مثال: ۱۷۵'"
                    ></i>
                  </span>
                  <InputNumber v-model="form.height" :min="30" placeholder="—" :disabled="isExpert || !canCustomerEdit" class="od-number" />
                </div>
                <div class="od-measure-box">
                  <span class="od-measure-unit">
                    وزن / kg
                    <i class="pi pi-info-circle od-field-info sm"
                       v-tooltip.top="'وزن بیمار را به کیلوگرم وارد کنید — مثال: ۷۲.۵ — می‌توانید اعشار هم وارد کنید.'"
                    ></i>
                  </span>
                  <InputNumber v-model="form.weight" :min="2" :minFractionDigits="1" placeholder="—" :disabled="isExpert || !canCustomerEdit" class="od-number" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Section 2: تصاویر ارزیابی ──────────────── -->
      <div class="od-section">
        <div class="od-section-head">
          <div class="od-section-icon violet"><i class="pi pi-images"></i></div>
          <span class="od-section-title">تصاویر ارزیابی</span>
          <span v-if="isExpert" class="od-progress-pill">
            <i class="pi pi-check-circle"></i>
            {{ approvedCount }} / 6 تصویر تایید شده
          </span>
        </div>

        <!-- کارت کارگاه -->
        <div v-if="showWorkshopInfo" class="od-workshop-card">
          <div class="od-workshop-avatar"><i class="pi pi-wrench"></i></div>
          <div class="od-workshop-info">
            <span class="od-workshop-name">
              {{ workshopInfo.first_name ?? workshopInfo.firstName }}
              {{ workshopInfo.last_name ?? workshopInfo.lastName }}
            </span>
            <a :href="`tel:${workshopInfo.phone_number ?? workshopInfo.phoneNumber}`" class="od-workshop-phone">
              {{ workshopInfo.phone_number ?? workshopInfo.phoneNumber }}
            </a>
          </div>
          <Tag
            :value="currentOrderStatus === 'InProduction' ? 'در حال ساخت' : currentOrderStatus === 'UnderReview' ? 'در بازبینی' : currentOrderStatus === 'RebuildRequired' ? 'ساخت مجدد' : 'تحویل شده'"
            :severity="currentOrderStatus === 'InProduction' ? 'warn' : currentOrderStatus === 'UnderReview' ? 'info' : currentOrderStatus === 'RebuildRequired' ? 'danger' : 'success'"
          />
        </div>

        <!-- بنر قفل -->
        <div v-if="isExpert && isOrderLocked" class="od-locked-banner">
          <i class="pi pi-lock"></i>
          <span>
            سفارش در وضعیت
            <strong>{{
              currentOrderStatus === 'Confirmed'      ? 'تایید شده' :
              currentOrderStatus === 'SentToWorkshop' ? 'ارسال به کارگاه' :
              currentOrderStatus === 'InProduction'   ? 'در حال ساخت' :
              currentOrderStatus === 'UnderReview'    ? 'در بازبینی کارشناس' :
              currentOrderStatus === 'Delivered'      ? 'تحویل داده شده' : currentOrderStatus
            }}</strong>
            است — امکان تغییر وضعیت تصاویر وجود ندارد.
          </span>
        </div>

        <!-- Photo grid -->
        <div class="od-photo-grid" :class="{ 'od-photo-locked': isExpert && isOrderLocked }">
          <div v-for="slot in photoSlots" :key="slot.key" class="od-photo-card">
            <div class="od-photo-head">
              <span>{{ slot.label }}</span>
              <i class="pi pi-info-circle od-field-info sm" v-tooltip.top="slot.hint" @click.stop></i>
              <span v-if="isImageApproved(slot.key)" class="od-img-status approved"><i class="pi pi-check"></i> تایید</span>
              <span v-else-if="isImageRejected(slot.key)" class="od-img-status rejected"><i class="pi pi-refresh"></i> مجدد</span>
            </div>

            <!-- Expert view -->
            <div v-if="isExpert" class="od-photo-body expert">
              <div class="od-photo-frame" :class="{ dimmed: isImageRejected(slot.key) }">
                <img :src="getFileUrl(form[slot.key]) || '/img/placeholder.png'" class="od-photo-img" />
                <img v-if="isImageApproved(slot.key)" src="/img/verified.png" class="od-status-overlay" />
                <img v-else-if="isImageRejected(slot.key)" src="/img/review.png" class="od-status-overlay" />
              </div>
              <div class="od-expert-bar">
                <button type="button" class="od-ebar-btn view" @click="openImageFullscreen(form[slot.key])">
                  <i class="pi pi-eye"></i>
                </button>
                <button
                  v-if="slot.key === 'imgTopView' && form[slot.key]"
                  type="button"
                  class="od-ebar-btn measure"
                  @click="isFootMeasureVisible = true"
                  v-tooltip="'اندازه‌گیری طول و عرض کف پا'"
                >
                  <i class="pi pi-arrows-h"></i>
                </button>
                <template v-if="!isOrderLocked">
                  <Button
                    :icon="imageStatusLoading[slot.key] ? 'pi pi-spin pi-spinner' : 'pi pi-check'"
                    :severity="isImageApproved(slot.key) ? 'success' : 'secondary'"
                    :disabled="!!imageStatusLoading[slot.key]"
                    rounded size="small"
                    v-tooltip="'تایید عکس'"
                    @click="updateImageStatus(slot.key, 'Approved')"
                  />
                  <Button
                    :icon="imageStatusLoading[slot.key] ? 'pi pi-spin pi-spinner' : 'pi pi-refresh'"
                    :severity="isImageRejected(slot.key) ? 'danger' : 'secondary'"
                    :disabled="!!imageStatusLoading[slot.key]"
                    rounded size="small"
                    v-tooltip="'نیاز به عکس مجدد'"
                    @click="updateImageStatus(slot.key, 'Rejected')"
                  />
                </template>
              </div>
            </div>

            <!-- Customer view -->
            <div
              v-else
              class="od-photo-body customer"
              :class="{ clickable: canCustomerEdit && !isImageApproved(slot.key) }"
              @click="canCustomerEdit && !isImageApproved(slot.key) && startCamera(slot)"
            >
              <template v-if="form[slot.key]">
                <img :src="getFileUrl(form[slot.key])" class="od-photo-img" />
                <img v-if="isImageApproved(slot.key)" src="/img/verified.png" class="od-status-overlay" />
                <img v-else-if="isImageRejected(slot.key)" src="/img/review.png" class="od-status-overlay" />
                <div class="od-photo-actions" @click.stop>
                  <button type="button" class="od-pact-btn view" @click="openImageFullscreen(form[slot.key])">
                    <i class="pi pi-eye"></i>
                  </button>
                  <button v-if="!isImageApproved(slot.key)" type="button" class="od-pact-btn del" @click="confirmRemoveImage(slot.key)">
                    <i class="pi pi-trash"></i>
                  </button>
                </div>
                <div v-if="isImageApproved(slot.key)" class="od-approved-lock">
                  <i class="pi pi-lock"></i>
                </div>
              </template>

              <div v-else class="od-photo-empty">
                <i class="pi pi-camera"></i>
                <span>ثبت عکس</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Section 3: مستندات تکمیلی ──────────────── -->
      <div class="od-section">
        <div class="od-section-head">
          <div class="od-section-icon teal"><i class="pi pi-paperclip"></i></div>
          <span class="od-section-title">مستندات تکمیلی</span>
          <span class="od-section-hint">اختیاری</span>
        </div>

        <div class="od-media-grid">
          <!-- فایل -->
          <div class="od-media-card">
            <div class="od-media-icon file"><i class="pi pi-file-pdf"></i></div>
            <div class="od-media-body">
              <span class="od-media-title">
                فایل PDF / Doc
                <i class="pi pi-info-circle od-field-info sm"
                   v-tooltip.top="'اگر گزارش پزشکی، نتیجه رادیولوژی یا هر سند پزشکی دیگری دارید، اینجا آپلود کنید. فرمت‌های مجاز: PDF، Word. این فایل توسط کارشناس بررسی می‌شود.'"
                ></i>
              </span>
              <div class="od-media-actions">
                <FileUpload v-if="!isExpert && canCustomerEdit" mode="basic" accept=".pdf,.doc,.docx"
                  @select="onFileSelect($event, 'attachmentFile')"
                  chooseLabel="انتخاب فایل"
                  class="od-file-btn hide-native-label"
                />
                <div v-if="form.attachmentFile" class="od-media-btns">
                  <button type="button" class="od-mact-btn blue" @click="openFile(form.attachmentFile)" v-tooltip="'دانلود'">
                    <i class="pi pi-download"></i>
                  </button>
                  <button v-if="!isExpert && canCustomerEdit" type="button" class="od-mact-btn red" @click="form.attachmentFile = null" v-tooltip="'حذف'">
                    <i class="pi pi-trash"></i>
                  </button>
                </div>
                <span v-else-if="isExpert" class="od-media-empty">فایلی پیوست نشده</span>
              </div>
            </div>
          </div>

          <!-- صدا -->
          <div class="od-media-card">
            <div class="od-media-icon" :class="isRecordingAudio ? 'recording' : 'audio'">
              <i :class="isRecordingAudio ? 'pi pi-stop-circle' : 'pi pi-microphone'"></i>
            </div>
            <div class="od-media-body">
              <span class="od-media-title">
                توضیحات صوتی
                <i class="pi pi-info-circle od-field-info sm"
                   v-tooltip.top="'اگر مشکل یا درد خاصی دارید که توضیح دادنش ساده‌تر از نوشتن است، یک پیام صوتی کوتاه ضبط کنید. این صدا فقط برای کارشناس قابل مشاهده است.'"
                ></i>
              </span>
              <div class="od-media-actions">
                <button v-if="!isExpert && canCustomerEdit" type="button"
                  class="od-record-btn"
                  :class="{ active: isRecordingAudio }"
                  @click="toggleAudio"
                >
                  <i :class="isRecordingAudio ? 'pi pi-stop' : 'pi pi-microphone'"></i>
                  {{ isRecordingAudio ? 'توقف ضبط' : 'ضبط صدا' }}
                </button>
                <div v-if="form.attachmentAudio" class="od-audio-row">
                  <audio :src="getFileUrl(form.attachmentAudio)" controls class="od-audio-player"></audio>
                  <button v-if="!isExpert && canCustomerEdit" type="button" class="od-mact-btn red" @click="form.attachmentAudio = null">
                    <i class="pi pi-trash"></i>
                  </button>
                </div>
                <span v-else-if="isExpert" class="od-media-empty">صدایی پیوست نشده</span>
              </div>
            </div>
          </div>

          <!-- ویدیو -->
          <div class="od-media-card">
            <div class="od-media-icon video"><i class="pi pi-video"></i></div>
            <div class="od-media-body">
              <span class="od-media-title">
                ویدیوی راه رفتن
                <i class="pi pi-info-circle od-field-info sm"
                   v-tooltip.top="'یک ویدیوی ۱۰ تا ۳۰ ثانیه‌ای از نحوه راه رفتن بیمار روی سطح صاف بگیرید. این ویدیو به کارشناس کمک می‌کند الگوی راه رفتن و مشکلات پوستچر را بهتر تشخیص دهد.'"
                ></i>
              </span>
              <div class="od-media-actions">
                <template v-if="!form.attachmentVideo && !isExpert && canCustomerEdit">
                  <button type="button" class="od-record-btn" @click="videoInput.click()">
                    <i class="pi pi-video"></i> ضبط / انتخاب
                  </button>
                  <input type="file" ref="videoInput" hidden accept="video/*" capture="environment" @change="handleVideoUpload" />
                </template>
                <div v-else-if="form.attachmentVideo" class="od-media-btns">
                  <button type="button" class="od-mact-btn blue" @click="openFile(form.attachmentVideo)" v-tooltip="'نمایش ویدیو'">
                    <i class="pi pi-play"></i>
                  </button>
                  <button v-if="!isExpert && canCustomerEdit" type="button" class="od-mact-btn red" @click="form.attachmentVideo = null" v-tooltip="'حذف ویدیو'">
                    <i class="pi pi-trash"></i>
                  </button>
                </div>
                <span v-else-if="isExpert" class="od-media-empty">ویدیویی پیوست نشده</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Section 4: آدرس تحویل (فقط مشتری) ────────── -->
      <div v-if="!isExpert" class="od-section">
        <div class="od-section-head">
          <div class="od-section-icon orange"><i class="pi pi-map-marker"></i></div>
          <span class="od-section-title">آدرس تحویل</span>
          <i class="pi pi-info-circle od-field-info"
             v-tooltip.top="'آدرسی که می‌خواهید کفی طبی آماده‌شده به آن ارسال شود را انتخاب کنید. اگر آدرسی در لیست نمی‌بینید، ابتدا از منوی «آدرس‌های من» در داشبورد آدرس جدید ثبت کنید.'"
          ></i>
          <span class="od-section-hint">اختیاری</span>
        </div>
        <div class="od-addr-body">
          <div v-if="customerAddresses.length === 0" class="od-addr-empty">
            <i class="pi pi-map-marker"></i>
            <span>هنوز آدرسی ثبت نکرده‌اید. از بخش «آدرس‌های من» آدرس اضافه کنید.</span>
          </div>
          <div v-else class="od-addr-list">
            <label
              v-for="addr in customerAddresses"
              :key="addr.id"
              class="od-addr-card"
              :class="{ selected: form.deliveryAddressId === addr.id }"
            >
              <input
                type="radio"
                :value="addr.id"
                v-model="form.deliveryAddressId"
                :disabled="!canCustomerEdit"
                class="od-addr-radio"
              />
              <div class="od-addr-info">
                <span class="od-addr-title">{{ addr.title }}</span>
                <span class="od-addr-recipient">{{ addr.recipient_name }} — {{ addr.phone }}</span>
                <span class="od-addr-text">
                  {{ addr.province }}، {{ addr.city_village
                  }}<template v-if="addr.street">، {{ addr.street }}</template
                  ><template v-if="addr.plaque">، پ {{ addr.plaque }}</template
                  ><template v-if="addr.postal_code"> — کد پستی: {{ addr.postal_code }}</template>
                </span>
              </div>
            </label>
          </div>
        </div>
      </div>

      <!-- ── Section 5: نظریه کارشناسی (فقط expert) ── -->
      <div v-if="isExpert" class="od-section od-expert-section">
        <div class="od-section-head">
          <div class="od-section-icon indigo"><i class="pi pi-comment"></i></div>
          <span class="od-section-title">نظریه کارشناسی</span>
        </div>
        <div class="od-section-body">
          <label class="od-label">توضیحات و دلایل درخواست عکس مجدد (برای مشاهده مشتری):</label>
          <Textarea
            v-model="form.expert_notes"
            rows="4"
            class="od-textarea"
            placeholder="در صورتی که عکسی نیاز به بازبینی دارد، دلیل آن را اینجا ذکر کنید..."
          />
        </div>
      </div>

      <!-- ══ Footer ══════════════════════════════════════ -->
      <div class="od-footer">
        <button type="button" class="od-btn-cancel" @click="$emit('update:visible', false)">
          <i class="pi pi-times"></i> انصراف
        </button>

        <div class="od-footer-actions">

          <!-- ════ Expert actions ════ -->
          <template v-if="isExpert">

            <!-- حالت ۱: سفارش جدید / در حال کارشناسی / کارشناسی مجدد / ارجاع مجدد قدیمی -->
            <template v-if="isExpertReviewable">
              <span v-if="currentOrderStatus === 'UnderExpertise'" class="od-status-chip indigo">
                <i class="pi pi-search"></i> در حال کارشناسی
              </span>
              <span v-else-if="currentOrderStatus === 'ReReview'" class="od-status-chip teal">
                <i class="pi pi-refresh"></i> کارشناسی مجدد
              </span>
              <Button type="button"
                :label="allImagesApproved ? 'تایید نهایی سفارش' : `تایید نهایی (${approvedCount}/8)`"
                icon="pi pi-check-circle" severity="success" :loading="loading"
                :disabled="!allImagesApproved"
                v-tooltip.top="!allImagesApproved ? 'همه ۸ تصویر باید تایید شوند' : ''"
                @click="submitExpertReview('Confirmed')"
              />
            </template>

            <!-- حالت ۲: عودت به مشتری (در انتظار ارسال مجدد) -->
            <template v-else-if="currentOrderStatus === 'ReturnedToCustomer'">
              <span class="od-status-chip orange">
                <i class="pi pi-reply"></i> عودت به مشتری — در انتظار عکس مجدد
              </span>
            </template>

            <!-- حالت ۳: Confirmed → ثبت مشخصات فنی -->
            <template v-else-if="currentOrderStatus === 'Confirmed'">
              <span class="od-status-chip green"><i class="pi pi-check-circle"></i> سفارش تایید شده</span>
              <Button type="button" label="ثبت مشخصات فنی ساخت" icon="pi pi-wrench" severity="help" @click="openTechnicalDialog" />
            </template>

            <!-- حالت ۴: SentToWorkshop / InProduction -->
            <template v-else-if="currentOrderStatus === 'SentToWorkshop' || currentOrderStatus === 'InProduction'">
              <span class="od-status-chip violet">
                <i class="pi pi-send"></i>
                {{ currentOrderStatus === 'InProduction' ? 'در حال ساخت در کارگاه' : 'ارسال شده به کارگاه' }}
              </span>
              <Button type="button" label="مشاهده مشخصات فنی" icon="pi pi-eye" severity="secondary" @click="openTechnicalDialog" />
            </template>

            <!-- حالت ۵: UnderReview (بازبینی پس از ساخت) -->
            <template v-else-if="currentOrderStatus === 'UnderReview'">
              <span class="od-status-chip amber"><i class="pi pi-clock"></i> در انتظار بازبینی</span>
              <Button type="button" label="ارسال جهت ساخت مجدد" icon="pi pi-refresh" severity="warning" :loading="loading" @click="openRebuildDialog" />
              <Button type="button" label="تایید تحویل نهایی" icon="pi pi-check-double" severity="success" :loading="loading" @click="askApproveDelivery" />
            </template>

            <!-- حالت ۶: RebuildRequired -->
            <template v-else-if="currentOrderStatus === 'RebuildRequired'">
              <span class="od-status-chip orange"><i class="pi pi-refresh"></i> در صف ساخت مجدد</span>
            </template>

            <!-- حالت ۷: Delivered -->
            <template v-else-if="currentOrderStatus === 'Delivered'">
              <span class="od-status-chip blue"><i class="pi pi-truck"></i> در حال ارسال به مشتری</span>
            </template>

            <!-- حالت ۸: Shipped -->
            <template v-else-if="currentOrderStatus === 'Shipped'">
              <span class="od-status-chip green"><i class="pi pi-check-circle"></i> سفارش ارسال شده است</span>
            </template>

          </template>

          <!-- ════ Customer actions ════ -->
          <template v-else>

            <!-- پیش‌نویس: هر دو دکمه نمایش داده می‌شوند -->
            <template v-if="draftOrderId || currentOrderStatus === 'Draft'">
              <button type="button" class="od-btn-draft" @click="saveDraftTemp" :disabled="loading">
                <i :class="loading ? 'pi pi-spin pi-spinner' : 'pi pi-save'"></i>
                ذخیره پیش‌نویس
              </button>
              <button
                type="button"
                class="od-btn-submit"
                @click="finalizeDraft"
                :disabled="loading || !canFinalize"
                v-tooltip.top="!canFinalize ? 'برای ثبت سفارش باید همه ۸ عکس ثبت شوند' : ''"
              >
                <i :class="loading ? 'pi pi-spin pi-spinner' : 'pi pi-check-circle'"></i>
                ثبت سفارش
              </button>
            </template>

            <!-- عودت به مشتری: ارسال مجدد عکس‌های ریجکت شده -->
            <template v-else-if="currentOrderStatus === 'ReturnedToCustomer'">
              <button type="button" class="od-btn-submit warning" @click="resubmitRejected" :disabled="loading">
                <i :class="loading ? 'pi pi-spin pi-spinner' : 'pi pi-send'"></i>
                {{ loading ? 'در حال ارسال...' : 'ارسال مجدد عکس‌های رد شده' }}
              </button>
            </template>

            <!-- RevisionRequired قدیمی: ثبت مجدد کامل -->
            <template v-else-if="canCustomerEdit">
              <button type="submit" class="od-btn-submit" :disabled="loading">
                <i :class="loading ? 'pi pi-spin pi-spinner' : 'pi pi-check-circle'"></i>
                {{ loading ? 'در حال ثبت...' : 'ثبت مجدد سفارش' }}
              </button>
            </template>

            <!-- وضعیت‌های فقط مشاهده -->
            <template v-else-if="currentOrderStatus === 'Pending'">
              <span class="od-status-chip blue"><i class="pi pi-clock"></i> سفارش ثبت شده — در انتظار کارشناسی</span>
            </template>
            <template v-else-if="currentOrderStatus === 'UnderExpertise'">
              <span class="od-status-chip indigo"><i class="pi pi-search"></i> در حال کارشناسی</span>
            </template>
            <template v-else-if="currentOrderStatus === 'ReReview'">
              <span class="od-status-chip teal"><i class="pi pi-refresh"></i> در صف کارشناسی مجدد</span>
            </template>

          </template>
        </div>
      </div>
    </form>

    <!-- ══ Chat toggle ════════════════════════════════════ -->
    <div v-if="isEdit || orderId" class="od-chat-fab">
      <button type="button" class="od-fab-btn" :class="{ active: showChat }" @click="showChat = !showChat" v-tooltip.right="'گفتگوی مستقیم'">
        <i :class="showChat ? 'pi pi-times' : 'pi pi-comments'"></i>
      </button>
    </div>
  </Dialog>

  <!-- ══ Floating chat ══════════════════════════════════ -->
  <Teleport to="body">
    <transition name="od-chat-slide">
      <div v-if="showChat && visible" class="od-chat-wrap">
        <div class="od-chat-card">
          <div class="od-chat-head">
            <div v-if="isExpert" class="od-chat-segment">
              <SelectButton
                v-model="chatSegment"
                :options="segmentOptions"
                optionLabel="label"
                optionValue="value"
                optionDisabled="disabled"
                class="od-seg-btn"
              />
              <span v-if="!workshopChatAvailable" class="od-seg-hint">
                <i class="pi pi-info-circle"></i> پس از شروع ساخت فعال می‌شود
              </span>
            </div>
            <span v-else class="od-chat-title">گفتگو با کارشناس</span>
            <button type="button" class="od-chat-close" @click="showChat = false">
              <i class="pi pi-times"></i>
            </button>
          </div>
          <ChatComponent :orderId="orderId" :currentUserId="currentUserId" :currentSegment="chatSegment" />
        </div>
      </div>
    </transition>
  </Teleport>

  <!-- ══ Rebuild dialog ════════════════════════════════ -->
  <Dialog
    v-model:visible="rebuildDialogVisible"
    header="ارسال جهت ساخت مجدد"
    :modal="true" :closable="!loading"
    :style="{ width: '480px', maxWidth: '95vw' }"
    class="od-rebuild-dialog"
  >
    <div class="od-rb-body">
      <div class="od-rb-warning">
        <i class="pi pi-exclamation-triangle"></i>
        <span>سفارش به همان کارگاه سازنده برگشت داده می‌شود. کارگاه این توضیحات را می‌بیند.</span>
      </div>
      <div class="od-rb-field">
        <label>توضیحات برای کارگاه <span style="color:#ef4444">*</span></label>
        <Textarea v-model="rebuildNotes" rows="5" class="od-textarea"
          placeholder="مشکل را شرح دهید تا کارگاه برای ساخت مجدد راهنمایی شود..."
          :disabled="loading" />
      </div>
    </div>
    <template #footer>
      <div style="display:flex;justify-content:flex-end;gap:8px">
        <Button label="انصراف" icon="pi pi-times" severity="secondary" text :disabled="loading" @click="rebuildDialogVisible = false" />
        <Button label="تایید و ارسال به کارگاه" icon="pi pi-refresh" severity="warning"
          :loading="loading" :disabled="!rebuildNotes.trim()" @click="doRequestRebuild" />
      </div>
    </template>
  </Dialog>

  <!-- ══ Technical details dialog ═══════════════════════ -->
  <TechnicalDetailsDialog
    v-model:visible="isTechDialogVisible"
    :order-id="activeOrderId"
    :order-status="currentOrderStatus"
    :measurement="lastMeasurement"
    :image-url="getFileUrl(form.imgTopView)"
    @measured="onFootMeasured"
    @sent-to-workshop="onSentToWorkshop"
  />

  <!-- ══ Foot measurement dialog ══════════════════════════ -->
  <FootMeasurementDialog
    v-model="isFootMeasureVisible"
    :image-url="getFileUrl(form.imgTopView)"
    :order-id="String(activeOrderId || '')"
    @measured="onFootMeasured"
  />

  <!-- ══ Fullscreen viewer ══════════════════════════════ -->
  <Teleport to="body">
    <div
      v-if="fullscreenImage"
      class="od-fullscreen"
      @keydown.esc="closeFsViewer"
      tabindex="0"
    >
      <!-- ── نوار ابزار ── -->
      <div class="od-fs-toolbar" @click.stop>
        <button class="od-fs-tb-btn" @click="fsZoomOut" title="کوچک‌تر"><i class="pi pi-search-minus"></i></button>
        <span class="od-fs-zoom-pct">{{ Math.round(fsZoom * 100) }}%</span>
        <button class="od-fs-tb-btn" @click="fsZoomIn"  title="بزرگ‌تر"><i class="pi pi-search-plus"></i></button>
        <div class="od-fs-sep"></div>
        <button class="od-fs-tb-btn" @click="fsFit" title="اندازه واقعی"><i class="pi pi-expand"></i></button>
        <div class="od-fs-sep"></div>
        <button class="od-fs-tb-btn close" @click="closeFsViewer" title="بستن"><i class="pi pi-times"></i></button>
      </div>

      <!-- ── ناحیه تصویر ── -->
      <div
        class="od-fs-viewport"
        :style="{ cursor: fsDragging ? 'grabbing' : fsZoom > 1 ? 'grab' : 'zoom-in' }"
        @wheel.prevent="onFsWheel"
        @mousedown.prevent="onFsMouseDown"
        @mousemove="onFsMouseMove"
        @mouseup="onFsMouseUp"
        @mouseleave="onFsMouseUp"
        @dblclick="fsFit"
        @touchstart.passive="onFsTouchStart"
        @touchmove.prevent="onFsTouchMove"
        @touchend.passive="onFsTouchEnd"
        @click.self="closeFsViewer"
      >
        <img
          :src="fullscreenImage"
          class="od-fs-img"
          :style="{
            transform: `translate(${fsPanX}px, ${fsPanY}px) scale(${fsZoom})`,
            transition: fsDragging ? 'none' : 'transform 0.12s ease',
          }"
          draggable="false"
          @click.stop
        />
      </div>

      <!-- راهنما -->
      <div class="od-fs-hint">
        <span>اسکرول: زوم</span>
        <span>درگ: جابجایی</span>
        <span>دابل‌کلیک: بازنشانی</span>
        <span>ESC: بستن</span>
      </div>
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
import FootMeasurementDialog from '@/dialogs/FootMeasurementDialog.vue';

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
  // پیش‌نویس جدید → همیشه قابل ویرایش
  if (draftOrderId.value) return true;

  const status = currentOrderStatus.value || props.orderStatus;
  if (!status) return !props.isEdit && !props.orderId; // فرم کاملاً جدید

  const s = status.toLowerCase();
  // Draft: ویرایش پیش‌نویس
  // ReturnedToCustomer: ارسال مجدد عکس‌های رد شده
  // RevisionRequired: حفظ سازگاری با workflow قدیمی
  return s === 'draft' || s === 'returnedtocustomer' || s === 'revisionrequired';
});

const showChat = ref(false);
const chatSegment = ref('Customer_Expert');
const isTechDialogVisible = ref(false);
const openTechnicalDialog = () => { isTechDialogVisible.value = true; };

const isFootMeasureVisible = ref(false);
const lastMeasurement = ref(null);   // آخرین نتیجه اندازه‌گیری پا

const onFootMeasured = ({ lengthCm, widthCm }) => {
  // ذخیره برای انتقال خودکار به جزئیات فنی
  lastMeasurement.value = { lengthCm, widthCm };
  toast.add({
    severity: 'success',
    summary: 'اندازه‌گیری انجام شد',
    detail: `طول: ${lengthCm.toFixed(1)} سانتی‌متر  |  عرض: ${widthCm.toFixed(1)} سانتی‌متر`,
    life: 4000
  });
};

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
const photoUploading = ref(false);  // نمایش overlay هنگام آپلود
const fullscreenImage = ref(null);

// ── Fullscreen viewer: zoom + pan state ──────────────────────────────────
const fsZoom  = ref(1)
const fsPanX  = ref(0)
const fsPanY  = ref(0)
const fsDragging = ref(false)
let _fsDragStartX = 0, _fsDragStartY = 0
let _fsPanStartX  = 0, _fsPanStartY  = 0
// touch
let _fsTouchDist  = 0
let _fsTouchPanX  = 0, _fsTouchPanY  = 0
let _fsTouchStartX = 0, _fsTouchStartY = 0

const isRecordingAudio = ref(false);
const audioRecorder = ref(null);
const audioChunks = ref([]);
const videoInput = ref(null);

const photoSlots = [
  { key: 'imgFrontView',     label: 'نمای روبرو',        overlay: 'front',        hint: 'بیمار روبروی دوربین بایستد. دوربین را در ارتفاع زانو نگه دارید تا هر دو پا کاملاً در تصویر باشند. فاصله: ۵۰ سانتی‌متر.' },
  { key: 'imgBackView',      label: 'نمای پشت',          overlay: 'back',         hint: 'بیمار پشت به دوربین بایستد. تمرکز روی پاشنه و قوس مچ پاست. دوربین در ارتفاع زانو.' },
  { key: 'imgRightInnerSide',label: 'جانبی داخلی راست', overlay: 'right-inside', hint: 'دوربین را در سمت داخلی پای راست (کنار انگشت شست) قرار دهید. قوس کف پا در این زاویه مشخص می‌شود.' },
  { key: 'imgLeftInnerSide', label: 'جانبی داخلی چپ',   overlay: 'left-inside',  hint: 'دوربین را در سمت داخلی پای چپ (کنار انگشت شست) قرار دهید. مشابه عکس قبلی ولی برای پای چپ.' },
  { key: 'imgRightSole',     label: 'کف پای راست',       overlay: 'right-sole',   hint: 'پای راست را بالا بیاورید یا روی سطح شیشه‌ای قرار دهید. پا باید برهنه باشد و کل کف پا در کادر باشد.' },
  { key: 'imgLeftSole',      label: 'کف پای چپ',         overlay: 'left-sole',    hint: 'مشابه عکس قبلی برای پای چپ. پا باید برهنه باشد. اگر سطح شیشه ندارید، بیمار روی صندلی بنشیند و پا را دراز کند.' },
  { key: 'imgShoeInsole',    label: 'کفی کفش فعلی',      overlay: 'sole',         hint: 'کفی داخل کفش روزانه بیمار را بیرون بیاورید. هر دو کفی را کنار هم روی زمین روشن بگذارید و از بالا عکس بگیرید.' },
  { key: 'imgTopView',       label: 'عکس اندازه‌گیری',   overlay: 'top',          hint: 'پای راست را روی یک برگ A4 سفید قرار دهید. دوربین را از بالا و کاملاً عمود نگه دارید. نکات مهم: ۱) سه گوشه کاغذ باید در کادر باشند. ۲) از نوک شست تا انتهای پاشنه کاملاً دیده شود. ۳) کاغذ مقیاس اندازه‌گیری دقیق پا است — بدون آن اندازه‌گیری ممکن نیست.' },
];

// نگاشت کلید عکس به فیلد وضعیت در دیتابیس
const statusFieldMapping = {
  'imgFrontView':      'status_img_front',
  'imgBackView':       'status_img_back',
  'imgRightInnerSide': 'status_img_r_inner',
  'imgLeftInnerSide':  'status_img_l_inner',
  'imgRightSole':      'status_img_r_sole',
  'imgLeftSole':       'status_img_l_sole',
  'imgShoeInsole':     'status_img_shoe_insole',
  'imgTopView':        'status_img_top_view',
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
  imgShoeInsole: '',
  imgTopView: '',
  description: '',
  attachmentFile: null,
  attachmentAudio: null,
  attachmentVideo: null,
  deliveryAddressId: null,
  // فیلدهای کارشناسی
  status_img_front: 'Pending',
  status_img_back: 'Pending',
  status_img_r_inner: 'Pending',
  status_img_l_inner: 'Pending',
  status_img_r_sole: 'Pending',
  status_img_l_sole: 'Pending',
  status_img_shoe_insole: 'Pending',
  status_img_top_view: 'Pending',
  expert_notes: ''
});

const form = reactive(initialFormState());

// ── Delivery Addresses ────────────────────────────────────
const customerAddresses = ref([]);

const fetchCustomerAddresses = async () => {
  if (currentUserRole.value === 'Expert' || currentUserRole.value === 'Admin') return;
  try {
    const token = localStorage.getItem('token');
    const res = await api.get('/address', { headers: { Authorization: `Bearer ${token}` } });
    customerAddresses.value = res.data || [];
  } catch { customerAddresses.value = []; }
};
// ─────────────────────────────────────────────────────────

// ── Draft Order ──────────────────────────────────────────
// آی‌دی پیش‌نویس سفارش جدید (بلافاصله پس از باز کردن دیالوگ ساخته می‌شود)
const draftOrderId = ref(null);
const draftCreating = ref(false);
// اگر کاربر حداقل یک‌بار «ذخیره پیش‌نویس» را زده باشد، هنگام بستن دیالوگ پاک نمی‌شود
const draftSaved = ref(false);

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
  fsZoom.value = 1; fsPanX.value = 0; fsPanY.value = 0;
};

function closeFsViewer() { fullscreenImage.value = null }

// فوکوس خودکار برای ESC key
watch(fullscreenImage, async (val) => {
  if (!val) return
  await nextTick()
  document.querySelector('.od-fullscreen')?.focus()
})

function _fsApplyZoom(factor, originX = 0, originY = 0) {
  const newZoom = Math.max(0.5, Math.min(12, fsZoom.value * factor))
  // زوم به سمت نقطه مکان‌نما (originX/Y نسبت به مرکز viewport)
  fsPanX.value = originX - (originX - fsPanX.value) * (newZoom / fsZoom.value)
  fsPanY.value = originY - (originY - fsPanY.value) * (newZoom / fsZoom.value)
  fsZoom.value = newZoom
}

function onFsWheel(e) {
  const rect = e.currentTarget.getBoundingClientRect()
  const ox = e.clientX - rect.left - rect.width  / 2
  const oy = e.clientY - rect.top  - rect.height / 2
  _fsApplyZoom(e.deltaY < 0 ? 1.14 : 0.88, ox, oy)
}

function fsZoomIn()  { _fsApplyZoom(1.25) }
function fsZoomOut() { _fsApplyZoom(0.8)  }
function fsFit()     { fsZoom.value = 1; fsPanX.value = 0; fsPanY.value = 0 }

function onFsMouseDown(e) {
  if (e.button !== 0) return
  fsDragging.value = true
  _fsDragStartX = e.clientX; _fsDragStartY = e.clientY
  _fsPanStartX  = fsPanX.value; _fsPanStartY = fsPanY.value
}
function onFsMouseMove(e) {
  if (!fsDragging.value) return
  fsPanX.value = _fsPanStartX + (e.clientX - _fsDragStartX)
  fsPanY.value = _fsPanStartY + (e.clientY - _fsDragStartY)
}
function onFsMouseUp() { fsDragging.value = false }

// ── Touch (pinch + pan) ───────────────────────────────────────────────────
function _getTouchDist(t) {
  return Math.hypot(t[1].clientX - t[0].clientX, t[1].clientY - t[0].clientY)
}
function onFsTouchStart(e) {
  if (e.touches.length === 2) {
    _fsTouchDist = _getTouchDist(e.touches)
    _fsTouchPanX = fsPanX.value; _fsTouchPanY = fsPanY.value
  } else if (e.touches.length === 1) {
    _fsTouchStartX = e.touches[0].clientX; _fsTouchStartY = e.touches[0].clientY
    _fsTouchPanX   = fsPanX.value;         _fsTouchPanY   = fsPanY.value
  }
}
function onFsTouchMove(e) {
  if (e.touches.length === 2) {
    const d = _getTouchDist(e.touches)
    if (_fsTouchDist > 0) _fsApplyZoom(d / _fsTouchDist)
    _fsTouchDist = d
  } else if (e.touches.length === 1) {
    fsPanX.value = _fsTouchPanX + (e.touches[0].clientX - _fsTouchStartX)
    fsPanY.value = _fsTouchPanY + (e.touches[0].clientY - _fsTouchStartY)
  }
}
function onFsTouchEnd(e) {
  if (e.touches.length < 2) _fsTouchDist = 0
}

// ================= منطق کارشناس (وضعیت عکس‌ها) =================
const isImageApproved = (slotKey) => form[statusFieldMapping[slotKey]] === 'Approved';
const isImageRejected = (slotKey) => form[statusFieldMapping[slotKey]] === 'Rejected';

// تایید نهایی فقط وقتی همه ۸ عکس Approved باشند ممکن است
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

// همه ۸ عکس موجود باشند → دکمه ثبت سفارش فعال می‌شود
const canFinalize = computed(() =>
  photoSlots.every(slot => !!form[slot.key])
);

// آیا این وضعیت نیاز به کارشناسی دارد؟ (برای نمایش دکمه‌های expert)
const isExpertReviewable = computed(() =>
  ['Pending', 'UnderExpertise', 'ReReview', 'RevisionRequired'].includes(currentOrderStatus.value) ||
  !currentOrderStatus.value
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
  const prevStatus = form[dbField];

  // Optimistic Update: فوری نمایش بده
  form[dbField] = newStatus;
  imageStatusLoading[slotKey] = true;

  try {
    const res = await api.post(`/Order/expert/${props.orderId}/images`, {
      imageField: dbField,
      status: newStatus
    });
    // وضعیت سفارش را از پاسخ سرور sync کن
    if (res.data?.newOrderStatus) {
      currentOrderStatus.value = res.data.newOrderStatus;
    }
    toast.add({ severity: 'success', summary: 'ذخیره شد', detail: 'وضعیت تصویر ثبت شد.', life: 2000 });
  } catch (error) {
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
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 960 } },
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

  // ── resize قبل از encode: حداکثر 1280px عرض ──────────────────
  // کیفیت کافی برای اندازه‌گیری و بررسی کارشناس — حجم فایل ~400KB به‌جای ~3MB
  const MAX_W = 1280;
  const scale = video.videoWidth > MAX_W ? MAX_W / video.videoWidth : 1;
  canvas.width  = Math.round(video.videoWidth  * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  photoUploading.value = true;
  canvas.toBlob(async (blob) => {
    if (!blob) { photoUploading.value = false; return; }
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
      photoUploading.value = false;
      stopCamera();
    }
  }, 'image/jpeg', 0.78);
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

// اعتبارسنجی پیش از ثبت نهایی (همه ۸ عکس + قد + وزن)
const validateBeforeFinalize = () => {
  const missing = [];
  if (!form.height || form.height <= 0) missing.push('قد');
  if (!form.weight || form.weight <= 0) missing.push('وزن');

  const imageLabels = {
    imgFrontView:      'نمای روبرو',
    imgBackView:       'نمای پشت',
    imgRightInnerSide: 'جانبی داخلی راست',
    imgLeftInnerSide:  'جانبی داخلی چپ',
    imgRightSole:      'کف پای راست',
    imgLeftSole:       'کف پای چپ',
    imgShoeInsole:     'کفی کفش فعلی',
    imgTopView:        'عکس از بالا',
  };
  Object.entries(imageLabels).forEach(([key, label]) => {
    if (!form[key]) missing.push(label);
  });

  return missing;
};

// ── ذخیره پیش‌نویس بدون ثبت نهایی ─────────────────────────────────────────
const saveDraftTemp = async () => {
  const id = draftOrderId.value || (currentOrderStatus.value === 'Draft' ? props.orderId : null);
  if (!id) return;
  loading.value = true;
  try {
    await api.put(`/order/update-draft/${id}`, { ...form });
    // مارک کن که draft ذخیره شده — دیالوگ بعداً آن را پاک نکند
    draftSaved.value = true;
    // داشبورد را رفرش کن تا سفارش در لیست ظاهر شود
    emit('saved');
    toast.add({ severity: 'info', summary: 'ذخیره شد', detail: 'پیش‌نویس سفارش ذخیره شد.', life: 3000 });
  } catch {
    toast.add({ severity: 'error', summary: 'خطا', detail: 'خطا در ذخیره پیش‌نویس.', life: 4000 });
  } finally {
    loading.value = false;
  }
};

// ── ثبت نهایی سفارش (Draft → Pending) ──────────────────────────────────────
const finalizeDraft = async () => {
  const id = draftOrderId.value || (currentOrderStatus.value === 'Draft' ? props.orderId : null);
  if (!id) return;

  const missing = validateBeforeFinalize();
  if (missing.length > 0) {
    toast.add({ severity: 'warn', summary: 'اطلاعات ناقص',
      detail: `موارد زیر را تکمیل کنید: ${missing.join('، ')}`, life: 5000 });
    return;
  }

  loading.value = true;
  try {
    await api.put(`/order/update-draft/${id}`, { ...form });
    await api.post(`/order/finalize/${id}`);
    if (draftOrderId.value) draftOrderId.value = null;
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

// ── ارسال مجدد عکس‌های ریجکت‌شده (ReturnedToCustomer → ReReview) ───────────
const resubmitRejected = async () => {
  loading.value = true;
  try {
    const res = await api.put(`/order/${activeOrderId.value}/resubmit-rejected`, { ...form });
    const newStatus = res.data?.newStatus;
    currentOrderStatus.value = newStatus || 'ReReview';
    const isComplete = newStatus !== 'ReturnedToCustomer';
    toast.add({
      severity: isComplete ? 'success' : 'warn',
      summary: 'ارسال شد',
      detail: res.data?.message || 'عکس‌های جدید ارسال شد.',
      life: 4000,
    });
    emit('saved');
    if (isComplete) emit('update:visible', false);
  } catch (err) {
    const msg = err.response?.data?.message || err.response?.data || 'خطا در ارسال عکس‌ها.';
    toast.add({ severity: 'error', summary: 'خطا', detail: msg, life: 4000 });
  } finally {
    loading.value = false;
  }
};

// ── ثبت اصلی فرم (برای RevisionRequired قدیمی) ──────────────────────────────
const saveOrder = async () => {
  if (props.isExpert) return;

  // پیش‌نویس → از دکمه‌های اختصاصی استفاده می‌شود
  if (draftOrderId.value || currentOrderStatus.value === 'Draft') {
    await finalizeDraft();
    return;
  }

  // عودت به مشتری → ارسال مجدد عکس‌های ریجکت‌شده
  if (currentOrderStatus.value === 'ReturnedToCustomer') {
    await resubmitRejected();
    return;
  }

  // RevisionRequired (workflow قدیمی) → ثبت مجدد
  if (props.isEdit || props.orderId) {
    loading.value = true;
    try {
      await api.put(`/order/re-submit/${props.orderId}`, { ...form, id: props.orderId });
      toast.add({ severity: 'success', summary: 'بروزرسانی', detail: 'سفارش ویرایش و ثبت مجدد شد.', life: 3000 });
      emit('saved');
      emit('update:visible', false);
    } catch {
      toast.add({ severity: 'error', summary: 'خطا', detail: 'مشکلی در سیستم رخ داده است.', life: 4000 });
    } finally {
      loading.value = false;
    }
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
    form.imgShoeInsole = getFileUrl(orderData.imgShoeInsole ?? orderData.img_shoe_insole);
    form.imgTopView = getFileUrl(orderData.imgTopView ?? orderData.img_top_view);

    // ۳. بارگذاری مستندات و فایل‌های ضمیمه ارزیابی
    form.attachmentFile = getFileUrl(orderData.attachmentFile ?? orderData.attachment_file);
    form.attachmentAudio = getFileUrl(orderData.attachmentAudio ?? orderData.attachment_audio);
    form.attachmentVideo = getFileUrl(orderData.attachmentVideo ?? orderData.attachment_video);

    // ۴. وضعیت‌های بررسی تصاویر (هر دو فرمت snake_case و camelCase پشتیبانی می‌شود)
    form.status_img_front  = orderData.status_img_front  ?? orderData.statusImgFront  ?? 'Pending';
    form.status_img_back   = orderData.status_img_back   ?? orderData.statusImgBack   ?? 'Pending';
    form.status_img_r_inner = orderData.status_img_r_inner ?? orderData.statusImgRInner ?? 'Pending';
    form.status_img_l_inner = orderData.status_img_l_inner ?? orderData.statusImgLInner ?? 'Pending';
    form.status_img_r_sole      = orderData.status_img_r_sole       ?? orderData.statusImgRSole      ?? 'Pending';
    form.status_img_l_sole      = orderData.status_img_l_sole       ?? orderData.statusImgLSole      ?? 'Pending';
    form.status_img_shoe_insole = orderData.status_img_shoe_insole  ?? orderData.statusImgShoeInsole ?? 'Pending';
    form.status_img_top_view    = orderData.status_img_top_view     ?? orderData.statusImgTopView    ?? 'Pending';
    form.expert_notes = orderData.expertNotes ?? orderData.expert_notes ?? '';
    form.deliveryAddressId = orderData.deliveryAddressId ?? orderData.delivery_address_id ?? null;

    currentOrderStatus.value =
      orderData.currentStatus   ??
      orderData.CurrentStatus   ??
      orderData.status          ??
      orderData.Status          ??
      null;

    console.log('[OrderDialog] orderData keys:', Object.keys(orderData));
    console.log('[OrderDialog] currentOrderStatus =', currentOrderStatus.value);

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
    // ریست فلگ برای هر بار باز کردن دیالوگ
    draftSaved.value = false;
    fetchCustomerAddresses();
    if (props.isEdit || props.isExpert || props.orderId) {
      loadOrder();
    } else {
      resetForm();
      await createDraft();
    }
  } else {
    showChat.value = false;
    workshopInfo.value = null;
    // فقط draft‌هایی که کاربر هیچ‌وقت ذخیره نکرده را پاک کن
    if (draftOrderId.value && !draftSaved.value) {
      await deleteDraft();
    }
    // ریست شناسه draft برای دفعه بعد
    draftOrderId.value = null;
    draftSaved.value = false;
  }
});
</script>

<style scoped>
/* ══ Base ═══════════════════════════════════════════════ */
*, *::before, *::after { box-sizing: border-box; }

:deep(.od-dialog .p-dialog-header) {
  background: #0f172a !important;
  padding: 0 !important;
  border-radius: 16px 16px 0 0 !important;
}
:deep(.od-dialog .p-dialog-content) {
  padding: 0 !important;
  background: #f1f5f9 !important;
  overflow-y: auto !important;
  max-height: 85dvh !important;
}
:deep(.od-dialog .p-dialog-footer) { display: none; }
:deep(.od-dialog) {
  border-radius: 16px !important;
  overflow: hidden !important;
  font-family: 'Vazirmatn', sans-serif !important;
}

/* ══ Header ══════════════════════════════════════════════ */
.od-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.4rem;
  direction: rtl;
  width: 100%;
}
.od-header-left { display: flex; align-items: center; gap: 12px; }
.od-header-icon {
  width: 42px; height: 42px; border-radius: 12px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1.1rem;
}
.od-header-meta { display: flex; flex-direction: column; }
.od-header-title { font-size: 1rem; font-weight: 700; color: #f8fafc; }
.od-header-sub   { font-size: 0.72rem; color: #64748b; margin-top: 1px; }

.od-header-right { display: flex; align-items: center; }
.od-draft-chip {
  display: flex; align-items: center; gap: 6px;
  background: #fef3c7; color: #92400e;
  border: 1px solid #fcd34d;
  border-radius: 20px; padding: 4px 12px;
  font-size: 0.8rem; font-weight: 600;
}
.od-draft-chip.returned {
  background: #fff7ed; color: #7c2d12;
  border-color: #fdba74;
}
.od-code-chip {
  display: flex; flex-direction: column; align-items: flex-end;
  background: #1e293b; border: 1px solid #334155;
  border-radius: 10px; padding: 6px 12px;
}
.od-code-label { font-size: 0.68rem; color: #64748b; }
.od-code-value {
  font-family: 'Courier New', monospace;
  font-size: 0.85rem; font-weight: 700;
  color: #a5b4fc; letter-spacing: 1px;
}

/* ══ Camera ══════════════════════════════════════════════ */
.od-camera {
  position: relative;
  width: 100%; height: 65vh;
  background: #000;
}
.od-video { width: 100%; height: 100%; object-fit: cover; display: block; }
.od-camera-overlay {
  position: absolute; inset: 0;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  pointer-events: none;
}
.od-overlay-img { max-width: 75%; max-height: 75%; opacity: 0.55; }
.od-overlay-label {
  margin-top: 16px;
  background: rgba(0,0,0,0.65); color: #fff;
  padding: 6px 18px; border-radius: 20px;
  font-size: 0.9rem; font-weight: 700;
  font-family: 'Vazirmatn', sans-serif;
}
.od-camera-bar {
  position: absolute; bottom: 24px; left: 0; right: 0;
  display: flex; justify-content: center; align-items: center; gap: 20px;
}
.od-cam-btn {
  border: none; cursor: pointer; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.1rem; transition: transform 0.15s;
}
.od-cam-btn:hover { transform: scale(1.1); }
.od-cam-cancel  { width: 52px; height: 52px; background: rgba(239,68,68,0.9); color: #fff; }
.od-cam-capture { width: 72px; height: 72px; background: rgba(99,102,241,0.95); color: #fff; font-size: 1.4rem; }
.od-cam-capture:disabled { opacity: 0.4; cursor: not-allowed; }

/* ── Upload overlay ── */
.od-upload-overlay {
  position: absolute; inset: 0; z-index: 20;
  display: flex; align-items: center; justify-content: center;
  background: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
.od-upload-card {
  display: flex; flex-direction: column; align-items: center; gap: 14px;
  padding: 36px 48px;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(99,102,241,0.35);
  border-radius: 20px;
  box-shadow: 0 8px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(99,102,241,0.15);
}
/* حلقه اسپینر CSS */
.od-upload-ring {
  position: relative; width: 72px; height: 72px;
}
.od-upload-spinner {
  position: absolute; inset: 0;
  border-radius: 50%;
  border: 4px solid rgba(99,102,241,0.15);
  border-top-color: #6366f1;
  border-right-color: #8b5cf6;
  animation: od-ring-spin 0.9s linear infinite;
}
@keyframes od-ring-spin {
  to { transform: rotate(360deg); }
}
.od-upload-icon {
  position: absolute; inset: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.55rem; color: #a5b4fc;
  animation: od-icon-pulse 1.6s ease-in-out infinite;
}
@keyframes od-icon-pulse {
  0%, 100% { opacity: 1;   transform: scale(1);    }
  50%       { opacity: 0.6; transform: scale(0.88); }
}
.od-upload-title {
  font-size: 1rem; font-weight: 700;
  color: #e2e8f0; font-family: 'Vazirmatn', sans-serif;
  letter-spacing: 0.01em;
}
.od-upload-sub {
  font-size: 0.78rem; color: #64748b;
  font-family: 'Vazirmatn', sans-serif;
  margin-top: -8px;
}
/* نقاط متحرک */
.od-upload-dots {
  display: flex; gap: 6px; align-items: center;
}
.od-upload-dots span {
  width: 7px; height: 7px; border-radius: 50%;
  background: #6366f1;
  animation: od-dot-bounce 1.2s ease-in-out infinite;
}
.od-upload-dots span:nth-child(2) { animation-delay: 0.2s; background: #8b5cf6; }
.od-upload-dots span:nth-child(3) { animation-delay: 0.4s; background: #a78bfa; }
@keyframes od-dot-bounce {
  0%, 80%, 100% { transform: scale(0.7); opacity: 0.5; }
  40%            { transform: scale(1);   opacity: 1; }
}

/* ── Transition ── */
.od-upload-fade-enter-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.od-upload-fade-leave-active { transition: opacity 0.25s ease, transform 0.25s ease; }
.od-upload-fade-enter-from  { opacity: 0; transform: scale(0.94); }
.od-upload-fade-leave-to    { opacity: 0; transform: scale(0.96); }

/* ══ Form ════════════════════════════════════════════════ */
.od-form {
  display: flex; flex-direction: column;
  gap: 0;
  font-family: 'Vazirmatn', sans-serif;
  direction: rtl;
  background: #f1f5f9;
  padding: 1.2rem;
  gap: 1rem;
}

/* ── Section card ─────────────────────────────────────── */
.od-section {
  background: #fff;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}

.od-section-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0.9rem 1.2rem;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}
.od-section-icon {
  width: 34px; height: 34px; border-radius: 9px;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.9rem; color: #fff; flex-shrink: 0;
}
.od-section-icon.blue   { background: linear-gradient(135deg, #3b82f6, #2563eb); }
.od-section-icon.violet { background: linear-gradient(135deg, #8b5cf6, #6d28d9); }
.od-section-icon.teal   { background: linear-gradient(135deg, #14b8a6, #0d9488); }
.od-section-icon.indigo { background: linear-gradient(135deg, #6366f1, #4f46e5); }
.od-section-icon.orange { background: linear-gradient(135deg, #f59e0b, #d97706); }

.od-section-title {
  font-size: 0.92rem; font-weight: 700; color: #0f172a;
}
.od-section-hint  { font-size: 0.75rem; color: #94a3b8; margin-right: auto; }
.od-section-badge {
  font-size: 0.72rem; font-weight: 600;
  padding: 3px 10px; border-radius: 20px;
  margin-right: auto;
}
.od-section-badge.editable { background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; }
.od-section-badge.locked   { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; display:flex; align-items:center; gap:4px; }

.od-progress-pill {
  display: flex; align-items: center; gap: 6px;
  font-size: 0.78rem; font-weight: 700;
  background: #f0fdf4; color: #15803d;
  border: 1px solid #bbf7d0;
  border-radius: 20px; padding: 3px 12px;
  margin-right: auto;
}

.od-section-body { padding: 1.1rem 1.2rem; }
.od-disabled { opacity: 0.65; pointer-events: none; }

/* ── Patient section ─────────────────────────────────── */
.od-self-toggle { margin-bottom: 1rem; display: flex; align-items: center; gap: 8px; }
.od-toggle-label {
  display: flex; align-items: center; gap: 10px;
  font-size: 0.9rem; font-weight: 600; color: #334155;
  cursor: pointer;
}

/* ── Field info icon ── */
.od-field-info {
  color: #94a3b8;
  font-size: 14px;
  cursor: pointer;
  flex-shrink: 0;
  transition: color .15s;
}
.od-field-info:hover { color: #6366f1; }
.od-field-info.sm { font-size: 12px; }
.od-label { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.od-measure-unit { display: flex; align-items: center; gap: 4px; }

.od-fields-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}
@media (max-width: 600px) { .od-fields-grid { grid-template-columns: 1fr; } }

.od-field { display: flex; flex-direction: column; gap: 6px; }
.od-label { font-size: 0.8rem; font-weight: 600; color: #64748b; }
.od-required { color: #ef4444; margin-right: 2px; }
.od-input { width: 100% !important; font-family: 'Vazirmatn', sans-serif !important; }

.od-physical-row { display: flex; gap: 10px; }
.od-measure-box {
  flex: 1;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 8px 12px;
  display: flex; flex-direction: column; gap: 4px;
  transition: border-color 0.2s;
}
.od-measure-box:focus-within { border-color: #6366f1; }
.od-measure-unit { font-size: 0.72rem; font-weight: 700; color: #94a3b8; }
.od-number { border: none !important; background: transparent !important; padding: 0 !important; }
:deep(.od-number .p-inputnumber-input) {
  border: none !important; background: transparent !important;
  font-family: 'Vazirmatn', sans-serif !important;
  font-size: 1.1rem !important; font-weight: 700 !important;
  color: #0f172a !important; padding: 0 !important;
}

/* ── Workshop card ───────────────────────────────────── */
.od-workshop-card {
  display: flex; align-items: center; flex-wrap: wrap; gap: 10px 14px;
  margin: 0.8rem 1.2rem 0;
  padding: 10px 14px;
  background: linear-gradient(135deg, #f5f3ff, #ede9fe);
  border: 1.5px solid #c4b5fd; border-radius: 10px;
}
.od-workshop-avatar {
  width: 36px; height: 36px; border-radius: 50%;
  background: #7c3aed; color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.95rem; flex-shrink: 0;
}
.od-workshop-info { display: flex; flex-direction: column; }
.od-workshop-name { font-size: 0.88rem; font-weight: 700; color: #1e1b4b; }
.od-workshop-phone {
  font-size: 0.82rem; color: #6d28d9; direction: ltr;
  text-decoration: none; letter-spacing: 0.5px;
}
.od-workshop-phone:hover { text-decoration: underline; }

/* ── Locked banner ──────────────────────────────────── */
.od-locked-banner {
  display: flex; align-items: center; gap: 10px;
  margin: 0.8rem 1.2rem 0;
  padding: 10px 14px;
  background: #fefce8; border: 1px solid #fde047;
  border-radius: 8px; color: #713f12;
  font-size: 0.84rem;
}
.od-locked-banner i { color: #ca8a04; flex-shrink: 0; }

/* ── Photo grid ─────────────────────────────────────── */
.od-photo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding: 1rem 1.2rem;
}
@media (max-width: 640px) { .od-photo-grid { grid-template-columns: repeat(2, 1fr); } }

.od-photo-locked .od-photo-card { opacity: 0.9; }

.od-photo-card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
  background: #f8fafc;
}

.od-photo-head {
  display: flex; justify-content: space-between; align-items: center;
  background: #0f172a;
  padding: 7px 10px;
  font-size: 0.75rem; font-weight: 700; color: #cbd5e1;
  font-family: 'Vazirmatn', sans-serif;
}
.od-img-status {
  font-size: 0.68rem; font-weight: 700;
  padding: 2px 8px; border-radius: 10px;
  display: flex; align-items: center; gap: 3px;
}
.od-img-status.approved { background: #14532d; color: #86efac; }
.od-img-status.rejected { background: #7f1d1d; color: #fca5a5; }

.od-photo-body {
  position: relative;
  height: 160px;
  overflow: hidden;
}
.od-photo-body.expert { height: 200px; flex-direction: column; display: flex; }
.od-photo-body.customer.clickable { cursor: pointer; }
.od-photo-body.customer.clickable:hover .od-photo-empty { background: #ede9fe; color: #7c3aed; }

.od-photo-frame {
  flex: 1; position: relative; overflow: hidden; min-height: 0;
}
.od-photo-frame.dimmed .od-photo-img { opacity: 0.45; }

.od-photo-img {
  position: absolute; inset: 0;
  width: 100%; height: 100%; object-fit: cover;
  display: block;
}
.od-status-overlay {
  position: absolute; inset: 0;
  width: 100%; height: 100%; object-fit: contain;
  pointer-events: none; z-index: 10; padding: 10px;
  filter: drop-shadow(0 2px 8px rgba(0,0,0,0.4));
}

.od-photo-empty {
  height: 100%;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 6px; color: #94a3b8;
  font-size: 0.78rem; transition: all 0.2s;
}
.od-photo-empty .pi { font-size: 1.6rem; }

.od-photo-actions {
  position: absolute; bottom: 6px; left: 6px;
  display: flex; gap: 5px; z-index: 20;
}
.od-pact-btn {
  width: 30px; height: 30px; border-radius: 50%; border: none;
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  font-size: 0.8rem; transition: transform 0.15s;
  backdrop-filter: blur(4px);
}
.od-pact-btn:hover { transform: scale(1.1); }
.od-pact-btn.view { background: rgba(59,130,246,0.85); color: #fff; }
.od-pact-btn.del  { background: rgba(239,68,68,0.85); color: #fff; }

.od-approved-lock {
  position: absolute; top: 6px; right: 6px; z-index: 20;
  width: 26px; height: 26px; border-radius: 50%;
  background: rgba(34,197,94,0.9); color: #fff;
  display: flex; align-items: center; justify-content: center; font-size: 11px;
}

/* Expert bar */
.od-expert-bar {
  flex-shrink: 0;
  background: #0f172a; border-top: 1px solid #1e293b;
  padding: 7px 10px;
  display: flex; justify-content: space-between; align-items: center; gap: 6px;
}
.od-ebar-btn {
  width: 28px; height: 28px; border-radius: 50%; border: none;
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  font-size: 0.78rem; transition: transform 0.15s;
}
.od-ebar-btn.view    { background: rgba(59,130,246,0.85); color: #fff; }
.od-ebar-btn.measure { background: rgba(245,158,11,0.85); color: #fff; }
.od-ebar-btn:hover { transform: scale(1.1); }

/* ── Media section ──────────────────────────────────── */
.od-media-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding: 1rem 1.2rem;
}
@media (max-width: 640px) { .od-media-grid { grid-template-columns: 1fr; } }

.od-media-card {
  display: flex; align-items: flex-start; gap: 12px;
  background: #f8fafc; border: 1.5px solid #e2e8f0;
  border-radius: 12px; padding: 14px;
  transition: border-color 0.2s;
}
.od-media-card:hover { border-color: #c7d2fe; }

.od-media-icon {
  width: 40px; height: 40px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.1rem; color: #fff; flex-shrink: 0;
}
.od-media-icon.file      { background: linear-gradient(135deg, #ef4444, #dc2626); }
.od-media-icon.audio     { background: linear-gradient(135deg, #8b5cf6, #6d28d9); }
.od-media-icon.recording { background: linear-gradient(135deg, #ef4444, #b91c1c); animation: pulse-rec 1s infinite; }
.od-media-icon.video     { background: linear-gradient(135deg, #0ea5e9, #0284c7); }

@keyframes pulse-rec {
  0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.4); }
  50%       { box-shadow: 0 0 0 8px rgba(239,68,68,0); }
}

.od-media-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.od-media-title { font-size: 0.82rem; font-weight: 700; color: #334155; }
.od-media-actions { display: flex; flex-direction: column; gap: 6px; }
.od-media-empty { font-size: 0.78rem; color: #94a3b8; font-style: italic; }

.od-media-btns { display: flex; gap: 6px; }
.od-mact-btn {
  width: 32px; height: 32px; border-radius: 8px; border: none;
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  font-size: 0.85rem; transition: all 0.18s;
}
.od-mact-btn.blue { background: #eff6ff; color: #2563eb; }
.od-mact-btn.blue:hover { background: #2563eb; color: #fff; }
.od-mact-btn.red  { background: #fef2f2; color: #dc2626; }
.od-mact-btn.red:hover  { background: #dc2626; color: #fff; }

.od-record-btn {
  display: flex; align-items: center; gap: 6px;
  padding: 6px 12px; border-radius: 8px; border: 1.5px solid #e2e8f0;
  background: #f8fafc; color: #334155;
  font-family: 'Vazirmatn', sans-serif; font-size: 0.8rem; font-weight: 600;
  cursor: pointer; transition: all 0.2s; white-space: nowrap;
}
.od-record-btn.active { background: #fef2f2; border-color: #fecaca; color: #dc2626; }
.od-record-btn:hover:not(.active) { border-color: #a5b4fc; background: #eef2ff; color: #4338ca; }

:deep(.od-file-btn .p-button) {
  font-family: 'Vazirmatn', sans-serif !important;
  font-size: 0.8rem !important;
  padding: 0.4rem 0.8rem !important;
  border-radius: 8px !important;
}
:deep(.hide-native-label .p-fileupload-basic-contents span:last-child) { display: none !important; }

.od-audio-row {
  display: flex; align-items: center; gap: 8px;
  min-width: 0;
}
.od-audio-player {
  height: 36px; flex: 1; min-width: 0;
  border-radius: 6px; background: #f1f5f9;
  display: block; width: 100%;
}

/* ── Delivery address section ───────────────────────── */
.od-addr-body { padding: 1rem 1.2rem; }
.od-addr-empty {
  display: flex; align-items: center; gap: 10px;
  color: #94a3b8; font-size: 0.84rem; padding: 0.4rem 0;
}
.od-addr-empty .pi { font-size: 1.1rem; flex-shrink: 0; }
.od-addr-list { display: flex; flex-direction: column; gap: 8px; }
.od-addr-card {
  display: flex; align-items: flex-start; gap: 12px;
  padding: 11px 14px;
  border: 1.5px solid #e2e8f0; border-radius: 10px;
  background: #f8fafc; cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
  user-select: none;
}
.od-addr-card:hover { border-color: #a5b4fc; background: #eef2ff; }
.od-addr-card.selected { border-color: #6366f1; background: #eef2ff; }
.od-addr-radio { margin-top: 3px; flex-shrink: 0; accent-color: #6366f1; cursor: pointer; }
.od-addr-info { display: flex; flex-direction: column; gap: 3px; }
.od-addr-title { font-size: 0.88rem; font-weight: 700; color: #0f172a; }
.od-addr-recipient { font-size: 0.8rem; color: #6366f1; }
.od-addr-text { font-size: 0.78rem; color: #64748b; line-height: 1.5; }

/* ── Expert section ─────────────────────────────────── */
.od-expert-section { background: #0f172a; border-color: #1e293b; }
.od-expert-section .od-section-head {
  background: #1e293b; border-bottom-color: #334155;
}
.od-expert-section .od-section-title { color: #e2e8f0; }
.od-expert-section .od-section-body  { padding: 1rem 1.2rem; }
.od-expert-section .od-label { color: #94a3b8; }

.od-textarea {
  width: 100% !important;
  font-family: 'Vazirmatn', sans-serif !important;
  direction: rtl;
  resize: vertical;
  border-radius: 8px !important;
}

/* ── Footer ─────────────────────────────────────────── */
.od-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 1rem 1.2rem;
  background: #fff;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}

.od-footer-actions {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
}

.od-btn-cancel {
  display: flex; align-items: center; gap: 6px;
  padding: 0.55rem 1.1rem; border-radius: 9px;
  border: 1.5px solid #e2e8f0; background: #f8fafc;
  color: #64748b; font-family: 'Vazirmatn', sans-serif;
  font-size: 0.88rem; font-weight: 600; cursor: pointer;
  transition: all 0.2s;
}
.od-btn-cancel:hover { border-color: #cbd5e1; background: #f1f5f9; color: #334155; }

/* دکمه ذخیره پیش‌نویس */
.od-btn-draft {
  display: flex; align-items: center; gap: 8px;
  padding: 0.65rem 1.2rem; border-radius: 10px;
  border: 2px solid #cbd5e1;
  background: #f8fafc; color: #475569;
  font-family: 'Vazirmatn', sans-serif;
  font-size: 0.9rem; font-weight: 700; cursor: pointer;
  transition: all 0.2s;
}
.od-btn-draft:hover:not(:disabled) { border-color: #94a3b8; background: #f1f5f9; color: #1e293b; }
.od-btn-draft:disabled { opacity: 0.5; cursor: not-allowed; }

.od-btn-submit {
  display: flex; align-items: center; gap: 8px;
  padding: 0.65rem 1.4rem; border-radius: 10px; border: none;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff; font-family: 'Vazirmatn', sans-serif;
  font-size: 0.9rem; font-weight: 700; cursor: pointer;
  box-shadow: 0 4px 14px rgba(99,102,241,0.35);
  transition: all 0.2s;
}
.od-btn-submit:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(99,102,241,0.45); }
.od-btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
/* دکمه ارسال مجدد (نارنجی) */
.od-btn-submit.warning {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  box-shadow: 0 4px 14px rgba(245,158,11,0.35);
}
.od-btn-submit.warning:hover:not(:disabled) { box-shadow: 0 6px 20px rgba(245,158,11,0.45); }

/* Status chips */
.od-status-chip {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 0.82rem; font-weight: 700;
  padding: 5px 14px; border-radius: 20px;
  white-space: nowrap;
}
.od-status-chip.green  { background: #d1fae5; color: #065f46; border: 1px solid #6ee7b7; }
.od-status-chip.violet { background: #ede9fe; color: #5b21b6; border: 1px solid #c4b5fd; }
.od-status-chip.amber  { background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; }
.od-status-chip.orange { background: #ffedd5; color: #7c2d12; border: 1px solid #fdba74; }
.od-status-chip.blue   { background: #dbeafe; color: #1e3a5f; border: 1px solid #93c5fd; }
.od-status-chip.indigo { background: #e0e7ff; color: #3730a3; border: 1px solid #a5b4fc; }
.od-status-chip.teal   { background: #ccfbf1; color: #0f5f52; border: 1px solid #5eead4; }

/* ── Chat FAB ───────────────────────────────────────── */
.od-chat-fab {
  position: absolute;
  bottom: 80px;
  left: 20px;
}
.od-fab-btn {
  width: 46px; height: 46px; border-radius: 50%; border: none;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff; font-size: 1rem; cursor: pointer;
  box-shadow: 0 4px 14px rgba(99,102,241,0.4);
  display: flex; align-items: center; justify-content: center;
  transition: all 0.2s;
}
.od-fab-btn:hover { transform: scale(1.08); }
.od-fab-btn.active { background: linear-gradient(135deg, #ef4444, #dc2626); }

/* ── Floating chat ──────────────────────────────────── */
.od-chat-wrap {
  position: fixed;
  bottom: 80px; left: 24px;
  width: 360px; height: 500px;
  z-index: 11000;
}
.od-chat-card {
  background: #111827; border: 1px solid #374151;
  border-radius: 16px; height: 100%;
  display: flex; flex-direction: column; overflow: hidden;
  box-shadow: 0 20px 60px rgba(0,0,0,0.4);
}
.od-chat-head {
  background: #1e293b; border-bottom: 1px solid #374151;
  padding: 10px 12px;
  display: flex; justify-content: space-between; align-items: center;
  border-radius: 16px 16px 0 0;
}
.od-chat-title { font-size: 0.82rem; color: #93c5fd; font-family: 'Vazirmatn', sans-serif; }
.od-chat-close {
  width: 26px; height: 26px; border-radius: 50%; border: none;
  background: rgba(255,255,255,0.1); color: #94a3b8;
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  font-size: 0.75rem; transition: background 0.15s;
}
.od-chat-close:hover { background: rgba(239,68,68,0.4); color: #fff; }

.od-chat-segment { display: flex; flex-direction: column; gap: 4px; }
.od-seg-btn :deep(.p-button) { padding: 4px 10px !important; font-size: 10px !important; }
.od-seg-btn :deep(.p-button.p-disabled) { opacity: 0.45; cursor: not-allowed; }
.od-seg-hint {
  font-size: 10px; color: #94a3b8;
  display: flex; align-items: center; gap: 4px;
  font-family: 'Vazirmatn', sans-serif;
}

.od-chat-slide-enter-active, .od-chat-slide-leave-active {
  transition: all 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}
.od-chat-slide-enter-from, .od-chat-slide-leave-to {
  opacity: 0; transform: translateY(16px) scale(0.96);
}

/* ── Rebuild dialog ─────────────────────────────────── */
.od-rb-body {
  display: flex; flex-direction: column; gap: 14px;
  padding: 4px 0; font-family: 'Vazirmatn', sans-serif; direction: rtl;
}
.od-rb-warning {
  display: flex; align-items: flex-start; gap: 10px;
  padding: 12px 14px;
  background: #fef3c7; border: 1px solid #fcd34d;
  border-radius: 8px; color: #92400e; font-size: 0.84rem; line-height: 1.6;
}
.od-rb-warning i { color: #d97706; flex-shrink: 0; margin-top: 2px; }
.od-rb-field label { display: block; font-size: 0.84rem; font-weight: 600; color: #374151; margin-bottom: 8px; }

/* ══ Mobile responsive ══════════════════════════════════ */
@media (max-width: 600px) {

  /* دیالوگ تمام صفحه عمودی + اسکرول پذیر */
  :deep(.od-dialog) {
    width: 100vw !important;
    max-width: 100vw !important;
    margin: 0 !important;
    border-radius: 0 !important;
    height: 100dvh !important;
    max-height: 100dvh !important;
    display: flex !important;
    flex-direction: column !important;
  }
  :deep(.od-dialog .p-dialog-header) {
    border-radius: 0 !important;
    flex-shrink: 0 !important;
  }
  :deep(.od-dialog .p-dialog-content) {
    flex: 1 !important;
    overflow-y: auto !important;
    -webkit-overflow-scrolling: touch !important;
    max-height: none !important;
  }

  /* Header کوچکتر */
  .od-header {
    padding: 0.65rem 0.9rem;
    gap: 8px;
  }
  .od-header-icon {
    width: 34px; height: 34px; border-radius: 9px;
    font-size: 0.9rem;
  }
  .od-header-sub { display: none; }
  .od-header-title { font-size: 0.88rem; }
  .od-code-chip { padding: 4px 8px; }
  .od-code-value { font-size: 0.72rem; letter-spacing: 0; }
  .od-code-label { display: none; }

  /* Form padding */
  .od-form { padding: 0.7rem; gap: 0.7rem; }
  .od-section-head { padding: 0.65rem 0.9rem; gap: 8px; }
  .od-section-body { padding: 0.8rem 0.9rem; }
  .od-section-icon { width: 28px; height: 28px; border-radius: 7px; font-size: 0.8rem; }
  .od-section-title { font-size: 0.84rem; }
  .od-section-badge { font-size: 0.68rem; padding: 2px 8px; }

  /* Photo grid */
  .od-photo-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
    padding: 0.75rem 0.9rem;
  }
  .od-photo-body { height: 110px; }
  .od-photo-body.expert { height: 140px; }

  /* Media grid */
  .od-media-grid {
    grid-template-columns: 1fr;
    gap: 8px;
    padding: 0.75rem 0.9rem;
  }

  /* Footer */
  .od-footer {
    padding: 0.8rem 0.9rem;
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  .od-footer-actions {
    justify-content: flex-end;
  }
  .od-btn-submit { justify-content: center; }
  .od-status-chip { font-size: 0.75rem; padding: 4px 10px; }

  /* چت شناور — تمام عرض از پایین */
  .od-chat-wrap {
    bottom: 0;
    left: 0;
    right: 0;
    width: 100vw;
    height: 72dvh;
    z-index: 12000;
  }
  .od-chat-card {
    border-radius: 16px 16px 0 0;
  }
  .od-chat-fab {
    bottom: 76px;
    left: 12px;
  }

  /* Workshop card */
  .od-workshop-card {
    margin: 0.6rem 0.9rem 0;
    padding: 8px 10px;
  }

  /* Physical row */
  .od-physical-row {
    flex-direction: column;
    gap: 8px;
  }

  /* Section body workshop locked banner */
  .od-locked-banner {
    margin: 0.6rem 0.9rem 0;
    padding: 8px 10px;
    font-size: 0.8rem;
  }

  /* ── پلیر صوتی ─────────────────────────────────────── */
  /* در موبایل پلیر زیر دکمه حذف می‌رود تا عرض کافی داشته باشد */
  .od-audio-row {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
  }
  .od-audio-player {
    height: 44px;        /* حداقل ارتفاع برای نمایش کنترل‌های iOS */
    width: 100%;
    flex: none;
    min-width: 0;
    border-radius: 8px;
  }
  /* دکمه حذف در گوشه راست زیر پلیر */
  .od-audio-row > .od-mact-btn.red {
    align-self: flex-end;
  }

  /* card مستندات: icon بالای body */
  .od-media-card {
    flex-direction: column;
    gap: 8px;
  }
  .od-media-icon {
    width: 36px; height: 36px;
    border-radius: 9px;
  }
  .od-media-body {
    width: 100%;
  }
  .od-record-btn {
    width: 100%;
    justify-content: center;
  }
}

/* ══ Fullscreen viewer ══════════════════════════════════ */
.od-fullscreen {
  position: fixed; inset: 0; z-index: 9999;
  background: rgba(0,0,0,0.95);
  display: flex; flex-direction: column;
  animation: od-fade-in 0.18s ease;
  outline: none;
}
@keyframes od-fade-in { from { opacity: 0; } to { opacity: 1; } }

/* ── نوار ابزار ── */
.od-fs-toolbar {
  display: flex; align-items: center; gap: 6px;
  padding: 10px 16px;
  background: rgba(15,23,42,0.85);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid rgba(255,255,255,0.08);
  flex-shrink: 0; z-index: 10;
}
.od-fs-tb-btn {
  width: 36px; height: 36px; border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.15);
  background: rgba(255,255,255,0.08);
  color: #e2e8f0; font-size: 0.9rem; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: all 0.15s;
}
.od-fs-tb-btn:hover  { background: rgba(255,255,255,0.18); border-color: rgba(255,255,255,0.3); }
.od-fs-tb-btn.close:hover { background: rgba(239,68,68,0.6); border-color: #ef4444; }
.od-fs-zoom-pct {
  min-width: 52px; text-align: center;
  font-size: 0.82rem; font-weight: 700;
  color: #94a3b8; font-family: 'Courier New', monospace;
}
.od-fs-sep {
  width: 1px; height: 24px;
  background: rgba(255,255,255,0.12); margin: 0 4px;
}

/* ── ناحیه تصویر (پر کردن باقی‌مانده ارتفاع) ── */
.od-fs-viewport {
  flex: 1; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  position: relative;
  user-select: none; -webkit-user-select: none;
}
.od-fs-img {
  max-width: 92vw; max-height: calc(100vh - 110px);
  object-fit: contain; border-radius: 6px;
  box-shadow: 0 12px 48px rgba(0,0,0,0.7);
  transform-origin: center center;
  pointer-events: none;   /* کلیک روی عکس به viewport پاس داده می‌شود */
  will-change: transform;
}

/* ── راهنمای پایین ── */
.od-fs-hint {
  display: flex; align-items: center; justify-content: center;
  gap: 20px; padding: 7px 16px;
  background: rgba(15,23,42,0.7);
  backdrop-filter: blur(4px);
  border-top: 1px solid rgba(255,255,255,0.06);
  flex-shrink: 0;
}
.od-fs-hint span {
  font-size: 0.68rem; color: #475569;
  font-family: 'Vazirmatn', sans-serif;
}
</style>
