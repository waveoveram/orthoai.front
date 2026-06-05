<template>
  <div class="min-h-screen bg-[#fafafa] text-slate-900 font-sans antialiased selection:bg-blue-500 selection:text-white" dir="rtl">
    
    <div class="bg-slate-900 text-white text-xs py-2 text-center font-medium tracking-wide">
      🇨🇭 فناوری ارتوپدی دیجیتال با دقت و استاندارد سوئیس (Swiss Precision)
    </div>

    <header class="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="text-2xl font-black tracking-tighter text-blue-600 font-sans">ScanSoles<span class="text-slate-400 font-light">®</span></span>
        </div>
        <nav class="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
          <a href="#features" class="hover:text-blue-600 transition-colors">ویژگی‌های اپلیکیشن</a>
          <a href="#concept" class="hover:text-blue-600 transition-colors">مفهوم کد فروشگاه</a>
          <a href="#indications" class="hover:text-blue-600 transition-colors">کاربردها و تسکین درد</a>
          <a href="#about" class="hover:text-blue-600 transition-colors">درباره ما</a>
        </nav>
        <div>
          <a href="https://portal.scansoles.com/" target="_blank" class="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all shadow-md shadow-blue-100">
            دریافت کد فروشگاه رایگان
          </a>
        </div>
      </div>
    </header>

    <section class="relative overflow-hidden py-16 lg:py-24 bg-gradient-to-b from-slate-50 to-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div class="lg:col-span-6 space-y-6 text-center lg:text-right">
          <div class="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
            <span class="flex h-2 w-2 rounded-full bg-blue-600 animate-pulse"></span>
            <span>تحول در ارتوپدی سفارشی با هوش مصنوعی</span>
          </div>
          <h1 class="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-tight tracking-tight">
            آینده کفی‌های سفارشی <br>
            <span class="text-blue-600">در دستان شماست</span>
          </h1>
          <p class="text-base sm:text-lg text-slate-500 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
            ما کفی‌های ارتوپدی با فیت اختصاصی را با دقت سوئیسی و اتوماسیون هوش مصنوعی ارائه می‌دهیم. کاملاً دیجیتال، بدون نیاز به راه‌اندازی فرآیندهای پیچیده قالب‌گیری سنتی.
          </p>
          <div class="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-4">
            <a href="#features" class="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-slate-900/10">
              من داده‌های سه بعدی را می‌خواهم
            </a>
            <a href="https://portal.scansoles.com/signup" target="_blank" class="bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 px-6 py-3.5 rounded-xl text-sm font-bold transition-all shadow-sm">
              می‌خواهم کفی سفارشی بفروشم
            </a>
          </div>
        </div>
        <div class="lg:col-span-6 relative flex justify-center">
          <div class="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px] opacity-20"></div>
          <img :src="images.heroMockup" alt="ScanSoles 3D Insole Analytics" class="relative max-w-full h-auto z-10 drop-shadow-2xl filter contrast-105" />
        </div>
      </div>
    </section>

    <section id="features" class="py-20 bg-white border-y border-slate-100">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div class="flex justify-center relative">
            <div class="absolute w-72 h-72 bg-blue-400/10 rounded-full blur-3xl -top-10 -right-10"></div>
            <img :src="images.appScreen" alt="ScanSoles 3D Foot Mesh" class="relative max-w-md w-full drop-shadow-xl z-10" />
          </div>
          <div class="space-y-6">
            <h2 class="text-3xl font-black text-slate-950 tracking-tight sm:text-4xl">
              اپلیکیشن داده‌های اسکن ScanSoles Data
            </h2>
            <p class="text-base text-slate-500 leading-relaxed">
              با استفاده از اپلیکیشن تخصصی ScanSoles، بیماران و تکنسین‌ها می‌توانند فرآیند ثبت تاریخچه پزشکی (Anamnesis) و اسکن دقیق پا را کاملاً از خانه یا کلینیک بدون نیاز به سخت‌افزار گران‌قیمت انجام دهند.
            </p>
            
            <div class="space-y-4 pt-2">
              <div v-for="(feat, idx) in features" :key="idx" class="flex gap-4">
                <div class="flex-shrink-0 w-6 h-6 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs mt-1">
                  ✓
                </div>
                <div>
                  <h4 class="font-bold text-slate-900 text-sm">{{ feat.title }}</h4>
                  <p class="text-slate-400 text-xs mt-0.5 leading-relaxed">{{ feat.desc }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="concept" class="py-20 bg-slate-50/60 overflow-hidden relative">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div class="lg:col-span-6 space-y-6">
          <h2 class="text-3xl font-black text-slate-950 tracking-tight sm:text-4xl">
            مفهوم کد فروشگاه (Shop Code)
          </h2>
          <p class="text-base text-slate-500 leading-relaxed">
            سیستم کارکرد بسیار ساده است: شما کد اختصاصی فروشگاه خود را ایجاد کرده و آن را برای بیمار ارسال می‌کنید. بیمار برنامه را باز کرده، کد را وارد می‌کند و اسکن پا را انجام می‌دهد. به محض اتمام، پلتفرم ابری ما داده‌های مهندسی‌شده خروجی را مستقیماً برای تولید (فایل‌های CAD/STL) به داشبورد یا ایمیل شما می‌فرستد.
          </p>
          <div class="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-3">
            <span class="text-xs font-bold text-slate-400 block tracking-wider uppercase">مراحل فرآیند ابری:</span>
            <ol class="text-xs text-slate-600 space-y-2.5 list-decimal list-inside font-medium">
              <li>ثبت نام رایگان و ساخت کد منحصربه‌فرد کلینیک/فروشگاه</li>
              <li>اشتراک‌گذاری کد با بیمار جهت شروع اسکن با موبایل</li>
              <li>پردازش تمام ابری هوش مصنوعی بدون نیاز به سخت‌افزار محلی</li>
              <li>دریافت مدل‌های سه بعدی با رزولوشن بالا (STL/OBJ) و معیارهای ارتوپدی کفی</li>
            </ol>
          </div>
        </div>
        <div class="lg:col-span-6 flex justify-center">
          <img :src="images.shopConcept" alt="ScanSoles Flow Concept" class="max-w-full h-auto drop-shadow-md rounded-2xl border border-white" />
        </div>
      </div>
    </section>

    <section id="indications" class="py-20 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <h2 class="text-3xl font-black text-slate-950 tracking-tight sm:text-4xl">
            تسکین موثر دردهای پا و مفاصل
          </h2>
          <p class="text-base text-slate-400">
            کفی‌های ارتوپدی سفارشی توسعه یافته بر پایه سیستم داده‌های کاملاً شخصی‌سازی‌شده، راحتی و توزیع فشار بهینه‌ای را برای مشکلات زیر تضمین می‌کنند:
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="(item, index) in indications" :key="index" class="bg-[#fafafa] border border-slate-100/80 rounded-xl p-6 hover:border-blue-500/30 hover:bg-white transition-all duration-300 group">
            <div class="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-base font-bold mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              0{{ index + 1 }}
            </div>
            <h3 class="font-bold text-slate-900 text-base mb-1.5">{{ item.title }}</h3>
            <p class="text-slate-400 text-xs leading-relaxed font-normal">{{ item.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <footer id="about" class="bg-slate-950 text-slate-400 py-16 border-t border-slate-900">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-12">
        <div class="space-y-4">
          <span class="text-2xl font-black text-white tracking-tighter">ScanSoles<span class="text-slate-500 font-light">®</span></span>
          <p class="text-xs leading-relaxed text-slate-400 font-normal">
            یک شرکت پیشرو در حوزه فناوری پزشکی ارتوپدی دیجیتال (Mass Customization) مستقر در زوریخ سوئیس. ما راه‌حل‌های پردازش ابری هوش مصنوعی را برای کلینیک‌ها، تکنسین‌ها و آزمایشگاه‌های ارتوپدی فراهم می‌کنیم.
          </p>
        </div>
        <div class="space-y-4">
          <h3 class="text-white font-bold text-sm tracking-wide">تجربه و اصالت ارتوپدی</h3>
          <p class="text-xs leading-relaxed text-slate-400 font-normal">
            توسعه‌یافته بر اساس بیش از ۷۰ سال سابقه و دانش فنی خانواده‌های ارتوپد برجسته سوئیس. سیستم ما پیشنهادهای پیکربندی بالینی کفی را بر پایه متدولوژی‌های معتبر بیومکانیک ارائه می‌دهد.
          </p>
        </div>
        <div class="space-y-4">
          <h3 class="text-white font-bold text-sm tracking-wide">اطلاعات رسمی دفتر سوئیس</h3>
          <ul class="text-xs space-y-2 font-sans text-left text-slate-400" dir="ltr">
            <li class="font-bold text-slate-300">ScanSoles AG</li>
            <li>Kreuzstrasse 46, 8008 Zürich, Switzerland</li>
            <li>E-Mail: info@scansoles.com</li>
            <li>UID: CHE-290.721.557</li>
          </ul>
        </div>
      </div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-900 text-center text-[10px] text-slate-600 font-medium">
        <p>© 2026 ScanSoles AG. تمامی حقوق معنوی و پلتفرم محفوظ است. توسعه یافته برای فرآیندهای مدرن CAD/CAM ارتوپدی فنی.</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// آدرس دقیق رندرهای دیجیتالی و تصاویر وکتور وکتور وب‌سایت اصلی ScanSoles
const images = ref({
  // رندر گرافیکی کفی ارتوپدی سه‌بعدی وکتور اصلی هیرو سایت
  heroMockup: 'https://www.scansoles.com/assets/images/hero-insole-mesh.svg', 
  // تصویر آنالیز ابری مش سه بعدی پا و اپلیکیشن موبایل از مستندات پرتال پلتفرم
  appScreen: 'https://www.scansoles.com/assets/images/3d-foot-scan-preview.png',
  // ماکاپ مراحل پردازش اطلاعات (فرم پزشکی، اسکن، خروجی داده) از سایت دیتا اسکن‌سولز
  shopConcept: 'https://www.scansoles.com/assets/images/shop-code-workflow.svg'
})

// ویژگی‌های کلیدی استخراج شده از مستندات رسمی برنامه
const features = ref([
  { title: 'ثبت پرونده بیومکانیک دیجیتال', desc: 'یک پرسشنامه پزشکی راهنمایی‌شده که به طور خودکار نواحی درد، علائم کلیدی و سطح فعالیت حرکتی بیمار را ثبت می‌کند.' },
  { title: 'مدل‌سازی سه بعدی با گوشی هوشمند', desc: 'بدون نیاز به اسکنرهای گران‌قیمت؛ پردازش تصویر ابری تنها با دوربین یک گوشی هوشمند استاندارد خروجی مهندسی تولید می‌کند.' },
  { title: 'خروجی‌های آماده تولید (Production-Grade)', desc: 'تحویل مستقیم فایل‌های سه بعدی با رزولوشن بالا (فرمت‌های STL و OBJ) همراه با بیش از ۱۲ شاخص بیومکانیک دقیق پا.' }
])

// لیست کاربردهای بالینی و نشانه‌های تسکین درد
const indications = ref([
  { title: 'پاهای دردناک و خسته (Aching Feet)', description: 'کاهش خستگی مفرط و دردهای مزمن ناشی از ایستادن‌های طولانی بر روی سطوح سخت.' },
  { title: 'احساس سنگینی در ساق پا (Heavy Legs)', description: 'بهبود توزیع فشار و تسهیل زنجیره بازگشت وریدی عضلات پایینی اندام تحتانی.' },
  { title: 'درد زانو و مفاصل (Knee & Joint Pain)', description: 'اصلاح راستای محور حرکتی پا و جذب ضربه‌های مکانیکی برای محافظت از غضروف زانو.' },
  { title: 'کمردردهای مرتبط (Associated Back Pain)', description: 'تعدیل ساختار استقرار مفاصل مچ پا جهت پایداری مرکز ثقل و کاهش فشارهای دیسک کمر.' },
  { title: 'آسیب‌های ورزشی (Sports-Related Discomfort)', description: 'کاهش تنش عضلانی حین دویدن و جلوگیری از سندرم‌های ناشی از فشار مکرر (Overuse).' },
  { title: 'درد تاندون آشیل (Achilles\' Tendon Pain)', description: 'تعدیل کشش تاندون آشیل از طریق تنظیم زوایای پاشنه و بهبود انحنای بیومکانیکی پا.' }
])
</script>

<style scoped>
/* افزودن فونت استاندارد و زیبای وزیرمتن برای ساختار فارسی */
@import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;600;800;950&display=swap');

div[dir="rtl"] {
  font-family: 'Vazirmatn', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
}

/* بهینه‌سازی ترنزیشن‌ها و استایل‌های جزئی افزوده شده */
html {
  scroll-behavior: smooth;
}
</style>