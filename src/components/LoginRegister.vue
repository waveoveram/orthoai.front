<template>
  <div class="auth-container">

    <!-- برند گوشه چپ بالا -->
    <!-- <div class="auth-brand">
      <img src="/logo1.png" alt="OroTez" class="auth-brand-logo" />
      <span class="auth-brand-name">OroTez</span>
    </div> -->

    <!-- کارت لاگین گوشه راست بالا -->
    <div class="auth-card">

      <form @submit.prevent="handleSubmit" class="auth-form">

        <!-- حالت لاگین -->
        <template v-if="isLogin">
          <div class="form-group">
            <label><i class="pi pi-user"></i> نام کاربری</label>
            <input v-model="form.username" type="text" placeholder="نام کاربری" required />
          </div>
          <div class="form-group">
            <label><i class="pi pi-lock"></i> رمز عبور</label>
            <div class="password-wrapper">
              <input v-model="form.password" :type="showPassword ? 'text' : 'password'" placeholder="رمز عبور" required />
              <button type="button" class="toggle-password" @click="showPassword = !showPassword">
                <i :class="showPassword ? 'pi pi-eye-slash' : 'pi pi-eye'"></i>
              </button>
            </div>
          </div>
        </template>

        <!-- حالت ثبت‌نام -->
        <template v-else>
          <div class="form-group">
            <label><i class="pi pi-user"></i> نام کاربری</label>
            <input v-model="form.username" type="text" placeholder="نام کاربری" required />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>نام</label>
              <input v-model="form.firstName" type="text" required />
            </div>
            <div class="form-group">
              <label>نام خانوادگی</label>
              <input v-model="form.lastName" type="text" required />
            </div>
          </div>
          <div class="form-group">
            <label><i class="pi pi-lock"></i> رمز عبور</label>
            <div class="password-wrapper">
              <input v-model="form.password" :type="showPassword ? 'text' : 'password'" placeholder="رمز عبور" required />
              <button type="button" class="toggle-password" @click="showPassword = !showPassword">
                <i :class="showPassword ? 'pi pi-eye-slash' : 'pi pi-eye'"></i>
              </button>
            </div>
          </div>
          <div class="form-group">
            <label><i class="pi pi-lock"></i> تکرار رمز عبور</label>
            <div class="password-wrapper">
              <input v-model="confirmPassword" :type="showConfirmPassword ? 'text' : 'password'" placeholder="تکرار رمز عبور" required />
              <button type="button" class="toggle-password" @click="showConfirmPassword = !showConfirmPassword">
                <i :class="showConfirmPassword ? 'pi pi-eye-slash' : 'pi pi-eye'"></i>
              </button>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label><i class="pi pi-phone"></i> شماره همراه</label>
              <input v-model="form.phoneNumber" type="tel" placeholder="0912..." required />
            </div>
            <div class="form-group">
              <label>جنسیت</label>
              <select v-model="form.gender">
                <option value="Male">مرد</option>
                <option value="Female">زن</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label><i class="pi pi-calendar"></i> تاریخ تولد</label>
            <date-picker
              v-model="form.birthDate"
              format="YYYY-MM-DD"
              display-format="jYYYY/jMM/jDD"
              color="#6366f1"
            />
          </div>
        </template>

        <!-- کپچا -->
        <div class="form-group">
          <label><i class="pi pi-shield"></i> کد امنیتی</label>
          <div class="captcha-row">
            <canvas ref="captchaCanvas" width="160" height="48" class="captcha-canvas"></canvas>
            <button type="button" class="captcha-refresh" @click="generateCaptcha" title="کد جدید">
              <i class="pi pi-refresh"></i>
            </button>
          </div>
          <input v-model="captchaInput" type="text" placeholder="کد بالا را وارد کنید" autocomplete="off" required />
        </div>

        <button type="submit" class="btn-submit" :disabled="loading">
          <i :class="loading ? 'pi pi-spin pi-spinner' : (isLogin ? 'pi pi-sign-in' : 'pi pi-check')"></i>
          {{ loading ? 'در حال پردازش...' : (isLogin ? 'ورود' : 'ثبت‌نام') }}
        </button>
      </form>

      <div class="auth-footer">
        <button @click="isLogin = !isLogin" class="btn-link">
          {{ isLogin ? 'حساب ندارید؟ ثبت‌نام کنید' : 'قبلاً ثبت‌نام کرده‌اید؟ وارد شوید' }}
        </button>
        <button @click="router.push('/')" class="btn-back-home">
          <i class="pi pi-home"></i> بازگشت به سایت
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, nextTick, onMounted, watch } from 'vue'
import DatePicker from 'vue3-persian-datetime-picker'
// import axios from 'axios';
import api from '@/services/api'
import { useToast } from 'primevue/usetoast';
import { useRouter } from 'vue-router';

