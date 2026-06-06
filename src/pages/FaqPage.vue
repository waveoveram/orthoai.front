<template>
  <div class="faq-page">

    <div class="faq-hero fade-in">
      <span class="section-tag">پرسش‌های متداول</span>
      <h1>همه چیز درباره<br /><em>کفی طبی سفارشی</em></h1>
      <p>پاسخ سوالات رایج مشتریان ما — از نحوه اسکن تا تحویل محصول.</p>

      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input v-model="search" type="text" placeholder="سوال خود را جستجو کنید..." />
        <button v-if="search" class="clear-btn" @click="search = ''">✕</button>
      </div>
    </div>

    <div class="tabs fade-in">
      <button
        v-for="cat in categories"
        :key="cat.id"
        class="tab"
        :class="{ active: activeCategory === cat.id }"
        @click="activeCategory = cat.id"
      >
        <span>{{ cat.icon }}</span>
        {{ cat.label }}
      </button>
    </div>

    <div class="faq-body">
      <div v-if="filtered.length === 0" class="no-result fade-in">
        <span>🤷</span>
        <p>سوالی با این عبارت پیدا نشد.</p>
        <button class="btn-outline" @click="search = ''; activeCategory = 'all'">نمایش همه</button>
      </div>

      <template v-else>
        <template v-if="activeCategory === 'all' && !search">
          <div
            v-for="cat in categories.filter(c => c.id !== 'all')"
            :key="cat.id"
            class="faq-group fade-in"
          >
            <h3 class="group-title"><span>{{ cat.icon }}</span> {{ cat.label }}</h3>
            <div class="faq-list">
              <FaqItem v-for="item in byCategory(cat.id)" :key="item.q" :item="item" />
            </div>
          </div>
        </template>

        <div v-else class="faq-list fade-in">
          <FaqItem v-for="item in filtered" :key="item.q" :item="item" :highlight="search" />
        </div>
      </template>
    </div>

    <div class="faq-cta fade-in">
      <div class="cta-card">
        <span class="cta-icon">💬</span>
        <h3>سوال دیگری داری؟</h3>
        <p>تیم متخصص ما آماده پاسخ‌گویی است.</p>
        <RouterLink to="/auth" class="btn-primary">شروع کن</RouterLink>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed }  from 'vue'
import { RouterLink }     from 'vue-router'
import FaqItem            from '@/components/public/FaqItem.vue'
import { useSeo, faqSchema } from '@/composables/useSeo'

useSeo({
  title: 'سوالات متداول کفی طبی سفارشی — راهنمای اسکن پا و سفارش',
  description: 'پاسخ به سوالات رایج درباره کفی طبی سفارشی: نحوه اسکن پا با گوشی، مدت زمان تحویل، کاربرد در درمان صافی کف پا، پلانتار فاشیایتیس، درد زانو و کمر.',
  keywords: 'سوالات کفی طبی, راهنمای اسکن پا, کفی طبی چیست, صافی کف پا درمان, پلانتار فاشیایتیس کفی',
  path: 'faq',
  structuredData: faqSchema([
    { q: 'کفی طبی سفارشی چیست؟', a: 'کفی طبی سفارشی بر اساس اندازه‌گیری دقیق پای هر فرد طراحی می‌شود و برخلاف کفی‌های آماده، کاملاً منطبق بر ساختار پای شماست.' },
    { q: 'اسکن پا با گوشی چقدر دقیق است؟', a: 'دقت اسکن ارتوز® معادل ۰.۵ میلی‌متر است که با اسکنرهای حرفه‌ای کلینیکی قابل مقایسه است.' },
    { q: 'مدت زمان تحویل کفی طبی چقدر است؟', a: 'پلن پایه ۵ تا ۷ روز کاری و پلن حرفه‌ای با ارسال اکسپرس ۳ تا ۵ روز کاری.' },
    { q: 'آیا کفی طبی برای صافی کف پا مفید است؟', a: 'بله، کفی طبی سفارشی یکی از مؤثرترین روش‌های درمان صافی کف پا است.' },
    { q: 'آیا کودکان می‌توانند از کفی طبی استفاده کنند؟', a: 'بله، برای کودکان ۶ تا ۱۸ سال با مشکلاتی مثل صافی کف پا بسیار مفید است.' },
  ]),
})

const search         = ref('')
const activeCategory = ref('all')

