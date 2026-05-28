<template>
  <div class="auth-container">

    <!-- برند گوشه چپ بالا -->
    <div class="auth-brand">
      <div class="auth-brand-icon"><i class="pi pi-android"></i></div>
      <span class="auth-brand-name">OrthoAI</span>
    </div>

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
            <input v-model="form.password" type="password" placeholder="رمز عبور" required />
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
            <input v-model="form.password" type="password" placeholder="رمز عبور" required />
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

        <button type="submit" class="btn-submit" :disabled="loading">
          <i :class="loading ? 'pi pi-spin pi-spinner' : (isLogin ? 'pi pi-sign-in' : 'pi pi-check')"></i>
          {{ loading ? 'در حال پردازش...' : (isLogin ? 'ورود' : 'ثبت‌نام') }}
        </button>
      </form>

      <div class="auth-footer">
        <button @click="isLogin = !isLogin" class="btn-link">
          {{ isLogin ? 'حساب ندارید؟ ثبت‌نام کنید' : 'قبلاً ثبت‌نام کرده‌اید؟ وارد شوید' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import DatePicker from 'vue3-persian-datetime-picker'
// import axios from 'axios';
import api from '@/services/api'
import { useToast } from 'primevue/usetoast';
import { useRouter } from 'vue-router';

const isLogin = ref(true);
const loading = ref(false);
const router = useRouter();
const toast = useToast();

const form = reactive({
  username: '',
  password: '',
  firstName: '',
  lastName: '',
  phoneNumber: '',
  birthDate: '',
  gender: 'Male',
  role: 'Customer', // نقش پیش‌فرض
})

const handleSubmit = async () => {
  loading.value = true
  // مسیرها به صورت نسبی نوشته می‌شوند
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
.auth-brand-icon {
  width: 40px; height: 40px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1.1rem;
  box-shadow: 0 4px 14px rgba(99,102,241,0.4);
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
  .auth-brand-icon { width: 34px; height: 34px; font-size: 0.95rem; }
}
</style>
