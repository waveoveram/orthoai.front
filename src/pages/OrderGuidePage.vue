<template>
  <div class="guide-page" dir="rtl">

    <!-- ══ Hero ══════════════════════════════════════════════════════════════ -->
    <div class="guide-hero fade-in">
      <div class="guide-hero-badge">📋 راهنمای سفارش</div>
      <h1>چطور سفارش کفی طبی ثبت کنم؟</h1>
      <p>در چند دقیقه، اطلاعات بیمار و عکس‌های مورد نیاز را ثبت کنید تا کارشناس ما پرونده شما را بررسی کند.</p>
      <div class="guide-steps-summary">
        <div class="gss-item" v-for="s in stepsSummary" :key="s.n">
          <span class="gss-num">{{ s.n }}</span>
          <span class="gss-lbl">{{ s.label }}</span>
        </div>
      </div>
    </div>

    <!-- ══ Step 1: ورود / ثبت‌نام ════════════════════════════════════════════ -->
    <section class="guide-section fade-in" id="step1">
      <div class="gs-marker blue">
        <span class="gs-step-num">۱</span>
        <div class="gs-step-line"></div>
      </div>
      <div class="gs-content">
        <div class="gs-head">
          <span class="gs-icon">🔐</span>
          <h2>ورود به سایت</h2>
        </div>
        <p class="gs-desc">برای ثبت سفارش باید وارد حساب کاربری خود شوید. اگر قبلاً ثبت‌نام نکرده‌اید، یک حساب رایگان بسازید.</p>
        <div class="gs-tips">
          <div class="gs-tip">
            <span class="tip-icon">✅</span>
            <span>با شماره موبایل ایرانی یا ایمیل ثبت‌نام کنید</span>
          </div>
          <div class="gs-tip">
            <span class="tip-icon">✅</span>
            <span>پس از ورود، از منوی داشبورد گزینه «سفارش جدید» را انتخاب کنید</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ══ Step 2: مشخصات بیمار ═══════════════════════════════════════════════ -->
    <section class="guide-section fade-in" id="step2">
      <div class="gs-marker green">
        <span class="gs-step-num">۲</span>
        <div class="gs-step-line"></div>
      </div>
      <div class="gs-content">
        <div class="gs-head">
          <span class="gs-icon">👤</span>
          <h2>مشخصات بیمار</h2>
        </div>
        <p class="gs-desc">اطلاعات فیزیکی فرد نیازمند کفی طبی را وارد کنید. اگر سفارش برای خودتان است تیک «سفارش برای خودم است» را بزنید.</p>

        <div class="gs-card-grid">
          <div class="gs-info-card">
            <div class="gic-icon" style="background:#dbeafe;color:#2563eb">📏</div>
            <div class="gic-body">
              <strong>قد (سانتی‌متر)</strong>
              <p>قد واقعی بیمار را با دقت وارد کنید — مثلاً ۱۷۵</p>
            </div>
          </div>
          <div class="gs-info-card">
            <div class="gic-icon" style="background:#dcfce7;color:#16a34a">⚖️</div>
            <div class="gic-body">
              <strong>وزن (کیلوگرم)</strong>
              <p>وزن دقیق بیمار را بنویسید — مثلاً ۷۲.۵</p>
            </div>
          </div>
          <div class="gs-info-card">
            <div class="gic-icon" style="background:#fce7f3;color:#db2777">👶</div>
            <div class="gic-body">
              <strong>سفارش برای دیگری</strong>
              <p>اگر برای کودک یا همراه سفارش می‌دهید، تیک را بردارید و نام + تاریخ تولد را وارد کنید</p>
            </div>
          </div>
        </div>

        <div class="gs-warning">
          <span>⚠️</span>
          <span>قد و وزن <strong>الزامی</strong> هستند. بدون آن‌ها نمی‌توان سفارش را نهایی کرد.</span>
        </div>
      </div>
    </section>

    <!-- ══ Step 3: عکس‌های ارزیابی ════════════════════════════════════════════ -->
    <section class="guide-section fade-in" id="step3">
      <div class="gs-marker violet">
        <span class="gs-step-num">۳</span>
        <div class="gs-step-line"></div>
      </div>
      <div class="gs-content">
        <div class="gs-head">
          <span class="gs-icon">📷</span>
          <h2>ثبت ۸ عکس ارزیابی</h2>
          <span class="gs-badge required">الزامی</span>
        </div>
        <p class="gs-desc">این مهم‌ترین قسمت فرم است. باید <strong>دقیقاً ۸ عکس</strong> از وضعیت پا و کفش بگیرید. روی هر کارت عکس کلیک کنید تا دوربین باز شود.</p>

        <!-- گرید ۸ عکس نمونه -->
        <div class="photo-guide-grid">
          <div v-for="ph in photoGuide" :key="ph.n" class="pgc">
            <div class="pgc-num">{{ ph.n }}</div>
            <div class="pgc-img-wrap">
              <img
                :src="`/img/${ph.imgFile}`"
                :alt="ph.label"
                class="pgc-sample-img"
                @error="onImgError($event, ph.bgColor)"
              />
              <span class="pgc-direction-badge">{{ ph.direction }}</span>
            </div>
            <div class="pgc-label">{{ ph.label }}</div>
            <div class="pgc-hint">{{ ph.hint }}</div>
          </div>
        </div>

        <!-- نکات مهم عکاسی -->
        <div class="photo-tips-box">
          <h3>💡 نکات مهم برای گرفتن عکس خوب</h3>
          <div class="pt-grid">
            <div class="pt-item good">
              <span class="pt-icon">✅</span>
              <div>
                <strong>نور کافی داشته باشید</strong>
                <p>در فضای روشن یا زیر نور طبیعی عکس بگیرید</p>
              </div>
            </div>
            <div class="pt-item good">
              <span class="pt-icon">✅</span>
              <div>
                <strong>راهنمای موقعیت را رعایت کنید</strong>
                <p>هنگام عکاسی یک الگوی شفاف روی صفحه نمایش می‌شود — پا را دقیقاً در آن قرار دهید</p>
              </div>
            </div>
            <div class="pt-item good">
              <span class="pt-icon">✅</span>
              <div>
                <strong>فاصله ۳۰–۵۰ سانتی‌متری دوربین</strong>
                <p>نه خیلی نزدیک نه خیلی دور؛ پا باید کل کادر را پر کند</p>
              </div>
            </div>
            <div class="pt-item bad">
              <span class="pt-icon">❌</span>
              <div>
                <strong>از جوراب عکس نگیرید</strong>
                <p>برای نمای کف و جانبی، پا باید برهنه باشد</p>
              </div>
            </div>
            <div class="pt-item bad">
              <span class="pt-icon">❌</span>
              <div>
                <strong>عکس تاریک یا تار نفرستید</strong>
                <p>عکس‌های بی‌کیفیت توسط کارشناس رد می‌شوند و باید مجدداً ارسال شوند</p>
              </div>
            </div>
            <div class="pt-item bad">
              <span class="pt-icon">❌</span>
              <div>
                <strong>سوژه را حرکت ندهید</strong>
                <p>هنگام عکاسی پا باید کاملاً ثابت باشد</p>
              </div>
            </div>
          </div>
        </div>

        <!-- جزئیات هر عکس -->
        <div class="photo-detail-list">
          <div v-for="ph in photoGuide" :key="ph.n + '-detail'" class="pdl-item">
            <div class="pdl-num" :style="{ background: ph.bgColor }">{{ ph.n }}</div>
            <div class="pdl-body">
              <strong>{{ ph.label }}</strong>
              <p>{{ ph.detail }}</p>
            </div>
          </div>
        </div>

      </div>
    </section>

    <!-- ══ Step 4: مستندات تکمیلی ═════════════════════════════════════════════ -->
    <section class="guide-section fade-in" id="step4">
      <div class="gs-marker teal">
        <span class="gs-step-num">۴</span>
        <div class="gs-step-line"></div>
      </div>
      <div class="gs-content">
        <div class="gs-head">
          <span class="gs-icon">📎</span>
          <h2>مستندات تکمیلی</h2>
          <span class="gs-badge optional">اختیاری</span>
        </div>
        <p class="gs-desc">اگر گزارش پزشکی، توضیحات صوتی یا ویدیو راه رفتن دارید، می‌توانید پیوست کنید. این موارد به کارشناس کمک می‌کنند کفی دقیق‌تری طراحی کنند.</p>

        <div class="gs-card-grid">
          <div class="gs-info-card">
            <div class="gic-icon" style="background:#fef9c3;color:#ca8a04">📄</div>
            <div class="gic-body">
              <strong>فایل PDF یا Word</strong>
              <p>گزارش پزشک، رادیولوژی، یا هر سند مرتبط دیگری را اینجا آپلود کنید</p>
            </div>
          </div>
          <div class="gs-info-card">
            <div class="gic-icon" style="background:#fce7f3;color:#db2777">🎙️</div>
            <div class="gic-body">
              <strong>توضیحات صوتی</strong>
              <p>اگر درد یا مشکل خاصی دارید که بهتر است توضیح دهید، یک پیام صوتی ضبط کنید</p>
            </div>
          </div>
          <div class="gs-info-card">
            <div class="gic-icon" style="background:#ede9fe;color:#7c3aed">🎥</div>
            <div class="gic-body">
              <strong>ویدیوی راه رفتن</strong>
              <p>یک ویدیوی کوتاه ۱۰–۳۰ ثانیه از نحوه راه رفتن بیمار — بسیار مفید برای تحلیل پوستچر</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ══ Step 5: آدرس تحویل ═════════════════════════════════════════════════ -->
    <section class="guide-section fade-in" id="step5">
      <div class="gs-marker orange">
        <span class="gs-step-num">۵</span>
        <div class="gs-step-line"></div>
      </div>
      <div class="gs-content">
        <div class="gs-head">
          <span class="gs-icon">📍</span>
          <h2>آدرس تحویل</h2>
          <span class="gs-badge optional">اختیاری</span>
        </div>
        <p class="gs-desc">آدرسی که می‌خواهید کفی طبی به آن تحویل داده شود را انتخاب کنید. اگر آدرسی ثبت نشده، ابتدا از بخش «آدرس‌های من» آدرس اضافه کنید.</p>
        <div class="gs-tips">
          <div class="gs-tip">
            <span class="tip-icon">ℹ️</span>
            <span>می‌توانید چند آدرس داشته باشید و در هر سفارش یکی را انتخاب کنید</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ══ Step 6: ثبت نهایی ══════════════════════════════════════════════════ -->
    <section class="guide-section fade-in" id="step6">
      <div class="gs-marker indigo">
        <span class="gs-step-num">۶</span>
      </div>
      <div class="gs-content">
        <div class="gs-head">
          <span class="gs-icon">🚀</span>
          <h2>ثبت نهایی سفارش</h2>
        </div>
        <p class="gs-desc">پس از تکمیل همه ۸ عکس و اطلاعات بیمار، دکمه «ثبت سفارش» فعال می‌شود. پیش از آن می‌توانید سفارش را به عنوان پیش‌نویس ذخیره کنید.</p>

        <div class="flow-steps">
          <div class="flow-item">
            <div class="fi-bubble">💾</div>
            <div class="fi-text">
              <strong>ذخیره پیش‌نویس</strong>
              <p>اگر عکس‌ها را آماده ندارید، می‌توانید سفارش را ذخیره کرده و بعداً تکمیل کنید</p>
            </div>
          </div>
          <div class="flow-arrow">←</div>
          <div class="flow-item">
            <div class="fi-bubble">✔️</div>
            <div class="fi-text">
              <strong>ثبت سفارش</strong>
              <p>پس از ثبت، سفارش به «در انتظار کارشناسی» می‌رود</p>
            </div>
          </div>
          <div class="flow-arrow">←</div>
          <div class="flow-item">
            <div class="fi-bubble">🔍</div>
            <div class="fi-text">
              <strong>بررسی کارشناس</strong>
              <p>کارشناس عکس‌ها را بررسی می‌کند — اگر عکسی مشکل داشته باشد به شما اطلاع داده می‌شود</p>
            </div>
          </div>
          <div class="flow-arrow">←</div>
          <div class="flow-item">
            <div class="fi-bubble">🏭</div>
            <div class="fi-text">
              <strong>ساخت در کارگاه</strong>
              <p>پس از تایید کارشناس، کفی طبی سفارشی شما ساخته می‌شود</p>
            </div>
          </div>
          <div class="flow-arrow">←</div>
          <div class="flow-item">
            <div class="fi-bubble">📦</div>
            <div class="fi-text">
              <strong>ارسال به شما</strong>
              <p>کفی آماده تحویل داده می‌شود</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ══ CTA ════════════════════════════════════════════════════════════════ -->
    <div class="guide-cta fade-in">
      <div class="gcta-card">
        <span class="gcta-icon">🎯</span>
        <h3>آماده‌اید؟ سفارش خود را ثبت کنید</h3>
        <p>فرایند ثبت سفارش حدود ۱۰ دقیقه طول می‌کشد.</p>
        <router-link to="/dashboard" class="gcta-btn">شروع سفارش</router-link>
      </div>
    </div>

  </div>