const categories = [
  { id: 'all',     icon: '📋', label: 'همه سوالات'    },
  { id: 'general', icon: '🦶', label: 'کفی طبی'        },
  { id: 'scan',    icon: '📱', label: 'اسکن و تشخیص'   },
  { id: 'product', icon: '👟', label: 'محصول و کیفیت'  },
  { id: 'order',   icon: '🚚', label: 'سفارش و تحویل'  },
  { id: 'medical', icon: '🏥', label: 'پزشکی و سلامت'  },
]

const faqs = [
  { cat: 'general', q: 'کفی طبی سفارشی چیست و چه تفاوتی با کفی‌های معمولی دارد؟', a: 'کفی طبی سفارشی (Custom Orthotic Insole) بر اساس دقیق‌ترین اندازه‌گیری‌های پای هر فرد طراحی و تولید می‌شود. بر خلاف کفی‌های آماده که برای سایزهای استاندارد ساخته شده‌اند، کفی سفارشی ما شکل دقیق قوس پا، توزیع فشار، زاویه مچ و ۱۲ متریک اختصاصی پای شما را در نظر می‌گیرد.' },
  { cat: 'general', q: 'آیا استفاده از کفی طبی برای همه افراد مفید است؟', a: 'بله، کفی طبی سفارشی برای اکثر افراد سودمند است — نه فقط کسانی که درد دارند. ورزشکاران از آن برای بهبود عملکرد، افراد شاغل که ساعت‌ها می‌ایستند برای کاهش خستگی، و سالمندان برای حفظ تعادل استفاده می‌کنند.' },
  { cat: 'general', q: 'کفی طبی چقدر طول می‌کشد تا اثر کند؟', a: 'اکثر مشتریان ما ۷ تا ۱۴ روز پس از شروع استفاده بهبود قابل‌توجهی را حس می‌کنند. با این حال، سازگاری کامل بدن با وضعیت جدید بین ۴ تا ۸ هفته طول می‌کشد.' },
  { cat: 'general', q: 'کفی ارتوسول® در چه کفش‌هایی استفاده می‌شود؟', a: 'کفی را می‌توان در اکثر کفش‌های بسته با داخل قابل جداسازی استفاده کرد، از جمله: کتانی ورزشی، کفش طبی، کفش اداری، نیم‌بوت و بوت.' },
  { cat: 'general', q: 'آیا می‌توان یک کفی را در چند کفش مختلف استفاده کرد؟', a: 'بله، کفی‌های ما برای جابه‌جایی بین کفش‌های هم‌اندازه طراحی شده‌اند.' },
  { cat: 'scan', q: 'اسکن با گوشی چقدر دقیق است؟', a: 'دقت اسکن اپلیکیشن ارتوسول® معادل ۰.۵ میلی‌متر است — در حدی که با اسکنرهای حرفه‌ای کلینیکی قابل مقایسه است.' },
  { cat: 'scan', q: 'چه گوشی‌هایی برای اسکن مناسب هستند؟', a: 'هر گوشی هوشمند با دوربین عقب ۱۲ مگاپیکسل به بالا (iOS 13+ یا Android 8+) برای اسکن کافی است.' },
  { cat: 'scan', q: 'اگر اسکن اشتباه انجام شود چه اتفاقی می‌افتد؟', a: 'اپ در لحظه خطاهای رایج مثل کم‌نوری، فاصله نامناسب یا حرکت پا را تشخیص داده و راهنمایی می‌کند.' },
  { cat: 'scan', q: 'اسکن پا چقدر زمان می‌برد؟', a: 'کل فرآیند — از دانلود اپ تا ارسال داده‌ها — حدود ۸ تا ۱۲ دقیقه طول می‌کشد.' },
  { cat: 'scan', q: 'آیا می‌توانم برای فرزندم اسکن انجام دهم؟', a: 'بله. پرسشنامه اپ شامل بخش مربوط به کودکان نیز هست. برای کودکان زیر ۶ سال توصیه می‌کنیم حتماً با متخصص ارتوپدی مشورت شود.' },
  { cat: 'product', q: 'جنس کفی‌ها از چه موادی است؟', a: 'کفی‌های ارتوسول® از چند لایه ترکیبی ساخته می‌شوند: لایه روی از میکروفایبر ضدعرق، ضدبو و ضدباکتری؛ لایه میانی از EVA پزشکی؛ و لایه پایه از پلی‌پروپیلن نیمه‌صلب.' },
  { cat: 'product', q: 'کفی‌ها چقدر دوام دارند؟', a: 'میانگین عمر مفید کفی‌های ارتوسول® با استفاده روزانه عادی، ۱۲ تا ۱۸ ماه است.' },
  { cat: 'product', q: 'آیا کفی‌ها قابل شستشو هستند؟', a: 'بله، کفی را می‌توانید با دست و آب ولرم و کمی صابون ملایم بشویید. از ماشین لباسشویی و خشک‌کن استفاده نکنید.' },
  { cat: 'product', q: 'آیا استانداردها و گواهینامه‌های پزشکی دارید؟', a: 'مواد اولیه ما مطابق استانداردهای EU REACH و ISO 9001:2015 هستند و آزمون‌های OEKO-TEX® STANDARD 100 را پاس کرده‌اند.' },
  { cat: 'order', q: 'فرآیند سفارش چگونه است؟', a: '۱. پرسشنامه پزشکی را در اپ تکمیل کنید\n۲. هر دو پا را با راهنمای اپ اسکن کنید\n۳. سفارش را ثبت و پرداخت کنید\n۴. متخصص ما داده‌ها را بررسی می‌کند\n۵. کفی در کارگاه تولید می‌شود\n۶. ظرف ۷۲ ساعت کاری به آدرستان ارسال می‌شود' },
  { cat: 'order', q: 'مدت زمان تحویل چقدر است؟', a: 'پلن پایه: ۵ تا ۷ روز کاری | پلن حرفه‌ای: ۳ تا ۵ روز کاری (ارسال اکسپرس ۴۸ ساعته).' },
  { cat: 'order', q: 'آیا امکان بازگشت یا تعویض کالا وجود دارد؟', a: 'بله. ما ۳۰ روز ضمانت کامل مطابقت داریم. اگر کفی با مشخصات مطابقت ندارد، رایگان تعویض می‌کنیم.' },
  { cat: 'order', q: 'آیا به سراسر ایران ارسال می‌کنید؟', a: 'بله، به تمام شهرهای ایران از طریق پست پیشتاز و تیپاکس ارسال می‌کنیم.' },
  { cat: 'order', q: 'روش‌های پرداخت چیست؟', a: 'پرداخت آنلاین از طریق درگاه بانکی (تمام کارت‌های شتاب)، انتقال بانکی، و پرداخت در محل (فقط تهران).' },
  { cat: 'medical', q: 'آیا کفی طبی درمان قطعی دردهای پا است؟', a: 'کفی طبی یک ابزار درمانی مکمل است، نه درمان قطعی. برای اکثر مشکلات (صافی کف پا، پلانتار فاشیایتیس) کفی به طرز قابل توجهی دردها را کاهش می‌دهد.' },
  { cat: 'medical', q: 'آیا برای دیابتی‌ها مناسب است؟', a: 'بله، ما کفی‌های تخصصی برای بیماران دیابتی داریم. این کفی‌ها فشار را به طور یکنواخت توزیع می‌کنند تا از ایجاد زخم جلوگیری کنند.' },
  { cat: 'medical', q: 'آیا کودکان می‌توانند از کفی طبی استفاده کنند؟', a: 'برای کودکان ۶ تا ۱۸ سال با مشکلاتی مثل صافی کف پا، پای پرانتزی بسیار مؤثر است.' },
  { cat: 'medical', q: 'با کفی طبی می‌توانم ورزش حرفه‌ای انجام دهم؟', a: 'بله، پلن ورزشی ارتوسول® دقیقاً برای این منظور طراحی شده. کفی کربنی سبک‌وزن ما در دویدن، فوتبال، بسکتبال عملکرد عالی دارد.' },
  { cat: 'medical', q: 'آیا نیاز به نسخه پزشک دارم؟', a: 'خیر، برای سفارش عادی نیازی به نسخه پزشک ندارید. اگر پزشک نسخه کفی با مشخصات خاص نوشته، هنگام سفارش آپلود کنید.' },
]

