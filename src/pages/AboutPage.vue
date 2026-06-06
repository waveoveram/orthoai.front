<template>
  <div class="about-page">

    <!-- ── Hero ──────────────────────────────────────────────────────────── -->
    <div class="about-hero fade-in">
      <div class="hero-bg" />
      <div class="hero-grid" />
      <div class="hero-content">
        <span class="section-tag">درباره ما</span>
        <h1>ما آمدیم تا درد پا را<br /><em>از ریشه</em> حل کنیم</h1>
        <p>ارتوسول® ترکیبی است از دهه‌ها تجربه ارتوپدی و جدیدترین فناوری هوش مصنوعی — برای اولین بار در ایران.</p>
      </div>
    </div>

    <!-- ── Story ─────────────────────────────────────────────────────────── -->
    <section class="story-section">
      <div class="story-wrap fade-in">
        <div class="story-text">
          <span class="section-tag">داستان ما</span>
          <h2>از یک سوال ساده شروع شد</h2>
          <p>
            در سال ۱۴۰۰، دکتر مهدی کریمی — متخصص ارتوپدی با بیست سال سابقه — با یک واقعیت تلخ روبرو شد:
            اکثر بیمارانش برای دریافت کفی طبی باید ساعت‌ها در صف می‌ایستادند، هزینه‌های گزاف می‌پرداختند
            و در نهایت محصولی نیمه‌سفارشی دریافت می‌کردند که خیلی‌اوقات کارساز نبود.
          </p>
          <p>
            سوال او ساده بود: <strong>«چرا نمی‌شود همین کار را از خانه و با دقت بیشتر انجام داد؟»</strong>
          </p>
          <p>
            پاسخ این سوال، ارتوسول® شد. یک تیم از متخصصان ارتوپدی، مهندسان نرم‌افزار و طراحان محصول
            دور هم جمع شدند تا سیستمی بسازند که پای شما را با دقت میلی‌متری از راه دور اسکن کند،
            آن را با هوش مصنوعی تحلیل کند و کفی کاملاً سفارشی تولید و تحویل دهد.
          </p>
        </div>
        <div class="story-visual">
          <div class="timeline">
            <div v-for="event in timeline" :key="event.year" class="timeline-item">
              <div class="timeline-dot" />
              <div class="timeline-content">
                <span class="timeline-year">{{ event.year }}</span>
                <h4>{{ event.title }}</h4>
                <p>{{ event.desc }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Stats ─────────────────────────────────────────────────────────── -->
    <section class="stats-section fade-in">
      <div class="stats-grid">
        <div v-for="s in stats" :key="s.label" class="stat-card">
          <div class="stat-icon">{{ s.icon }}</div>
          <div class="stat-num">{{ s.num }}</div>
          <div class="stat-label">{{ s.label }}</div>
        </div>
      </div>
    </section>

    <!-- ── Values ────────────────────────────────────────────────────────── -->
    <section class="values-section">
      <div class="fade-in" style="text-align:center; margin-bottom:64px;">
        <span class="section-tag">ارزش‌های ما</span>
        <h2>اصولی که ما را هدایت می‌کنند</h2>
      </div>
      <div class="values-grid fade-in">
        <div v-for="v in values" :key="v.title" class="value-card">
          <div class="value-icon">{{ v.icon }}</div>
          <h3>{{ v.title }}</h3>
          <p>{{ v.desc }}</p>
        </div>
      </div>
    </section>

    <!-- ── Team ──────────────────────────────────────────────────────────── -->
    <section class="team-section">
      <div class="fade-in" style="text-align:center; margin-bottom:64px;">
        <span class="section-tag">تیم ما</span>
        <h2>افرادی که ارتوسول® را می‌سازند</h2>
        <p class="section-desc" style="margin-inline:auto;">تخصص، اشتیاق و تعهد به سلامت — سه چیزی که تیم ما را تعریف می‌کند.</p>
      </div>
      <div class="team-grid fade-in">
        <div v-for="member in team" :key="member.name" class="team-card">
          <div class="member-avatar" :style="`background: ${member.color}`">
            {{ member.initial }}
          </div>
          <h3>{{ member.name }}</h3>
          <span class="member-role">{{ member.role }}</span>
          <p>{{ member.bio }}</p>
          <div class="member-tags">
            <span v-for="tag in member.tags" :key="tag" class="tag">{{ tag }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Why Us ─────────────────────────────────────────────────────────── -->
    <section class="why-section">
      <div class="why-wrap fade-in">
        <div>
          <span class="section-tag">چرا ارتوسول®؟</span>
          <h2>تفاوت ما در جزئیات است</h2>
          <p class="section-desc">هر قدمی که برمی‌داریم، با هدف ارائه بهترین تجربه ممکن برای مشتری طراحی شده.</p>
        </div>
        <div class="why-list">
          <div v-for="item in whyUs" :key="item.title" class="why-item">
            <div class="why-check">✓</div>
            <div>
              <h4>{{ item.title }}</h4>
              <p>{{ item.desc }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ── CTA ───────────────────────────────────────────────────────────── -->
    <section class="about-cta fade-in">
      <div class="cta-content">
        <h2>آماده‌ای شروع کنی؟</h2>
        <p>اولین قدم رایگان است — پرسشنامه را تکمیل کن و با تیم ما مشورت کن.</p>
        <div class="cta-btns">
          <RouterLink to="/auth" class="btn-primary">شروع کن</RouterLink>
          <RouterLink to="/faq" class="btn-outline">سوالات متداول</RouterLink>
        </div>
      </div>
    </section>

  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import { useSeo, organizationSchema } from '@/composables/useSeo'

useSeo({
  title: 'درباره ارتوز® — پیشگام ساخت کفی طبی سفارشی در ایران',
  description: 'ارتوز® با ترکیب هوش مصنوعی و تخصص ارتوپدی، کفی طبی سفارشی با دقت بالا تولید می‌کند. تیم متخصص، فناوری اسکن سه‌بعدی پا و ۵۰۰۰ مشتری راضی در سراسر ایران.',
  keywords: 'درباره ارتوز, تیم متخصص کفی طبی, شرکت کفی طبی ایران, تولید کفی ارتوپدی, هوش مصنوعی ارتوپدی',
  path: 'about',
  structuredData: organizationSchema,
})

const timeline = [
  { year: '۱۴۰۰', title: 'ایده اولیه',      desc: 'دکتر کریمی اولین پروتوتایپ سیستم اسکن پا با گوشی را آزمایش کرد.' },
  { year: '۱۴۰۱', title: 'تیم‌سازی و R&D', desc: 'تیم هوش مصنوعی و متخصصان ارتوپدی برای اعتبارسنجی علمی روش پیوستند.' },
  { year: '۱۴۰۲', title: 'اولین محصول',     desc: 'اولین ۱۰۰ کفی سفارشی به بیماران داوطلب ارائه شد. نرخ رضایت ۹۶٪.' },
  { year: '۱۴۰۳', title: 'عرضه عمومی',      desc: 'ارتوسول® به صورت رسمی راه‌اندازی شد. ارسال به سراسر ایران.' },
]

const stats = [
  { icon: '🦶', num: '+۵,۰۰۰', label: 'کفی تحویل‌شده'          },
  { icon: '⭐', num: '۴.۹/۵',  label: 'میانگین امتیاز مشتریان' },
  { icon: '🏥', num: '+۱۵',    label: 'متخصص ارتوپدی'           },
  { icon: '📍', num: '۳۱',     label: 'استان تحت پوشش'          },
  { icon: '⚡', num: '۷۲h',    label: 'میانگین زمان تحویل'      },
  { icon: '🔄', num: '۹۸٪',    label: 'رضایت از محصول'          },
]

const values = [
  { icon: '🔬', title: 'علم محور',       desc: 'هر تصمیم ما پشتوانه علمی دارد. از انتخاب مواد اولیه تا الگوریتم‌های هوش مصنوعی، همه چیز بر اساس شواهد پزشکی معتبر است.' },
  { icon: '❤️', title: 'مشتری‌محور',     desc: 'ما فقط محصول نمی‌فروشیم — یک تجربه سلامت کامل ارائه می‌دهیم. از اولین اسکن تا پیگیری پس از تحویل، کنارتان هستیم.' },
  { icon: '🔒', title: 'صداقت و شفافیت', desc: 'قیمت‌گذاری شفاف، بدون هزینه پنهان. اگر کفی برای مشکل شما مناسب نباشد، صادقانه می‌گوییم.' },
  { icon: '🌱', title: 'مسئولیت اجتماعی', desc: 'تولید کمینه‌ضایعات، مواد قابل بازیافت و همکاری با سازمان‌های خیریه برای ارائه کفی رایگان به نیازمندان.' },
  { icon: '🚀', title: 'نوآوری مستمر',   desc: 'تیم فناوری ما هر ۳ ماه یک به‌روزرسانی برای الگوریتم‌های اسکن و تحلیل منتشر می‌کند.' },
  { icon: '🤝', title: 'مشارکت',         desc: 'با کلینیک‌ها، فیزیوتراپیست‌ها و باشگاه‌های ورزشی همکاری می‌کنیم تا شبکه‌ای از متخصصان حامی مشتریانمان باشند.' },
]

const team = [
  { name: 'دکتر مهدی کریمی',   role: 'بنیان‌گذار و مدیرعامل',  initial: 'م', color: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', bio: 'متخصص ارتوپدی با ۲۰ سال سابقه بالینی. فلوشیپ از دانشگاه تهران. نویسنده ۱۲ مقاله ISI در حوزه بیومکانیک پا.', tags: ['ارتوپدی', 'بیومکانیک', 'R&D'] },
  { name: 'سارا محمدی',         role: 'مدیر فناوری (CTO)',       initial: 'س', color: 'linear-gradient(135deg, #7c3aed, #4c1d95)', bio: 'مهندس نرم‌افزار با تخصص در هوش مصنوعی و Computer Vision. سابقه کار در شرکت‌های فین‌تک و هلث‌تک.', tags: ['هوش مصنوعی', 'Computer Vision', 'Cloud'] },
  { name: 'علی حسینی',          role: 'مدیر طراحی محصول',        initial: 'ع', color: 'linear-gradient(135deg, #059669, #064e3b)', bio: 'طراح صنعتی با تمرکز بر طراحی پزشکی. تجربه طراحی محصولات ارتوپدی برای برندهای اروپایی.', tags: ['طراحی صنعتی', 'UX', 'Prototyping'] },
  { name: 'دکتر فاطمه رضایی',   role: 'متخصص ارتوپدی و مشاور',  initial: 'ف', color: 'linear-gradient(135deg, #dc2626, #7f1d1d)', bio: 'فوق‌تخصص جراحی پا و مچ پا. عضو هیئت علمی دانشگاه علوم پزشکی. مشاور علمی ارتوسول®.', tags: ['جراحی پا', 'دیابت', 'ورزش'] },
  { name: 'امیر تهرانی',         role: 'مدیر عملیات و تولید',     initial: 'ا', color: 'linear-gradient(135deg, #d97706, #78350f)', bio: 'کارشناس مدیریت زنجیره تأمین با ۱۵ سال تجربه در صنایع پزشکی. مسئول کیفیت و استانداردسازی تولید.', tags: ['تولید', 'کیفیت', 'لجستیک'] },
  { name: 'نیلوفر کاظمی',        role: 'مدیر تجربه مشتری',        initial: 'ن', color: 'linear-gradient(135deg, #0891b2, #164e63)', bio: 'متخصص CX با پیشینه در استارتاپ‌های حوزه سلامت. طراح فرآیندهای پشتیبانی و مدل وفاداری مشتری.', tags: ['CX', 'پشتیبانی', 'Retention'] },
]

const whyUs = [
  { title: 'تنها ارائه‌دهنده کفی AI-powered در ایران',    desc: 'الگوریتم‌های اختصاصی ما که بر روی هزاران نمونه پای ایرانی آموزش دیده‌اند، دقت بی‌نظیری در تشخیص دارند.' },
  { title: 'تیم بالینی واقعی — نه فقط تکنولوژی',         desc: 'هر سفارش توسط متخصص ارتوپدی مجاز بررسی می‌شود. هوش مصنوعی کمک می‌کند، اما تصمیم نهایی با انسان است.' },
  { title: 'ضمانت کامل رضایت',                            desc: '۳۰ روز ضمانت — اگر راضی نبودید بدون سوال اصلاح یا تعویض می‌کنیم. ریسکی برای شما وجود ندارد.' },
  { title: 'قیمت منصفانه بدون واسطه',                    desc: 'با حذف واسطه‌ها و تولید بهینه، کفی سفارشی با کیفیت کلینیکی را با یک‌سوم قیمت معمول ارائه می‌دهیم.' },
  { title: 'پشتیبانی تا یک سال پس از خرید',              desc: 'پرسش درباره استفاده، نگهداری یا تنظیم کفی؟ تیم ما تا یک سال همراه شماست.' },
]
</script>

<style scoped>
.about-page { padding-top: 80px; }

.about-hero {
  min-height: 60vh; display: flex; align-items: center;
  justify-content: center; position: relative; overflow: hidden;
  text-align: center; padding: 100px 6% 80px;
}

.hero-bg {
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse 80% 60% at 50% 40%, rgba(59,130,246,.2) 0%, transparent 70%),
    linear-gradient(160deg, #0a0f1e 0%, #0d1a35 50%, #0a0f1e 100%);
}

.hero-grid {
  position: absolute; inset: 0; opacity: .05;
  background-image:
    linear-gradient(var(--border) 1px, transparent 1px),
    linear-gradient(90deg, var(--border) 1px, transparent 1px);
  background-size: 60px 60px;
}

.hero-content { position: relative; z-index: 2; max-width: 760px; }

.hero-content h1 {
  font-size: clamp(2.2rem, 5vw, 3.6rem); font-weight: 900;
  color: #fff; margin: 16px 0 20px; line-height: 1.2;
}

.hero-content h1 em { font-style: normal; color: var(--accent); }

.hero-content > p { color: var(--muted); font-size: 1.1rem; max-width: 560px; margin: 0 auto; }

.story-section { padding: 100px 6%; background: var(--dark2); }

.story-wrap {
  display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: start;
}

@media (max-width: 860px) { .story-wrap { grid-template-columns: 1fr; } }

.story-text h2 { margin: 12px 0 24px; }

.story-text p { color: var(--muted); font-size: .95rem; line-height: 1.9; margin-bottom: 16px; }
.story-text strong { color: var(--text); }

.timeline { position: relative; padding-right: 28px; }

.timeline::before {
  content: ''; position: absolute; right: 7px; top: 8px; bottom: 8px;
  width: 2px; background: linear-gradient(to bottom, var(--accent), transparent);
}

.timeline-item { position: relative; margin-bottom: 36px; display: flex; gap: 20px; align-items: flex-start; }

.timeline-dot {
  width: 16px; height: 16px; border-radius: 50%; background: var(--accent);
  flex-shrink: 0; margin-top: 4px; box-shadow: 0 0 12px var(--accent-glow);
  position: relative; right: -28px; margin-right: -28px;
}

.timeline-content { flex: 1; }

.timeline-year {
  font-size: .78rem; font-weight: 700; color: var(--accent);
  text-transform: uppercase; letter-spacing: 1px;
}

.timeline-content h4 { color: #fff; font-size: .95rem; font-weight: 700; margin: 4px 0 6px; }
.timeline-content p  { color: var(--muted); font-size: .85rem; line-height: 1.7; }

.stats-section { padding: 72px 6%; background: var(--dark3); }

.stats-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 24px;
}

.stat-card {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 32px 20px; text-align: center;
  transition: transform .3s, border-color .3s;
}

.stat-card:hover { transform: translateY(-4px); border-color: rgba(59,130,246,.4); }
.stat-icon  { font-size: 1.8rem; margin-bottom: 12px; }
.stat-num   { font-size: 2rem; font-weight: 900; color: #fff; margin-bottom: 6px; }
.stat-label { font-size: .8rem; color: var(--muted); }

.values-section { padding: 100px 6%; background: var(--dark); }

.values-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 28px;
}

.value-card {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 36px 28px; transition: transform .3s, border-color .3s;
}

.value-card:hover { transform: translateY(-5px); border-color: rgba(59,130,246,.35); }
.value-icon { font-size: 2rem; margin-bottom: 16px; }
.value-card h3 { font-size: 1.05rem; font-weight: 700; color: #fff; margin-bottom: 10px; }
.value-card p  { font-size: .88rem; color: var(--muted); line-height: 1.75; }

.team-section { padding: 100px 6%; background: var(--dark2); }

.team-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 28px;
}

.team-card {
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 36px 28px; text-align: center;
  transition: transform .3s, box-shadow .3s;
}

.team-card:hover { transform: translateY(-6px); box-shadow: 0 20px 60px rgba(59,130,246,.1); }

.member-avatar {
  width: 80px; height: 80px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 2rem; font-weight: 900; color: #fff;
  margin: 0 auto 20px; box-shadow: 0 0 30px rgba(0,0,0,.3);
}

.team-card h3    { font-size: 1.05rem; font-weight: 700; color: #fff; margin-bottom: 6px; }
.member-role     { font-size: .78rem; font-weight: 600; color: var(--accent2); text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 14px; }
.team-card p     { font-size: .85rem; color: var(--muted); line-height: 1.75; margin-bottom: 16px; }
.member-tags     { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }

.tag {
  background: rgba(59,130,246,.12); border: 1px solid rgba(59,130,246,.25);
  color: var(--accent2); font-size: .72rem; font-weight: 600;
  padding: 3px 10px; border-radius: 50px;
}

.why-section { padding: 100px 6%; background: var(--dark3); }

.why-wrap { display: grid; grid-template-columns: 1fr 1.4fr; gap: 80px; align-items: start; }

@media (max-width: 860px) { .why-wrap { grid-template-columns: 1fr; } }

.why-wrap h2 { margin: 12px 0 16px; }
.why-list    { display: flex; flex-direction: column; gap: 24px; }

.why-item {
  display: flex; gap: 16px; align-items: flex-start;
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: 12px; padding: 20px 24px; transition: border-color .2s;
}

.why-item:hover { border-color: rgba(59,130,246,.4); }

.why-check {
  width: 28px; height: 28px; border-radius: 50%;
  background: linear-gradient(135deg, var(--accent), #1d4ed8);
  display: flex; align-items: center; justify-content: center;
  font-size: .85rem; font-weight: 700; color: #fff; flex-shrink: 0;
}

.why-item h4 { font-size: .95rem; font-weight: 700; color: #fff; margin-bottom: 4px; }
.why-item p  { font-size: .85rem; color: var(--muted); line-height: 1.7; }

.about-cta {
  padding: 100px 6%; background: var(--dark2); text-align: center;
  position: relative; overflow: hidden;
}

.about-cta::before {
  content: ''; position: absolute; inset: 0;
  background: radial-gradient(ellipse 60% 80% at 50% 50%, rgba(59,130,246,.1) 0%, transparent 70%);
}

.cta-content { position: relative; z-index: 1; }
.cta-content h2 { margin-bottom: 16px; }
.cta-content p  { color: var(--muted); font-size: 1.05rem; margin-bottom: 36px; }

.cta-btns { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }

.btn-primary, .btn-outline {
  text-decoration: none; padding: 14px 36px; border-radius: 50px;
  font-family: inherit; font-size: 1rem; font-weight: 700; display: inline-block;
}

.btn-primary {
  background: var(--accent); color: #fff;
  box-shadow: 0 0 40px var(--accent-glow); transition: transform .2s, box-shadow .2s;
}

.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 0 60px var(--accent-glow); }

.btn-outline {
  background: transparent; color: var(--text);
  border: 1px solid var(--border); transition: border-color .2s, color .2s;
}

.btn-outline:hover { border-color: var(--accent2); color: #fff; }
</style>