const isLogin = ref(true);
const loading = ref(false);
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const confirmPassword = ref('');
const captchaCode = ref('');
const captchaInput = ref('');
const captchaCanvas = ref(null);
const router = useRouter();
const toast = useToast();

const generateCaptcha = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  let code = ''
  for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)]
  captchaCode.value = code
  captchaInput.value = ''
  nextTick(() => {
    const canvas = captchaCanvas.value
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const w = canvas.width, h = canvas.height
    ctx.fillStyle = '#0d1321'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 8; i++) {
      ctx.strokeStyle = `rgba(${100+Math.random()*80},${100+Math.random()*80},${180+Math.random()*75},0.35)`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(Math.random() * w, Math.random() * h)
      ctx.lineTo(Math.random() * w, Math.random() * h)
      ctx.stroke()
    }
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.25})`
      ctx.beginPath()
      ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 1.5, 0, Math.PI * 2)
      ctx.fill()
    }
    const charW = w / (code.length + 1)
    for (let i = 0; i < code.length; i++) {
      ctx.save()
      ctx.translate(charW * (i + 0.75), h / 2 + (Math.random() * 8 - 4))
      ctx.rotate((Math.random() - 0.5) * 0.45)
      ctx.font = `bold ${22 + Math.random() * 6}px monospace`
      ctx.fillStyle = `hsl(${210 + Math.random() * 80}, 80%, 75%)`
      ctx.fillText(code[i], 0, 0)
      ctx.restore()
    }
  })
}

watch(isLogin, () => {
  confirmPassword.value = ''
  showPassword.value = false
  showConfirmPassword.value = false
  generateCaptcha()
})

onMounted(() => generateCaptcha())

const form = reactive({
  username: '',
  password: '',
  firstName: '',
  lastName: '',
  phoneNumber: '',
  birthDate: '',
  gender: 'Male',
  role: 'Customer',
})

const handleSubmit = async () => {
  if (!isLogin.value && form.password !== confirmPassword.value) {
    toast.add({
      severity: 'warn',
      summary: 'رمز عبور مطابقت ندارد',
      detail: 'رمز عبور و تکرار آن باید یکسان باشند',
      life: 4000,
    })
    return
  }

  if (captchaInput.value.toLowerCase() !== captchaCode.value.toLowerCase()) {
    toast.add({
      severity: 'error',
      summary: 'کد امنیتی اشتباه است',
      detail: 'لطفاً کد نمایش داده شده را دقیقاً وارد کنید',
      life: 4000,
    })
    generateCaptcha()
    return
  }

  if (!isLogin.value && !/^09\d{9}$/.test(form.phoneNumber)) {
    toast.add({
      severity: 'warn',
      summary: 'شماره همراه نامعتبر',
      detail: 'شماره همراه باید ۱۱ رقم و با ۰۹ شروع شود',
      life: 4000,
    })
    return
  }

  loading.value = true
  const endpoint = isLogin.value ? '/auth/login' : '/auth/register'

  try {
    // استفاده از api به جای axios
    const response = await api.post(endpoint, form)

    if (isLogin.value) {
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user_role', response.data.role)
      localStorage.setItem('user_fullname', response.data.fullName)
      toast.add({
        severity: 'success',
        summary: 'ورود موفق',
        detail: `خوش آمدید ${response.data.fullName}`,
        life: 3000,
      })
      // هدایت بر اساس نقش کاربر
      const role = response.data.role
      if (role === 'Workshop') router.push('/workshop')
      else if (role === 'Shipper') router.push('/shipper')
      else router.push('/dashboard')
    } else {
      toast.add({
        severity: 'success',
        summary: 'ثبت‌نام موفق',
        detail: 'اکنون می‌توانید وارد شوید',
        life: 3000,
      })
      isLogin.value = true
    }
  } catch (error) {
    // مدیریت خطاها با استفاده از داده‌های بازگشتی از سرور
    toast.add({
      severity: 'error',
      summary: 'خطا',
      detail: error.response?.data || 'عملیات با شکست مواجه شد',
      life: 4000,
    })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* ── Container ──────────────────────────────────────── */
.auth-container {
  position: relative;
  min-height: 100vh;
  background-image: url('/img/background.avif');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  font-family: 'Vazirmatn', sans-serif;
  direction: rtl;
}

/* ── Brand (top-left) ───────────────────────────────── */
.auth-brand {
  position: fixed;
  top: 28px;
  left: 32px;
  display: flex;
  align-items: center;
  gap: 10px;
  z-index: 10;
}
.auth-brand-logo {
  width: 40px; height: 40px;
  object-fit: contain;
  border-radius: 10px;
  filter: drop-shadow(0 4px 10px rgba(0,0,0,0.35));
}
.auth-brand-name {
  font-size: 1.3rem; font-weight: 800;
  color: #fff;
  text-shadow: 0 2px 8px rgba(0,0,0,0.4);
  letter-spacing: 1px;
}

/* ── Card (top-right) ───────────────────────────────── */
.auth-card {
  position: fixed;
  top: 0;
  right: 0;
  height: 100vh;
  width: 340px;
  background: rgba(8, 12, 22, 0.22);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-left: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: -4px 0 24px rgba(0, 0, 0, 0.15);
  padding: 48px 28px 32px;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

/* ── Header ─────────────────────────────────────────── */
.auth-header {
  text-align: center;
  margin-bottom: 28px;
}
.auth-mode-icon {
  width: 52px; height: 52px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border-radius: 16px;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.3rem; color: #fff;
  margin: 0 auto 14px;
  box-shadow: 0 6px 20px rgba(99,102,241,0.35);
}
.auth-header h2 {
  color: #fff;
  font-size: 1.25rem;
  font-weight: 800;
  margin: 0 0 4px;
  text-shadow: 0 2px 8px rgba(0,0,0,0.5);
}
.subtitle {
  color: rgba(255,255,255,0.55);
  font-size: 0.8rem;
  margin: 0;
  text-shadow: 0 1px 4px rgba(0,0,0,0.4);
}

/* ── Form ───────────────────────────────────────────── */
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
@media (max-width: 600px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

label {
  font-size: 0.75rem;
  font-weight: 600;
  color: rgba(255,255,255,0.75);
  display: flex;
  align-items: center;
  gap: 5px;
  text-shadow: 0 1px 4px rgba(0,0,0,0.5);
}
label .pi { font-size: 0.72rem; }

input,
select {
  width: 100%;
  box-sizing: border-box;
  background: rgba(10, 14, 26, 0.55);
  border: 1px solid rgba(255,255,255,0.18);
  border-radius: 8px;
  padding: 9px 12px;
  color: #f1f5f9;
  font-family: 'Vazirmatn', sans-serif;
  font-size: 0.88rem;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
  direction: rtl;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
input::placeholder { color: rgba(255,255,255,0.35); }
input:focus,
select:focus {
  border-color: #818cf8;
  box-shadow: 0 0 0 2px rgba(99,102,241,0.25);
  background: rgba(10, 14, 26, 0.7);
}
select option { background: #1e293b; }

/* ── Captcha ────────────────────────────────────────── */
.captcha-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.captcha-canvas {
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.12);
  flex-shrink: 0;
}
.captcha-refresh {
  background: rgba(99,102,241,0.2);
  border: 1px solid rgba(99,102,241,0.4);
  border-radius: 8px;
  color: #a5b4fc;
  width: 36px; height: 36px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.2s;
  flex-shrink: 0;
}
.captcha-refresh:hover { background: rgba(99,102,241,0.4); }

/* ── Password wrapper ───────────────────────────────── */
.password-wrapper {
  position: relative;
}
.password-wrapper input {
  padding-left: 36px;
}
.toggle-password {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: rgba(255,255,255,0.45);
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  font-size: 0.85rem;
  transition: color 0.2s;
}
.toggle-password:hover { color: rgba(255,255,255,0.85); }

/* ── Submit button ──────────────────────────────────── */
.btn-submit {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 11px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-family: 'Vazirmatn', sans-serif;
  font-size: 0.92rem;
  font-weight: 700;
  cursor: pointer;
  margin-top: 4px;
  box-shadow: 0 4px 16px rgba(99,102,241,0.35);
  transition: all 0.2s;
}
.btn-submit:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 22px rgba(99,102,241,0.45);
}
.btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

/* ── Footer ─────────────────────────────────────────── */
.auth-footer {
  text-align: center;
  margin-top: 20px;
}
.btn-link {
  background: none;
  border: none;
  color: rgba(255,255,255,0.5);
  cursor: pointer;
  font-family: 'Vazirmatn', sans-serif;
  font-size: 0.78rem;
  transition: color 0.2s;
  text-shadow: 0 1px 4px rgba(0,0,0,0.4);
}
.btn-link:hover { color: #c7d2fe; }
.btn-back-home {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  margin-top: 10px;
  padding: 8px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 8px;
  color: rgba(255,255,255,0.55);
  cursor: pointer;
  font-family: 'Vazirmatn', sans-serif;
  font-size: 0.8rem;
  transition: background 0.2s, color 0.2s;
}
.btn-back-home:hover {
  background: rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.9);
}

/* ── Mobile ─────────────────────────────────────────── */
@media (max-width: 600px) {
  /* کانتینر: بک‌گراند ثابت، فضا برای کارت بالا */
  .auth-container {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    min-height: 100dvh;
    background-attachment: scroll;
  }

  /* کارت: شیشه‌ای از بالا — بدون اسکرول، همه عناصر نمایش داده می‌شوند */
  .auth-card {
    position: relative;
    width: 100%;
    height: auto;
    max-height: none;
    overflow-y: visible;
    border: none;
    border-bottom: 1px solid rgba(255,255,255,0.08);
    border-radius: 0 0 24px 24px;
    padding: 20px 18px 24px;
    box-shadow: 0 4px 32px rgba(0,0,0,0.25);
    background: rgba(8, 12, 22, 0.22);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
  }

  /* فشرده‌تر کردن فاصله‌ها در موبایل */
  .auth-form { gap: 10px; }
  .form-group { gap: 4px; }
  input, select { padding: 7px 10px; font-size: 0.83rem; }
  label { font-size: 0.72rem; }
  .btn-submit { padding: 9px; font-size: 0.88rem; }
  .auth-footer { margin-top: 12px; }

  /* برند در گوشه چپ بالا روی تصویر */
  .auth-brand {
    position: fixed;
    top: 20px;
    left: 20px;
  }
  .auth-brand-name { font-size: 1.1rem; }
  .auth-brand-logo { width: 34px; height: 34px; }
}
</style>