function byCategory(catId) {
  return faqs.filter(f => f.cat === catId)
}

const filtered = computed(() => {
  let list = activeCategory.value === 'all'
    ? faqs
    : faqs.filter(f => f.cat === activeCategory.value)

  if (search.value.trim()) {
    const q = search.value.toLowerCase()
    list = list.filter(f =>
      f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)
    )
  }
  return list
})
</script>

<style scoped>
.faq-page { padding-top: 100px; min-height: 100vh; }

.faq-hero {
  text-align: center; padding: 80px 6% 60px;
  background: var(--dark2); position: relative;
}

.faq-hero::after {
  content: ''; position: absolute; bottom: 0; left: 10%; right: 10%;
  height: 1px; background: linear-gradient(90deg, transparent, var(--accent), transparent);
}

.faq-hero h1 {
  font-size: clamp(2rem, 5vw, 3.2rem); font-weight: 900;
  color: #fff; margin-bottom: 16px; line-height: 1.2;
}

.faq-hero h1 em { font-style: normal; color: var(--accent); }
.faq-hero > p   { color: var(--muted); font-size: 1.05rem; margin-bottom: 36px; }

.search-box { position: relative; max-width: 520px; margin: 0 auto; }

.search-icon {
  position: absolute; right: 18px; top: 50%;
  transform: translateY(-50%); font-size: 1.1rem; pointer-events: none;
}

