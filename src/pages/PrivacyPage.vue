<template>
  <div class="privacy-page">

    <div class="privacy-hero fade-in">
      <span class="section-tag">اسناد حقوقی</span>
      <h1>سیاست حریم خصوصی</h1>
      <p>آخرین بروزرسانی: {{ lastUpdated }}</p>
      <div class="hero-note">
        <span>🔒</span>
        حفاظت از اطلاعات شخصی شما برای ما یک تعهد قانونی و اخلاقی است — نه صرفاً یک الزام.
      </div>
    </div>

    <div class="quick-nav fade-in">
      <span class="nav-label">بخش‌های این سند:</span>
      <div class="nav-links">
        <a v-for="s in sections" :key="s.id" :href="`#${s.id}`" @click.prevent="scrollTo(s.id)">
          {{ s.title }}
        </a>
      </div>
    </div>

    <div class="privacy-content">

      <section id="intro" class="content-section fade-in">
        <h2><span class="sec-num">۱</span> معرفی و دامنه</h2>
        <p>این سیاست حریم خصوصی توسط <strong>شرکت ارتوز® (سهامی خاص)</strong> تنظیم شده و بر تمامی خدمات ارائه‌شده از طریق وب‌سایت و اپلیکیشن موبایل این شرکت حاکم است.</p>
        <p>با استفاده از خدمات ارتوز®، کاربر تأیید می‌کند که این سیاست را مطالعه کرده و با مفاد آن موافقت می‌نماید.</p>
        <div class="info-box">
          <strong>مبنای قانونی:</strong> این سیاست با رعایت قانون تجارت الکترونیک ایران (مصوب ۱۳۸۲) و قانون جرایم رایانه‌ای (مصوب ۱۳۸۸) تنظیم شده است.
        </div>
      </section>

      <section id="data-collect" class="content-section fade-in">
        <h2><span class="sec-num">۲</span> داده‌هایی که جمع‌آوری می‌کنیم</h2>
        <p>ارتوز® داده‌ها را در سه دسته کلی جمع‌آوری می‌کند:</p>

        <h3>الف) اطلاعات هویتی و تماس</h3>
        <ul>
          <li>نام و نام‌خانوادگی</li>
          <li>شماره موبایل</li>
          <li>آدرس ایمیل</li>
          <li>آدرس پستی (برای ارسال محصول)</li>
        </ul>

        <h3>ب) داده‌های پزشکی و بیومتریک</h3>
        <div class="warning-box">
          <strong>⚕️ داده‌های حساس:</strong> اطلاعات زیر در دسته داده‌های حساس قرار دارند و با بالاترین سطح امنیتی محافظت می‌شوند.
        </div>
        <ul>
          <li>تصاویر پا (برای اسکن سه‌بعدی)</li>
          <li>مدل سه‌بعدی پا</li>
          <li>اندازه‌گیری‌های ارتوپدی (۱۲ متریک)</li>
          <li>اطلاعات پرسشنامه پزشکی</li>
        </ul>

        <h3>ج) داده‌های فنی و کاربری</h3>
        <ul>
          <li>آدرس IP و اطلاعات دستگاه</li>
          <li>لاگ‌های دسترسی به سرویس</li>
          <li>کوکی‌های ضروری و تحلیلی (با رضایت کاربر)</li>
        </ul>
      </section>

      <section id="data-use" class="content-section fade-in">
        <h2><span class="sec-num">۳</span> نحوه استفاده از داده‌ها</h2>
        <p>داده‌های جمع‌آوری‌شده صرفاً برای اهداف زیر استفاده می‌شوند:</p>
        <div class="use-grid">
          <div class="use-item"><span class="use-icon">👟</span><div><strong>ارائه خدمات اصلی</strong><p>تولید و تحویل کفی طبی سفارشی بر اساس داده‌های اسکن و پرسشنامه شما.</p></div></div>
          <div class="use-item"><span class="use-icon">🏥</span><div><strong>مشاوره پزشکی</strong><p>انتقال داده به متخصص ارتوپدی جهت بررسی و تأیید — با رضایت صریح شما.</p></div></div>
          <div class="use-item"><span class="use-icon">📦</span><div><strong>مدیریت سفارش</strong><p>پردازش، تولید، ارسال و پیگیری سفارش و اطلاع‌رسانی از وضعیت آن.</p></div></div>
          <div class="use-item"><span class="use-icon">🔬</span><div><strong>بهبود الگوریتم</strong><p>آموزش مدل‌های هوش مصنوعی با داده‌های ناشناس‌سازی‌شده.</p></div></div>
        </div>
        <div class="warning-box red">
          <strong>🚫 موارد ممنوع:</strong> ارتوز® تحت هیچ شرایطی داده‌های شخصی شما را نمی‌فروشد یا برای اهداف تبلیغاتی شخص ثالث استفاده نمی‌کند.
        </div>
      </section>

      <section id="security" class="content-section fade-in">
        <h2><span class="sec-num">۴</span> امنیت و نگهداری داده‌ها</h2>

        <h3>تدابیر فنی</h3>
        <ul>
          <li>رمزنگاری داده در انتقال با TLS 1.3</li>
          <li>رمزنگاری داده در ذخیره‌سازی با AES-256</li>
          <li>پشتیبان‌گیری روزانه روی سرورهای جداگانه</li>
        </ul>

        <div class="retention-grid">
          <div class="retention-item"><strong>داده‌های سفارش</strong><span>۱۰ سال (الزام قانون مالیاتی)</span></div>
          <div class="retention-item"><strong>داده‌های پزشکی/اسکن</strong><span>۵ سال یا تا درخواست حذف</span></div>
          <div class="retention-item"><strong>لاگ‌های سیستمی</strong><span>۱ سال</span></div>
          <div class="retention-item"><strong>داده حساب کاربری</strong><span>تا بستن حساب + ۶ ماه</span></div>
        </div>
      </section>

      <section id="user-rights" class="content-section fade-in">
        <h2><span class="sec-num">۵</span> حقوق کاربران</h2>
        <div class="rights-grid">
          <div class="right-card"><div class="right-icon">👁️</div><h4>حق دسترسی</h4><p>می‌توانید نسخه کاملی از تمام داده‌های شخصی‌تان را درخواست کنید.</p></div>
          <div class="right-card"><div class="right-icon">✏️</div><h4>حق اصلاح</h4><p>در صورت نادرست بودن اطلاعات، می‌توانید درخواست اصلاح دهید.</p></div>
          <div class="right-card"><div class="right-icon">🗑️</div><h4>حق حذف</h4><p>می‌توانید درخواست حذف داده‌هایتان را بدهید.</p></div>
          <div class="right-card"><div class="right-icon">📤</div><h4>حق انتقال</h4><p>داده‌هایتان را در قالب JSON/CSV دریافت کنید.</p></div>
          <div class="right-card"><div class="right-icon">⏸️</div><h4>حق محدودسازی</h4><p>می‌توانید پردازش داده‌هایتان را در موارد خاص محدود کنید.</p></div>
          <div class="right-card"><div class="right-icon">🚫</div><h4>حق اعتراض</h4><p>می‌توانید با پردازش داده برای اهداف خاص مخالفت کنید.</p></div>
        </div>
        <div class="info-box">
          <strong>نحوه اعمال حقوق:</strong> درخواست‌های خود را به ایمیل <a href="mailto:privacy@orotez.ir">privacy@orotez.ir</a> ارسال کنید. ظرف ۱۴ روز کاری پاسخ خواهید گرفت.
        </div>
      </section>

      <section id="cookies" class="content-section fade-in">
        <h2><span class="sec-num">۶</span> کوکی‌ها و ردیابی</h2>
        <div class="cookie-grid">
          <div class="cookie-item required">
            <div class="cookie-header"><span>🔒 ضروری</span><span class="cookie-badge always">همیشه فعال</span></div>
            <p>نشست کاربری، احراز هویت، امنیت فرم. بدون این کوکی‌ها سایت کار نمی‌کند.</p>
          </div>
          <div class="cookie-item analytics">
            <div class="cookie-header"><span>📊 تحلیلی</span><span class="cookie-badge optional">با رضایت</span></div>
            <p>آمار بازدید و رفتار کاربری برای بهبود تجربه — داده‌ها ناشناس است.</p>
          </div>
        </div>
      </section>

      <section id="changes" class="content-section fade-in">
        <h2><span class="sec-num">۷</span> تغییرات در این سیاست</h2>
        <p>ارتوز® حق دارد این سیاست را به‌روزرسانی کند. در صورت تغییرات اساسی حداقل ۳۰ روز قبل از اجرا از طریق ایمیل اطلاع‌رسانی می‌شود.</p>
      </section>

      <section id="contact-us" class="content-section fade-in">
        <h2><span class="sec-num">۸</span> تماس با مسئول حریم خصوصی</h2>
        <div class="contact-grid">
          <div class="contact-block">
            <strong>مسئول حفاظت از داده (DPO)</strong>
            <span>📧 privacy@orotez.ir</span>
            <span>⏱️ پاسخ: حداکثر ۱۴ روز کاری</span>
          </div>
          <div class="contact-block">
            <strong>گزارش نقض امنیتی</strong>
            <span>📧 security@orotez.ir</span>
            <span>⏱️ پاسخ: حداکثر ۲۴ ساعت</span>
          </div>
        </div>
      </section>

    </div>

    <div class="privacy-footer fade-in">
      <p>این سند آخرین بار در <strong>{{ lastUpdated }}</strong> بروزرسانی شده است.</p>
      <div class="footer-links">
        <RouterLink to="/faq">سوالات متداول</RouterLink>
        <RouterLink to="/auth">تماس با ما</RouterLink>
        <RouterLink to="/">بازگشت به صفحه اصلی</RouterLink>
      </div>
    </div>

  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import { useSeo } from '@/composables/useSeo'

