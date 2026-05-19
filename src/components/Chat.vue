<template>
  <div class="chat-root">

    <!-- هدر -->
    <div class="chat-header">
      <div class="chat-header-info">
        <div class="chat-avatar">
          <i class="pi pi-comments"></i>
        </div>
        <div>
          <div class="chat-title">
            گفتگو — سفارش #{{ shortId }}
          </div>
          <div class="chat-subtitle">
            {{ currentSegment === 'Customer_Expert' ? 'مشتری ↔ کارشناس' : 'کارشناس ↔ کارگاه' }}
          </div>
        </div>
      </div>
      <div class="chat-online-dot" title="آنلاین"></div>
    </div>

    <!-- ناحیه پیام‌ها -->
    <div class="chat-messages" ref="messagesContainer">
      <div v-if="loading && messages.length === 0" class="chat-loading">
        <i class="pi pi-spin pi-spinner"></i>
        <span>در حال بارگذاری...</span>
      </div>

      <div v-else-if="messages.length === 0" class="chat-empty">
        <i class="pi pi-comments"></i>
        <span>هنوز پیامی ارسال نشده</span>
      </div>

      <template v-else>
        <div
          v-for="msg in messages"
          :key="msg.id"
          :class="['msg-row', msg.sender_id === currentUserId ? 'msg-mine' : 'msg-theirs']"
        >
          <!-- آواتار طرف مقابل -->
          <div v-if="msg.sender_id !== currentUserId" class="msg-avatar">
            {{ getInitials(msg.first_name, msg.last_name) }}
          </div>

          <div class="msg-bubble-wrap">
            <!-- نام فرستنده -->
            <span v-if="msg.sender_id !== currentUserId" class="msg-sender-name">
              {{ msg.first_name }} {{ msg.last_name }}
            </span>

            <div :class="['msg-bubble', msg.sender_id === currentUserId ? 'bubble-mine' : 'bubble-theirs']">
              <!-- متن پیام -->
              <p v-if="msg.message_text" class="msg-text">{{ msg.message_text }}</p>

              <!-- پیوست تصویر -->
              <div v-if="msg.attachment_file && msg.attachment_type === 'image'" class="msg-attachment">
                <img :src="getFullPath(msg.attachment_file)" class="msg-image" @click="openImage(getFullPath(msg.attachment_file))" />
              </div>

              <!-- پیوست ویدیو -->
              <div v-else-if="msg.attachment_file && msg.attachment_type === 'video'" class="msg-attachment">
                <video controls class="msg-video">
                  <source :src="getFullPath(msg.attachment_file)" type="video/mp4" />
                </video>
              </div>

              <!-- پیوست فایل -->
              <a v-else-if="msg.attachment_file" :href="getFullPath(msg.attachment_file)" target="_blank" class="msg-file-link">
                <i class="pi pi-file-pdf"></i>
                <span>دریافت فایل پیوست</span>
              </a>

              <!-- زمان -->
              <div class="msg-time">{{ formatTime(msg.created_at) }}</div>
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- باکس ارسال پیام -->
    <div class="chat-input-area">
      <!-- نمایش فایل انتخاب شده -->
      <div v-if="selectedFile" class="file-preview">
        <i class="pi pi-paperclip"></i>
        <span class="file-name">{{ selectedFile.name }}</span>
        <button class="file-remove" @click="removeFile">
          <i class="pi pi-times"></i>
        </button>
      </div>

      <div class="chat-input-row">
        <button class="attach-btn" @click="$refs.fileInput.click()" title="پیوست فایل">
          <i class="pi pi-paperclip"></i>
        </button>
        <input type="file" ref="fileInput" style="display:none" @change="onFileChange" />

        <input
          v-model="newMessage"
          type="text"
          class="msg-input"
          placeholder="پیام بنویسید..."
          @keyup.enter="send"
        />

        <button class="send-btn" @click="send" :disabled="sending">
          <i :class="sending ? 'pi pi-spin pi-spinner' : 'pi pi-send'"></i>
        </button>
      </div>
    </div>

  </div>

  <!-- لایت‌باکس تصویر -->
  <Teleport to="body">
    <div v-if="lightboxSrc" class="lightbox" @click="lightboxSrc = null">
      <img :src="lightboxSrc" class="lightbox-img" @click.stop />
      <button class="lightbox-close" @click="lightboxSrc = null">
        <i class="pi pi-times"></i>
      </button>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue';
import api from '@/services/api';

const props = defineProps(['orderId', 'currentUserId', 'currentSegment']);