.search-box input {
  width: 100%; background: rgba(255,255,255,0.07); border: 1px solid var(--border);
  border-radius: 50px; padding: 14px 50px 14px 48px;
  color: var(--text); font-family: inherit; font-size: 0.95rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search-box input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-glow); }

.clear-btn {
  position: absolute; left: 16px; top: 50%; transform: translateY(-50%);
  background: none; border: none; color: var(--muted); cursor: pointer; font-size: 1rem; padding: 4px;
  transition: color 0.2s;
}
.clear-btn:hover { color: #fff; }

.tabs {
  display: flex; gap: 10px; flex-wrap: wrap; justify-content: center;
  padding: 36px 6%; background: var(--dark); border-bottom: 1px solid var(--border);
}

.tab {
  display: flex; align-items: center; gap: 7px; padding: 9px 20px;
  border-radius: 50px; border: 1px solid var(--border); background: var(--card-bg);
  color: var(--muted); font-family: inherit; font-size: 0.88rem; font-weight: 500;
  cursor: pointer; transition: all 0.2s;
}

.tab:hover { border-color: var(--accent2); color: #fff; }

.tab.active {
  background: var(--accent); border-color: var(--accent);
  color: #fff; box-shadow: 0 0 20px var(--accent-glow);
}

.faq-body { padding: 60px 6%; background: var(--dark); max-width: 860px; margin: 0 auto; }

.faq-group { margin-bottom: 56px; }

.group-title {
  font-size: 1.1rem; font-weight: 700; color: var(--accent2);
  margin-bottom: 20px; display: flex; align-items: center; gap: 10px;
  padding-bottom: 12px; border-bottom: 1px solid var(--border);
}

.faq-list { display: flex; flex-direction: column; gap: 12px; }

.no-result { text-align: center; padding: 80px 0; color: var(--muted); }
.no-result span { font-size: 3rem; display: block; margin-bottom: 16px; }
.no-result p    { font-size: 1rem; margin-bottom: 24px; }

.btn-outline {
  background: transparent; color: var(--text); border: 1px solid var(--border);
  padding: 10px 24px; border-radius: 50px; font-family: inherit;
  font-size: 0.9rem; cursor: pointer; transition: border-color 0.2s, color 0.2s;
}
.btn-outline:hover { border-color: var(--accent2); color: #fff; }

.faq-cta { padding: 80px 6%; background: var(--dark2); text-align: center; }

.cta-card {
  display: inline-flex; flex-direction: column; align-items: center; gap: 12px;
  background: var(--card-bg); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 48px 64px; max-width: 420px;
}

.cta-icon   { font-size: 2.5rem; }
.cta-card h3 { font-size: 1.3rem; font-weight: 700; color: #fff; }
.cta-card p  { color: var(--muted); font-size: 0.9rem; }

.btn-primary {
  text-decoration: none; padding: 13px 32px; border-radius: 50px;
  font-family: inherit; font-size: 0.95rem; font-weight: 700;
  margin-top: 8px; background: var(--accent); color: #fff;
  box-shadow: 0 0 30px var(--accent-glow); display: inline-block;
  transition: transform 0.2s, box-shadow 0.2s;
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 0 50px var(--accent-glow); }
</style>
