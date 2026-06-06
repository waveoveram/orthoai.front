import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import 'vazirmatn/Vazirmatn-font-face.css'
import './assets/styles/global.css'
import { loadConfig } from './services/api'

// وارد کردن PrimeVue و استایل‌ها
import PrimeVue from 'primevue/config'
import Aura from '@primevue/themes/aura'
import 'primeicons/primeicons.css'
//import './assets/main.css'
import ToastService from 'primevue/toastservice';
import ConfirmationService from 'primevue/confirmationservice';
import Toast from 'primevue/toast';
import ConfirmDialog from 'primevue/confirmdialog';
import Tooltip from 'primevue/tooltip'; 
import Textarea from 'primevue/textarea'

import Card from 'primevue/card';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Tag from 'primevue/tag';
import ToggleSwitch from 'primevue/toggleswitch'
import SelectButton from 'primevue/SelectButton'

// وارد کردن کامپوننت‌ها
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Checkbox from 'primevue/checkbox'
import FileUpload from 'primevue/fileupload'
import ScrollPanel from 'primevue/scrollpanel'
import Image from 'primevue/image'
import Avatar from 'primevue/avatar'

async function initApp() {
  // ۱. ابتدا تنظیمات API لود شود
  await loadConfig()

  // ۲. حالا اپلیکیشن را ایجاد می‌کنیم (این خط باید قبل از استفاده از app باشد)
  const app = createApp(App)

  // ۳. حالا از پلاگین‌ها استفاده می‌کنیم
  app.use(PrimeVue, {
    theme: {
      preset: Aura,
      options: {
        darkModeSelector: '.none',
        // cssLayer: {
        //   name: 'primevue',
        //   order: 'tailwind-base, primevue, tailwind-utilities', 
        // },
      },
    },
  })
  app.use(ToastService)
  app.use(ConfirmationService)
  app.directive('tooltip', Tooltip) // ۲. ثبت دایرکتیو با نام tooltip
  app.use(router)

  // ۴. ثبت جهانی کامپوننت‌ها روی متغیر app
  app.component('Button', Button)
  app.component('Dialog', Dialog)
  app.component('InputText', InputText)
  app.component('InputNumber', InputNumber)
  app.component('Checkbox', Checkbox)
  app.component('FileUpload', FileUpload)
  app.component('Toast', Toast)
  app.component('Textarea', Textarea)
  app.component('ConfirmDialog', ConfirmDialog)
  app.component('Card', Card)
  app.component('DataTable', DataTable)
  app.component('Column', Column)
  app.component('Tag', Tag)
  app.component('ToggleSwitch', ToggleSwitch)
  app.component('ScrollPanel',ScrollPanel)
  app.component('Image',Image)
  app.component('Avatar',Avatar)
  app.component('SelectButton',SelectButton)
  // ۵. در نهایت مونت کردن
  app.mount('#app')
}

initApp()