useSeo({
  title: 'سیاست حریم خصوصی — نحوه حفاظت از اطلاعات شما',
  description: 'سیاست حریم خصوصی ارتوز® — نحوه جمع‌آوری، استفاده و حفاظت از داده‌های شخصی و پزشکی کاربران.',
  keywords: 'حریم خصوصی کفی طبی, سیاست حریم خصوصی, حفاظت داده',
  path: 'privacy',
})

const lastUpdated = '۱ خرداد ۱۴۰۳'

const sections = [
  { id: 'intro',       title: 'معرفی'          },
  { id: 'data-collect',title: 'جمع‌آوری داده'  },
  { id: 'data-use',    title: 'استفاده از داده' },
  { id: 'security',    title: 'امنیت'           },
  { id: 'user-rights', title: 'حقوق کاربران'   },
  { id: 'cookies',     title: 'کوکی‌ها'         },
  { id: 'changes',     title: 'تغییرات'         },
  { id: 'contact-us',  title: 'تماس'            },
]

function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<style scoped>
.privacy-page { padding-top: 80px; background: var(--dark); min-height: 100vh; }

.privacy-hero {
  background: var(--dark2); padding: 80px 8% 60px;
  border-bottom: 1px solid var(--border); text-align: center;
}

.privacy-hero h1 { font-size: clamp(2rem, 4vw, 2.8rem); font-weight: 900; color: #fff; margin: 12px 0 8px; }
.privacy-hero > p { color: var(--muted); font-size: .9rem; margin-bottom: 24px; }

.hero-note {
  display: inline-flex; align-items: center; gap: 10px;
  background: rgba(59,130,246,.1); border: 1px solid rgba(59,130,246,.25);
  color: var(--text); padding: 12px 24px; border-radius: 12px;
  font-size: .9rem; max-width: 580px; text-align: right;
}

.quick-nav {
  background: var(--dark3); padding: 20px 8%;
  display: flex; align-items: flex-start; gap: 16px; flex-wrap: wrap;
  border-bottom: 1px solid var(--border); position: sticky; top: 80px; z-index: 10;
}

.nav-label { font-size: .78rem; color: var(--muted); font-weight: 600; white-space: nowrap; padding-top: 4px; }
.nav-links  { display: flex; flex-wrap: wrap; gap: 8px; }

.nav-links a {
  color: var(--muted); text-decoration: none; font-size: .78rem;
  background: var(--card-bg); border: 1px solid var(--border);
  padding: 4px 12px; border-radius: 50px; transition: color .2s, border-color .2s;
}
.nav-links a:hover { color: var(--accent2); border-color: rgba(59,130,246,.4); }

.privacy-content { max-width: 900px; margin: 0 auto; padding: 0 6%; }

.content-section { padding: 56px 0 0; border-bottom: 1px solid var(--border); }
.content-section:last-child { border-bottom: none; }

.content-section h2 {
  font-size: 1.4rem; font-weight: 800; color: #fff; margin-bottom: 20px;
  display: flex; align-items: center; gap: 12px;
}

.sec-num {
  width: 36px; height: 36px; border-radius: 10px;
  background: linear-gradient(135deg, var(--accent), #1d4ed8);
  display: flex; align-items: center; justify-content: center;
  font-size: .85rem; font-weight: 900; color: #fff; flex-shrink: 0;
}

.content-section h3 { font-size: 1rem; font-weight: 700; color: var(--accent2); margin: 24px 0 12px; }
.content-section p  { color: var(--muted); font-size: .93rem; line-height: 1.85; margin-bottom: 14px; }
.content-section ul { margin: 0 0 16px 0; padding-right: 20px; }
.content-section li { color: var(--muted); font-size: .9rem; line-height: 1.8; margin-bottom: 6px; }
.content-section a  { color: var(--accent2); }

.info-box {
  background: rgba(59,130,246,.08); border: 1px solid rgba(59,130,246,.25);
  border-radius: 10px; padding: 16px 20px; font-size: .88rem; color: var(--text);
  line-height: 1.75; margin: 16px 0;
}

.warning-box {
  background: rgba(245,158,11,.08); border: 1px solid rgba(245,158,11,.3);
  border-radius: 10px; padding: 14px 18px; font-size: .88rem; color: var(--text);
  line-height: 1.75; margin: 16px 0;
}

.warning-box.red { background: rgba(239,68,68,.08); border-color: rgba(239,68,68,.3); }

.use-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin: 20px 0; }

.use-item {
  display: flex; gap: 14px; align-items: flex-start;
  background: var(--card-bg); border: 1px solid var(--border); border-radius: 10px; padding: 16px;
}

.use-icon { font-size: 1.5rem; flex-shrink: 0; }
.use-item strong { display: block; color: #fff; font-size: .9rem; margin-bottom: 4px; }
.use-item p { color: var(--muted); font-size: .83rem; line-height: 1.6; margin: 0; }

.retention-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin: 16px 0; }

.retention-item {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: 10px; padding: 14px 16px; display: flex; flex-direction: column; gap: 6px;
}

.retention-item strong { color: #fff; font-size: .88rem; }
.retention-item span   { color: var(--accent2); font-size: .82rem; font-weight: 600; }

.rights-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 20px 0; }

.right-card {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: 12px; padding: 24px 18px; text-align: center; transition: border-color .2s;
}

.right-card:hover { border-color: rgba(59,130,246,.4); }
.right-icon    { font-size: 1.8rem; margin-bottom: 10px; }
.right-card h4 { font-size: .95rem; font-weight: 700; color: #fff; margin-bottom: 8px; }
.right-card p  { font-size: .82rem; color: var(--muted); line-height: 1.7; }

.cookie-grid { display: flex; flex-direction: column; gap: 12px; margin: 16px 0; }

.cookie-item {
  background: var(--card-bg); border: 1px solid var(--border); border-radius: 10px; padding: 16px 20px;
}

.cookie-item.required  { border-color: rgba(22,163,74,.3); }
.cookie-item.analytics { border-color: rgba(59,130,246,.3); }

.cookie-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 8px; font-weight: 600; color: #fff;
}

.cookie-badge { font-size: .7rem; font-weight: 700; padding: 2px 10px; border-radius: 50px; }
.cookie-badge.always   { background: rgba(22,163,74,.2); color: #4ade80; }
.cookie-badge.optional { background: rgba(59,130,246,.2); color: var(--accent2); }

.cookie-item p { font-size: .85rem; color: var(--muted); line-height: 1.7; margin: 0; }

.contact-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 20px 0; }

.contact-block {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: 10px; padding: 20px; display: flex; flex-direction: column; gap: 6px;
}

.contact-block strong { color: #fff; font-size: .9rem; margin-bottom: 4px; }
.contact-block span   { color: var(--muted); font-size: .83rem; }

.privacy-footer {
  text-align: center; padding: 48px 8%; border-top: 1px solid var(--border);
  background: var(--dark2); margin-top: 60px;
}

.privacy-footer p { color: var(--muted); font-size: .88rem; margin-bottom: 20px; }
.privacy-footer strong { color: #fff; }

.footer-links { display: flex; gap: 24px; justify-content: center; flex-wrap: wrap; }

.footer-links a {
  color: var(--muted); text-decoration: none; font-size: .88rem; transition: color .2s;
}

.footer-links a:hover { color: var(--accent2); }

@media (max-width: 640px) {
  .quick-nav { position: static; }
}
</style>
