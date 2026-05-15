import axios from 'axios'

// ایجاد یک نمونه اختصاصی از اکسوس
const api = axios.create({
  // مقدار را از فایل تنظیمات یا مستقیماً اینجا قرار دهید
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

export const loadConfig = async () => {
  try {
    const response = await axios.get('/config.json')
    api.defaults.baseURL = response.data.BASE_URL
  } catch (error) {
    console.error('Failed to load config.json. Using fallback URL.', error)
    api.defaults.baseURL = 'http://localhost:5222/api'
  }
}

// اینترسپتور برای اضافه کردن خودکار توکن به تمام درخواست‌ها
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// اینترسپتور برای مدیریت پاسخ‌ها و خطاهای سراسری (مثل Expired Token)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      // اگر از قبل در صفحه لاگین نیستیم، هدایت کن
      if (!window.location.pathname.includes('/auth')) {
        window.location.href = '/auth'
      }
    }
    return Promise.reject(error)
  },
)

export default api