const messages      = ref([]);
const newMessage    = ref('');
const selectedFile  = ref(null);
const sending       = ref(false);
const loading       = ref(false);
const lightboxSrc   = ref(null);
const messagesContainer = ref(null);
const fileInput     = ref(null);
let   pollTimer     = null;

// کد کوتاه سفارش برای هدر
const shortId = computed(() =>
  props.orderId ? props.orderId.toString().slice(-8).toUpperCase() : '...'
);

// ── هلپرها ──────────────────────────────────────
const getInitials = (first, last) =>
  ((first?.[0] || '') + (last?.[0] || '')).toUpperCase() || '?';

const getFullPath = (path) => {
  if (!path) return '';
  let clean = path.replace(/\\/g, '/').replace(/^\/+/, '');
  return '/' + clean;
};

const formatTime = (d) =>
  d ? new Date(d).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }) : '';

const openImage = (src) => { lightboxSrc.value = src; };

const scrollToBottom = () => {
  nextTick(() => {
    const el = messagesContainer.value;
    if (el) el.scrollTop = el.scrollHeight;
  });
};

// ── بارگذاری پیام‌ها ────────────────────────────
const fetchMessages = async (silent = false) => {
  if (!props.orderId) return;
  if (!silent) loading.value = true;
  try {
    const res = await api.get(`/chat/history/${props.orderId}/${props.currentSegment}`);
    const prevLen = messages.value.length;
    messages.value = res.data;
    // اسکرول فقط وقتی پیام جدید آمده
    if (res.data.length !== prevLen) scrollToBottom();
  } catch (e) {
    console.error('خطا در بارگذاری چت:', e);
  } finally {
    loading.value = false;
  }
};

// polling هر ۵ ثانیه برای پیام‌های جدید
const startPolling = () => {
  pollTimer = setInterval(() => fetchMessages(true), 5000);
};
const stopPolling = () => {
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
};

// ── ارسال پیام ──────────────────────────────────
const onFileChange = (e) => { selectedFile.value = e.target.files[0] || null; };
const removeFile   = () => {
  selectedFile.value = null;
  if (fileInput.value) fileInput.value.value = '';
};

const send = async () => {
  if (!props.orderId) return;
  if (!newMessage.value.trim() && !selectedFile.value) return;

  sending.value = true;
  const fd = new FormData();
  fd.append('OrderId',     props.orderId);
  fd.append('MessageText', newMessage.value || '');
  fd.append('ChatSegment', props.currentSegment);
  if (selectedFile.value) fd.append('Attachment', selectedFile.value);

  try {
    await api.post('/chat/send', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    newMessage.value = '';
    removeFile();
    await fetchMessages();
  } catch (err) {
    console.error('خطای ارسال:', err.response?.data);
  } finally {
    sending.value = false;
  }
};

// ── lifecycle ────────────────────────────────────
watch(() => props.orderId, (id) => {
  if (id) { fetchMessages(); startPolling(); }
});

watch(() => props.currentSegment, () => {
  if (props.orderId) fetchMessages();
});

onMounted(() => {
  if (props.orderId) { fetchMessages(); startPolling(); }
});

onUnmounted(() => stopPolling());
</script>

<style scoped>
/* ── ریشه ───────────────────────────────────── */
.chat-root {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #ffffff;
  font-family: 'Vazirmatn', sans-serif;
  direction: rtl;
  overflow: hidden;
}

/* ── هدر ────────────────────────────────────── */
.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  flex-shrink: 0;
}

.chat-header-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.chat-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: rgba(255,255,255,0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.chat-title   { font-weight: 700; font-size: 0.9rem; }
.chat-subtitle { font-size: 0.73rem; opacity: 0.8; margin-top: 2px; }

.chat-online-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #4ade80;
  box-shadow: 0 0 0 2px rgba(74,222,128,0.35);
  animation: pulse-green 2s infinite;
}

@keyframes pulse-green {
  0%, 100% { box-shadow: 0 0 0 2px rgba(74,222,128,0.35); }
  50%       { box-shadow: 0 0 0 5px rgba(74,222,128,0.1);  }
}

/* ── ناحیه پیام‌ها ───────────────────────────── */
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px 12px;
  background: #f1f5f9;
  display: flex;
  flex-direction: column;
  gap: 10px;
  scroll-behavior: smooth;
}

.chat-messages::-webkit-scrollbar       { width: 4px; }
.chat-messages::-webkit-scrollbar-track { background: transparent; }
.chat-messages::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }

.chat-loading,
.chat-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #94a3b8;
  font-size: 0.9rem;
}

