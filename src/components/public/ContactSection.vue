<template>
  <section id="contact">
    <div class="fade-in">
      <span class="section-tag">تماس با ما</span>
      <h2>شروع کن — مشاوره اول رایگان است</h2>
    </div>

    <div class="contact-wrap fade-in">
      <!-- Info -->
      <div class="contact-info">
        <h3>ما اینجاییم تا کمک کنیم</h3>
        <p>برای مشاوره رایگان، پاسخ به سؤالات یا شروع فرآیند سفارش با ما تماس بگیر.</p>

        <div v-for="item in contactItems" :key="item.label" class="contact-item">
          <div class="contact-item-icon">{{ item.icon }}</div>
          <div class="contact-item-text">
            <strong>{{ item.label }}</strong>
            <span>{{ item.value }}</span>
          </div>
        </div>
      </div>

      <!-- Form -->
      <form @submit.prevent="handleSubmit">
        <div class="form-row">
          <input v-model="form.name"  type="text" placeholder="نام و نام خانوادگی" required />
          <input v-model="form.phone" type="tel"  placeholder="شماره موبایل"        required />
        </div>
        <input v-model="form.email" type="email" placeholder="ایمیل (اختیاری)" />
        <select v-model="form.subject">
          <option value="" disabled>موضوع تماس</option>
          <option v-for="opt in subjects" :key="opt" :value="opt">{{ opt }}</option>
        </select>
        <textarea v-model="form.message" placeholder="توضیح مختصر مشکل یا سؤال شما..." />

        <!-- Alert -->
        <div v-if="alert.show" class="alert" :class="alert.type">
          {{ alert.message }}
        </div>

        <button class="btn-primary" type="submit" :disabled="loading">
          <span v-if="loading" class="spinner" />
          {{ loading ? 'در حال ارسال...' : 'ارسال پیام' }}
        </button>
        <p class="form-note">معمولاً در کمتر از ۲ ساعت پاسخ می‌دهیم.</p>
      </form>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive } from 'vue'

const loading = ref(false)
const alert   = reactive({ show: false, type: 'success', message: '' })

const form = reactive({ name: '', phone: '', email: '', subject: '', message: '' })

const contactItems = [
  { icon: '📞', label: 'تلفن',              value: '۰۲۱ - ۸۸۳۴۵۶۷۸'                 },
  { icon: '📱', label: 'واتساپ و تلگرام',   value: '09120000000'                       },
  { icon: '📧', label: 'ایمیل',              value: 'info@orotez.ir'                },
  { icon: '📍', label: 'دفتر مرکزی',         value: 'تهران، خیابان ولیعصر، پلاک ۱۲۰' },
]

const subjects = [
  'مشاوره رایگان',
  'سفارش کفی طبی',
  'پیگیری سفارش',
  'سؤال درباره محصولات',
  'سایر',
]

function showAlert(type, message) {
  alert.type    = type
  alert.message = message
  alert.show    = true
  setTimeout(() => (alert.show = false), 5000)
}

async function handleSubmit() {
  loading.value = true
  try {
    const res = await fetch('/api/contact', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ ...form }),
    })

    const data = await res.json()

    if (res.ok && data.success) {
      showAlert('success', '✅ پیام شما با موفقیت ارسال شد. به زودی با شما تماس می‌گیریم.')
      Object.assign(form, { name: '', phone: '', email: '', subject: '', message: '' })
    } else {
      showAlert('error', data.message || '❌ خطایی رخ داد. لطفاً دوباره تلاش کنید.')
    }
  } catch {
    showAlert('error', '❌ اتصال به سرور برقرار نشد. لطفاً دوباره تلاش کنید.')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
section {
  padding: 100px 6%;
  background: var(--dark2);
}

.contact-wrap {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 64px;
  margin-top: 64px;
}

@media (max-width: 768px) {
  .contact-wrap { grid-template-columns: 1fr; }
}

/* Info */
.contact-info h3 {
  font-size: 1.3rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 20px;
}

.contact-info > p {
  color: var(--muted);
  margin-bottom: 32px;
}

.contact-item {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  margin-bottom: 20px;
}

.contact-item-icon {
  width: 42px; height: 42px;
  border-radius: 10px;
  background: rgba(59, 130, 246, 0.15);
  border: 1px solid rgba(59, 130, 246, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  flex-shrink: 0;
}

.contact-item-text strong {
  display: block;
  color: #fff;
  font-size: 0.9rem;
  margin-bottom: 2px;
}

.contact-item-text span {
  color: var(--muted);
  font-size: 0.85rem;
}

/* Form */
form { display: flex; flex-direction: column; gap: 16px; }

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

@media (max-width: 500px) {
  .form-row { grid-template-columns: 1fr; }
}

input, textarea, select {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 14px 16px;
  color: var(--text);
  font-family: inherit;
  font-size: 0.9rem;
  width: 100%;
  transition: border-color 0.2s;
}

input:focus, textarea:focus, select:focus {
  outline: none;
  border-color: var(--accent);
}

textarea { resize: vertical; min-height: 120px; }
select option { background: var(--dark2); }

/* Alert */
.alert {
  padding: 14px 18px;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 500;
}

.alert.success {
  background: rgba(22, 163, 74, 0.15);
  border: 1px solid rgba(22, 163, 74, 0.4);
  color: #4ade80;
}

.alert.error {
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.4);
  color: #f87171;
}

/* Button */
button[type="submit"] {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: none;
}

button[type="submit"]:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none !important;
}

.spinner {
  width: 18px; height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.form-note {
  font-size: 0.78rem;
  color: var(--muted);
}
</style>