</template>

<script setup>
const stepsSummary = [
  { n: '۱', label: 'ورود به سایت' },
  { n: '۲', label: 'مشخصات بیمار' },
  { n: '۳', label: '۸ عکس ارزیابی' },
  { n: '۴', label: 'مستندات تکمیلی' },
  { n: '۵', label: 'آدرس تحویل' },
  { n: '۶', label: 'ثبت نهایی' },
]

const photoGuide = [
  {
    n: '۱', imgFile: 'p1.jpg', bgColor: '#dbeafe',
    label: 'نمای روبرو', direction: 'از جلو',
    hint: 'بیمار روبروی دوربین بایستد',
    detail: 'بیمار روی یک سطح صاف بایستد و دوربین از جلو، در ارتفاع زانو قرار گیرد. هر دو پا باید در تصویر باشند. فاصله تقریبی: ۵۰ سانتی‌متر.',
  },
  {
    n: '۲', imgFile: 'p2.jpg', bgColor: '#dcfce7',
    label: 'نمای پشت', direction: 'از پشت',
    hint: 'بیمار پشت به دوربین بایستد',
    detail: 'همان حالت ایستاده، اما بیمار پشت به دوربین می‌ایستد. تمرکز روی پاشنه و قوس پشتی مچ پا است.',
  },
  {
    n: '۳', imgFile: 'p3.jpg', bgColor: '#fce7f3',
    label: 'جانبی داخلی راست', direction: 'داخل راست',
    hint: 'سمت داخل پای راست',
    detail: 'دوربین را در سمت داخلی پای راست (کنار انگشت شست) در ارتفاع زانو قرار دهید. قوس کف پا در این عکس مشخص می‌شود.',
  },
  {
    n: '۴', imgFile: 'p4.jpg', bgColor: '#fef9c3',
    label: 'جانبی داخلی چپ', direction: 'داخل چپ',
    hint: 'سمت داخل پای چپ',
    detail: 'دقیقاً مثل عکس قبلی، اما برای پای چپ. دوربین را در کنار انگشت شست پای چپ قرار دهید.',
  },
  {
    n: '۵', imgFile: 'p5.jpg', bgColor: '#ede9fe',
    label: 'کف پای راست', direction: 'از زیر',
    hint: 'کف پای راست برهنه',
    detail: 'پای راست را بالا بیاورید یا روی یک سطح شیشه‌ای بگذارید. دوربین باید کاملاً زیر پا باشد و کل کف پا در کادر باشد. پا باید برهنه باشد.',
  },
  {
    n: '۶', imgFile: 'p6.jpg', bgColor: '#fce7f3',
    label: 'کف پای چپ', direction: 'از زیر',
    hint: 'کف پای چپ برهنه',
    detail: 'همان روش عکس قبلی، برای پای چپ. اگر دسترسی به سطح شیشه‌ای ندارید، بیمار می‌تواند روی صندلی بنشیند و پا را دراز کند.',
  },
  {
    n: '۷', imgFile: 'p7.jpg', bgColor: '#d1fae5',
    label: 'کفی کفش فعلی', direction: 'از بالا',
    hint: 'کفی داخل کفش را بیرون بیاورید',
    detail: 'کفی داخل کفش روزانه بیمار را بیرون بیاورید و روی یک سطح روشن قرار دهید. هر دو کفی (راست و چپ) را کنار هم بگذارید و از بالا عکس بگیرید.',
  },
  {
    n: '۸', imgFile: 'p8.jpg', bgColor: '#fee2e2',
    label: 'عکس اندازه‌گیری', direction: 'از بالا — A4',
    hint: 'پای راست روی کاغذ A4، سه گوشه در کادر',
    detail: 'یک برگ کاغذ A4 سفید روی زمین بگذارید و پای راست بیمار را روی آن قرار دهید. دوربین را از بالا و کاملاً عمود بر زمین نگه دارید. سه شرط مهم: ۱) سه گوشه کاغذ باید در کادر دیده شوند. ۲) از نوک شست تا انتهای پاشنه کاملاً در تصویر باشد. ۳) هیچ بخشی از پا خارج از کادر نباشد. این عکس پایه محاسبه دقیق طول و عرض پا است.',
  },
]