/* ── ردیف پیام ───────────────────────────────── */
.msg-row {
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.msg-mine   { flex-direction: row-reverse; }
.msg-theirs { flex-direction: row; }

/* آواتار */
.msg-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #e2e8f0;
  color: #475569;
  font-size: 0.7rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.msg-bubble-wrap {
  display: flex;
  flex-direction: column;
  max-width: 72%;
  gap: 3px;
}

.msg-mine .msg-bubble-wrap   { align-items: flex-end; }
.msg-theirs .msg-bubble-wrap { align-items: flex-start; }

.msg-sender-name {
  font-size: 0.72rem;
  color: #64748b;
  font-weight: 600;
  padding: 0 6px;
}

/* حباب پیام */
.msg-bubble {
  padding: 10px 14px;
  border-radius: 16px;
  min-width: 80px;
  word-break: break-word;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
}

.bubble-mine {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  border-bottom-left-radius: 4px;
}

.bubble-theirs {
  background: #ffffff;
  color: #1e293b;
  border: 1px solid #e2e8f0;
  border-bottom-right-radius: 4px;
}

.msg-text {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.7;
  white-space: pre-wrap;
  direction: rtl;
  text-align: right;
  unicode-bidi: embed;
}

/* زمان */
.msg-time {
  font-size: 0.68rem;
  margin-top: 5px;
  text-align: left;
  direction: ltr;
}

.bubble-mine   .msg-time { color: rgba(255,255,255,0.65); }
.bubble-theirs .msg-time { color: #94a3b8; }

/* پیوست‌ها */
.msg-attachment { margin-top: 8px; }

.msg-image {
  max-width: 100%;
  max-height: 220px;
  border-radius: 10px;
  cursor: zoom-in;
  display: block;
  object-fit: cover;
}

.msg-video {
  max-width: 100%;
  border-radius: 10px;
}

.msg-file-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 0.82rem;
  text-decoration: none;
  transition: opacity 0.2s;
}

.bubble-mine   .msg-file-link { background: rgba(255,255,255,0.2); color: #fff; }
.bubble-theirs .msg-file-link { background: #f1f5f9; color: #3b82f6; }
.msg-file-link:hover { opacity: 0.8; }

/* ── ناحیه ورودی ─────────────────────────────── */
.chat-input-area {
  flex-shrink: 0;
  padding: 10px 12px;
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
}

.file-preview {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 8px;
  padding: 6px 10px;
  margin-bottom: 8px;
  font-size: 0.82rem;
  color: #1d4ed8;
}

.file-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.file-remove {
  background: none; border: none; cursor: pointer;
  color: #ef4444; font-size: 13px; padding: 0; line-height: 1;
}

.chat-input-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.attach-btn {
  width: 38px; height: 38px;
  border-radius: 50%; border: 1.5px solid #e2e8f0;
  background: #f8fafc; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  color: #64748b; font-size: 15px;
  transition: all 0.2s; flex-shrink: 0;
}
.attach-btn:hover { background: #f1f5f9; border-color: #cbd5e1; }

.msg-input {
  flex: 1;
  border: 1.5px solid #e2e8f0;
  border-radius: 22px;
  padding: 9px 16px;
  font-size: 0.88rem;
  font-family: 'Vazirmatn', sans-serif;
  color: #1e293b;
  background: #f8fafc;
  outline: none;
  transition: border-color 0.2s;
  direction: rtl;
}
.msg-input:focus     { border-color: #667eea; background: #fff; }
.msg-input::placeholder { color: #94a3b8; }

.send-btn {
  width: 40px; height: 40px;
  border-radius: 50%; border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  font-size: 15px; flex-shrink: 0;
  transition: transform 0.15s, box-shadow 0.15s;
  box-shadow: 0 2px 8px rgba(102,126,234,0.4);
}
.send-btn:hover:not(:disabled) { transform: scale(1.08); }
.send-btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }

/* ── لایت‌باکس ───────────────────────────────── */
.lightbox {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.88);
  z-index: 99999;
  display: flex; align-items: center; justify-content: center;
  animation: fadeIn 0.2s ease;
}
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

.lightbox-img {
  max-width: 92vw; max-height: 92vh;
  border-radius: 10px; object-fit: contain;
  box-shadow: 0 8px 40px rgba(0,0,0,0.5);
}

.lightbox-close {
  position: absolute; top: 18px; left: 18px;
  width: 40px; height: 40px; border-radius: 50%;
  background: rgba(255,255,255,0.15);
  border: 1px solid rgba(255,255,255,0.3);
  color: #fff; font-size: 15px; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: background 0.15s;
}
.lightbox-close:hover { background: rgba(239,68,68,0.7); }
</style>
