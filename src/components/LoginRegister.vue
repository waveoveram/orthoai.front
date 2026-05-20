<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="auth-header">
        <h2 v-if="isLogin">ورود به سامانه Orthoai</h2>
        <h2 v-else>ثبت‌نام در سامانه</h2>
        <p class="subtitle">سیستم مدیریت هوشمند کفی پا</p>
      </div>

      <form @submit.prevent="handleSubmit" class="auth-form">
        <!-- فیلدهای مشترک و اختصاصی -->
        <div class="form-grid">
          <div class="form-group full-width">
            <label>نام کاربری</label>
            <input
              v-model="form.username"
              type="text"
              placeholder="نام کاربری خود را وارد کنید"
              required
            />
          </div>

          <div v-if="!isLogin" class="form-group">
            <label>نام</label>
            <input v-model="form.firstName" type="text" required />
          </div>

          <div v-if="!isLogin" class="form-group">
            <label>نام خانوادگی</label>
            <input v-model="form.lastName" type="text" required />
          </div>

          <div :class="['form-group', isLogin ? 'full-width' : '']">
            <label>رمز عبور</label>
            <input v-model="form.password" type="password" required />
          </div>

          <div v-if="!isLogin" class="form-group">
            <label>شماره همراه</label>
            <input v-model="form.phoneNumber" type="tel" placeholder="0912..." required />
          </div>

          <!-- انتخابگر تاریخ شمسی -->
          <div v-if="!isLogin" class="form-group">
            <label>تاریخ تولد</label>
            <date-picker
              v-model="form.birthDate"
              format="YYYY-MM-DD"
              display-format="jYYYY/jMM/jDD"
              color="#3b82f6"
            />
          </div>

          <div v-if="!isLogin" class="form-group">
            <label>جنسیت</label>
            <select v-model="form.gender">
              <option value="Male">مرد</option>
              <option value="Female">زن</option>
            </select>
          </div>
        </div>

        <button type="submit" class="btn-submit" :disabled="loading">
          <span v-if="loading">در حال پردازش...</span>
          <span v-else>{{ isLogin ? 'ورود به پنل' : 'ایجاد حساب کاربری' }}</span>
        </button>
      </form>

      <div class="auth-footer">
        <button @click="isLogin = !isLogin" class="btn-link">
          {{ isLogin ? 'نیاز به ثبت‌نام دارید؟ کلیک کنید' : 'قبلاً ثبت‌نام کرده‌اید؟ وارد شوید' }}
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
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
}

.auth-card {
  background: #1e1e1e;
  border: 1px solid #333;
  border-radius: 12px;
  padding: 40px;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.auth-header {
  text-align: center;
  margin-bottom: 30px;
}

.auth-header h2 {
  color: #3b82f6; /* آبی متالیک */
  margin-bottom: 8px;
}

.subtitle {
  color: #888;
  font-size: 0.9rem;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.full-width {
  grid-column: span 2;
}

.form-group {
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
}

label {
  font-size: 0.85rem;
  margin-bottom: 8px;
  color: #bbb;
}

input,
select {
  background: #2a2a2a;
  border: 1px solid #444;
  border-radius: 6px;
  padding: 12px;
  color: #fff;
  font-family: 'Vazirmatn';
  outline: none;
  transition: border-color 0.3s;
}

input:focus {
  border-color: #3b82f6;
}

.btn-submit {
  width: 100%;
  padding: 14px;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  font-family: 'Vazirmatn';
  font-weight: bold;
  cursor: pointer;
  margin-top: 20px;
  transition: background 0.3s;
}

.btn-submit:hover {
  background: #2563eb;
}

.auth-footer {
  text-align: center;
  margin-top: 20px;
}

.btn-link {
  background: none;
  border: none;
  color: #888;
  cursor: pointer;
  font-family: 'Vazirmatn';
  font-size: 0.8rem;
}

.btn-link:hover {
  color: #3b82f6;
}
</style>