const onImgError = (e, bgColor) => {
  // جایگزین موقت تا عکس‌های واقعی آپلود شوند
  const canvas = document.createElement('canvas')
  canvas.width = 200; canvas.height = 200
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = bgColor
  ctx.fillRect(0, 0, 200, 200)
  ctx.fillStyle = '#94a3b8'
  ctx.font = '14px Tahoma'
  ctx.textAlign = 'center'
  ctx.fillText('عکس نمونه', 100, 95)
  ctx.fillText('به زودی', 100, 115)
  e.target.src = canvas.toDataURL()
}
</script>

<style scoped>
/* ── Global ── */
.guide-page {
  font-family: 'Vazirmatn', 'Tahoma', sans-serif;
  direction: rtl;
  color: #1e293b;
  background: #f8fafc;
  min-height: 100vh;
}

/* ── Hero ── */
.guide-hero {
  background: linear-gradient(135deg, #1e40af 0%, #7c3aed 100%);
  color: #fff;
  text-align: center;
  padding: 80px 24px 60px;
}
.guide-hero-badge {
  display: inline-block;
  background: rgba(255,255,255,.18);
  border: 1px solid rgba(255,255,255,.3);
  border-radius: 100px;
  padding: 6px 20px;
  font-size: 14px;
  margin-bottom: 20px;
  backdrop-filter: blur(8px);
}
.guide-hero h1 {
  font-size: clamp(24px, 5vw, 42px);
  font-weight: 800;
  margin: 0 0 16px;
}
.guide-hero p {
  font-size: 17px;
  opacity: .88;
  max-width: 560px;
  margin: 0 auto 36px;
  line-height: 1.8;
}
.guide-steps-summary {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  max-width: 700px;
  margin: 0 auto;
}
.gss-item {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255,255,255,.15);
  border-radius: 100px;
  padding: 8px 16px;
  font-size: 14px;
}
.gss-num {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(255,255,255,.9);
  color: #1e40af;
  font-weight: 700;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ── Section ── */
.guide-section {
  display: flex;
  gap: 0;
  max-width: 900px;
  margin: 0 auto;
  padding: 48px 24px 0;
}
.gs-marker {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  padding-top: 6px;
}
.gs-step-num {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  flex-shrink: 0;
}
.gs-step-line {
  width: 2px;
  flex: 1;
  min-height: 40px;
  margin-top: 10px;
  border-radius: 2px;
  opacity: .25;
}
.gs-marker.blue   .gs-step-num { background: #3b82f6; }
.gs-marker.blue   .gs-step-line { background: #3b82f6; }
.gs-marker.green  .gs-step-num { background: #22c55e; }
.gs-marker.green  .gs-step-line { background: #22c55e; }
.gs-marker.violet .gs-step-num { background: #8b5cf6; }
.gs-marker.violet .gs-step-line { background: #8b5cf6; }
.gs-marker.teal   .gs-step-num { background: #14b8a6; }
.gs-marker.teal   .gs-step-line { background: #14b8a6; }
.gs-marker.orange .gs-step-num { background: #f97316; }
.gs-marker.orange .gs-step-line { background: #f97316; }
.gs-marker.indigo .gs-step-num { background: #6366f1; }

.gs-content {
  flex: 1;
  padding-right: 24px;
  padding-bottom: 40px;
}
.gs-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.gs-icon { font-size: 26px; }
.gs-head h2 { font-size: 22px; font-weight: 700; margin: 0; }
.gs-badge {
  font-size: 12px;
  padding: 3px 12px;
  border-radius: 100px;
  font-weight: 600;
}
.gs-badge.required { background: #fee2e2; color: #dc2626; }
.gs-badge.optional { background: #dcfce7; color: #16a34a; }

.gs-desc {
  font-size: 16px;
  line-height: 1.8;
  color: #475569;
  margin-bottom: 20px;
}

/* ── Tips ── */
.gs-tips { display: flex; flex-direction: column; gap: 10px; }
.gs-tip {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 15px;
  color: #334155;
  background: #f1f5f9;
  padding: 12px 16px;
  border-radius: 10px;
}
.tip-icon { font-size: 18px; flex-shrink: 0; margin-top: 1px; }

/* ── Card grid ── */
.gs-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}
.gs-info-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 1px 4px rgba(0,0,0,.05);
}
.gic-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}
.gic-body strong { font-size: 14px; display: block; margin-bottom: 4px; color: #1e293b; }
.gic-body p { font-size: 13px; color: #64748b; margin: 0; line-height: 1.6; }

/* ── Warning ── */
.gs-warning {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 10px;
  padding: 12px 16px;
  font-size: 14px;
  color: #92400e;
}

/* ── Photo guide grid ── */
.photo-guide-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
  margin-bottom: 28px;
}
.pgc {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  overflow: hidden;
  text-align: center;
  box-shadow: 0 1px 4px rgba(0,0,0,.05);
  transition: transform .2s, box-shadow .2s;
}
.pgc:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,.1); }
.pgc-num {
  position: absolute;
  top: 8px; right: 8px;
  width: 24px; height: 24px;
  background: #6366f1;
  color: #fff;
  border-radius: 50%;
  font-size: 12px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  z-index: 2;
  box-shadow: 0 2px 6px rgba(99,102,241,.4);
}
.pgc-img-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 3/4;
  overflow: hidden;
  background: #f1f5f9;
}
.pgc-sample-img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
  transition: transform .3s;
}
.pgc:hover .pgc-sample-img { transform: scale(1.04); }
.pgc-direction-badge {
  position: absolute;
  bottom: 6px; left: 50%; transform: translateX(-50%);
  background: rgba(0,0,0,.55);
  color: #fff;
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 100px;
  white-space: nowrap;
  backdrop-filter: blur(4px);
}
.pgc-label {
  font-size: 12px; font-weight: 700; color: #1e293b;
  padding: 8px 8px 2px;
}
.pgc-hint {
  font-size: 10px; color: #64748b; line-height: 1.5;
  padding: 0 8px 10px;
}

/* ── Photo tips box ── */
.photo-tips-box {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 20px;
  margin-bottom: 24px;
}
.photo-tips-box h3 { font-size: 15px; font-weight: 700; margin: 0 0 16px; }
.pt-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
@media (max-width: 600px) { .pt-grid { grid-template-columns: 1fr; } }
.pt-item {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 12px;
  border-radius: 10px;
  font-size: 13px;
}
.pt-item.good { background: #f0fdf4; }
.pt-item.bad  { background: #fff1f2; }
.pt-icon { font-size: 18px; flex-shrink: 0; margin-top: 1px; }
.pt-item strong { display: block; font-size: 13px; margin-bottom: 3px; }
.pt-item p { margin: 0; color: #64748b; line-height: 1.5; }

/* ── Photo detail list ── */
.photo-detail-list { display: flex; flex-direction: column; gap: 10px; }
.pdl-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 14px 16px;
}
.pdl-num {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  color: #1e293b;
  flex-shrink: 0;
}
.pdl-body strong { font-size: 14px; font-weight: 700; display: block; margin-bottom: 4px; }
.pdl-body p { font-size: 13px; color: #64748b; margin: 0; line-height: 1.7; }

/* ── Flow steps ── */
.flow-steps {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 8px;
  margin-top: 16px;
}
.flow-item {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 14px;
  flex: 1;
  min-width: 130px;
  max-width: 180px;
  text-align: center;
  box-shadow: 0 1px 4px rgba(0,0,0,.05);
}
.fi-bubble { font-size: 28px; margin-bottom: 8px; }
.fi-text strong { font-size: 13px; display: block; margin-bottom: 4px; }
.fi-text p { font-size: 11px; color: #64748b; margin: 0; line-height: 1.5; }
.flow-arrow { font-size: 22px; color: #cbd5e1; align-self: center; }

/* ── CTA ── */
.guide-cta {
  padding: 60px 24px;
  text-align: center;
}
.gcta-card {
  background: linear-gradient(135deg, #1e40af 0%, #7c3aed 100%);
  color: #fff;
  border-radius: 20px;
  padding: 48px 32px;
  max-width: 500px;
  margin: 0 auto;
}
.gcta-icon { font-size: 44px; display: block; margin-bottom: 16px; }
.gcta-card h3 { font-size: 22px; font-weight: 700; margin: 0 0 8px; }
.gcta-card p { opacity: .85; margin-bottom: 28px; }
.gcta-btn {
  display: inline-block;
  background: #fff;
  color: #1e40af;
  font-weight: 700;
  padding: 12px 36px;
  border-radius: 100px;
  text-decoration: none;
  font-size: 15px;
  transition: transform .15s;
}
.gcta-btn:hover { transform: scale(1.04); }

/* ── Fade-in ── */
.fade-in { animation: fadeUp .5s ease both; }
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(18px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ── Responsive ── */
@media (max-width: 640px) {
  .guide-section { flex-direction: column; padding: 36px 16px 0; }
  .gs-marker { flex-direction: row; padding-top: 0; gap: 10px; }
  .gs-step-line { display: none; }
  .gs-content { padding-right: 0; }
  .photo-guide-grid { grid-template-columns: repeat(4, 1fr); }
  .flow-steps { flex-direction: column; align-items: stretch; }
  .flow-arrow { display: none; }
  .flow-item { max-width: none; }
}
</style>
