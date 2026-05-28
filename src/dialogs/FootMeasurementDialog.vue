<template>
  <Dialog
    v-model:visible="visible"
    modal
    :closable="!measuring"
    :style="{ width: '96vw', maxWidth: '960px' }"
    :pt="{
      header:  { style: 'background:#0f172a;color:#f1f5f9;padding:0.9rem 1.2rem;border-radius:8px 8px 0 0' },
      content: { style: 'background:#0f172a;padding:0;overflow-y:auto' },
      footer:  { style: 'background:#0f172a;padding:0.75rem 1.2rem 1rem;border-top:1px solid #1e293b' }
    }"
  >
    <template #header>
      <div class="fm-header">
        <div class="fm-header-icon"><i class="pi pi-arrows-h"></i></div>
        <div class="fm-header-text">
          <div class="fm-title">اندازه‌گیری طول و عرض کف پا</div>
          <div class="fm-sub">اسکرول: زوم &nbsp;|&nbsp; درگ: جابجایی &nbsp;|&nbsp; کلیک: ثبت نقطه</div>
        </div>
        <!-- انتخاب روش -->
        <div class="fm-mode-switch">
          <button
            class="fm-mode-btn"
            :class="{ active: mode === 'aruco' }"
            @click="setMode('aruco')"
            type="button"
            title="نیاز به چاپ template دارد"
          >
            <i class="pi pi-qrcode"></i> template چاپی
          </button>
          <button
            class="fm-mode-btn"
            :class="{ active: mode === 'plain' }"
            @click="setMode('plain')"
            type="button"
            title="کاغذ سفید A4 معمولی"
          >
            <i class="pi pi-file"></i> کاغذ سفید
          </button>
        </div>
      </div>
    </template>

    <div class="fm-body">

      <!-- ── راهنمای نقاط ── -->
      <div class="fm-steps">

        <!-- حالت کاغذ سفید: دو گروه -->
        <template v-if="mode === 'plain'">
          <div class="fm-phase-label">
            <i class="pi pi-stop" style="color:#a855f7"></i> گوشه‌های کاغذ
          </div>
          <div
            v-for="(pt, i) in paperDefs"
            :key="'p'+i"
            class="fm-step"
            :class="{
              done:    !!points[i],
              active:  nextNullIndex === i,
              waiting: nextNullIndex >= 0 && i > nextNullIndex && !points[i]
            }"
          >
            <div class="fm-step-dot" :style="{ background: pt.color }">
              <i v-if="points[i]" class="pi pi-check"></i>
              <span v-else>{{ i + 1 }}</span>
            </div>
            <span class="fm-step-label">{{ pt.label }}</span>
          </div>

          <div class="fm-phase-sep"></div>

          <div class="fm-phase-label">
            <i class="pi pi-map-marker" style="color:#22c55e"></i> نقاط پا
          </div>
          <div
            v-for="(pt, i) in footDefs"
            :key="'f'+i"
            class="fm-step"
            :class="{
              done:    !!points[paperDefs.length + i],
              active:  nextNullIndex === paperDefs.length + i,
              waiting: nextNullIndex >= 0 && (paperDefs.length + i) > nextNullIndex && !points[paperDefs.length + i]
            }"
          >
            <div class="fm-step-dot" :style="{ background: pt.color }">
              <i v-if="points[paperDefs.length + i]" class="pi pi-check"></i>
              <span v-else>{{ paperDefs.length + i + 1 }}</span>
            </div>
            <span class="fm-step-label">{{ pt.label }}</span>
          </div>
        </template>

        <!-- حالت ArUco: فقط ۴ نقطه پا -->
        <template v-else>
          <div
            v-for="(pt, i) in footDefs"
            :key="'a'+i"
            class="fm-step"
            :class="{
              done:    !!points[i],
              active:  nextNullIndex === i,
              waiting: nextNullIndex >= 0 && i > nextNullIndex && !points[i]
            }"
          >
            <div class="fm-step-dot" :style="{ background: pt.color }">
              <i v-if="points[i]" class="pi pi-check"></i>
              <span v-else>{{ i + 1 }}</span>
            </div>
            <span class="fm-step-label">{{ pt.label }}</span>
          </div>
        </template>

      </div>

      <!-- ── Banner بارگذاری از سرور ── -->
      <Transition name="fm-banner-slide">
        <div v-if="loadedFromServer" class="fm-loaded-banner">
          <i class="pi pi-history fm-banner-icon"></i>
          <span class="fm-banner-text">نقاط جلسه قبل بارگذاری شد</span>
          <button class="fm-banner-repoint" @click="resetPoints" type="button">
            <i class="pi pi-refresh"></i> جایگذاری مجدد
          </button>
          <button class="fm-banner-close" @click="loadedFromServer = false" type="button">
            <i class="pi pi-times"></i>
          </button>
        </div>
      </Transition>

      <!-- ── نوار ابزار ── -->
      <div class="fm-toolbar">
        <span class="fm-zoom-badge">
          <i class="pi pi-search-plus"></i>&nbsp;{{ zoomPct }}%
        </span>
        <button class="fm-btn-fit" @click="fitImage" type="button">
          <i class="pi pi-expand"></i> نمای کامل
        </button>

        <!-- دکمه ابزار متر -->
        <button
          class="fm-btn-ruler"
          :class="{ active: rulerMode }"
          @click="toggleRuler"
          type="button"
          title="ابزار متر — فاصله بین دو نقطه"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 12h20M2 12l4-4M2 12l4 4M22 12l-4-4M22 12l-4 4M8 12v3M12 12v5M16 12v3"/>
          </svg>
          متر
        </button>

        <!-- ── hint area ── -->
        <template v-if="rulerMode">
          <span v-if="rulerPoints.length === 0" class="fm-hint-ruler">
            <i class="pi pi-map-marker"></i> نقطه <strong>A</strong> را روی تصویر کلیک کنید
          </span>
          <span v-else-if="rulerPoints.length === 1" class="fm-hint-ruler">
            <span class="fm-hint-ruler-a">A</span>
            <i class="pi pi-arrow-left" style="font-size:0.65rem;opacity:0.6"></i>
            نقطه <strong>B</strong> را انتخاب کنید
          </span>
          <span v-else class="fm-hint-ruler done">
            <i class="pi pi-check-circle"></i> کلیک مجدد = ادامه زنجیره
          </span>
        </template>
        <template v-else>
          <span v-if="!allPlaced && nextNullIndex >= 0" class="fm-hint-next">
            <span class="fm-hint-dot" :style="{ background: activePointDefs[nextNullIndex]?.color }"></span>
            نقطه {{ nextNullIndex + 1 }}: <strong>{{ activePointDefs[nextNullIndex]?.label }}</strong>
          </span>
          <span v-else-if="allPlaced" class="fm-hint-ok">
            <i :class="savingLandmarks ? 'pi pi-spin pi-spinner' : 'pi pi-check-circle'"></i>
            {{ savingLandmarks ? 'در حال ذخیره نقاط...' : 'همه نقاط ثبت شدند — اکنون محاسبه کنید' }}
          </span>
        </template>
      </div>

      <!-- ── بوم تصویر ── -->
      <div
        class="fm-canvas-wrap"
        ref="wrapRef"
        :style="{ cursor: cursorStyle }"
        @wheel.prevent="onWheel"
        @mousedown="onMouseDown"
        @mousemove="onMouseMove"
        @mouseup="onMouseUp"
        @mouseleave="onMouseLeave"
        @contextmenu.prevent
      >
        <canvas ref="canvasRef" class="fm-canvas"></canvas>
        <div v-if="!imageReady" class="fm-canvas-loading">
          <i class="pi pi-spin pi-spinner"></i>
          <span>در حال بارگذاری تصویر...</span>
        </div>
      </div>

      <!-- ── نتیجه متر (پس از کلیک دوم) ── -->
      <Transition name="fm-ruler-slide">
        <div v-if="rulerMode && rulerPoints.length === 2" class="fm-ruler-strip">
          <div class="fm-ruler-strip-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 12h20M8 12v3M12 12v5M16 12v3"/>
            </svg>
          </div>
          <div class="fm-ruler-strip-body">
            <span class="fm-ruler-strip-label">فاصله اندازه‌گیری‌شده</span>
            <span class="fm-ruler-strip-value">{{ rulerDistLabel }}</span>
          </div>
          <span v-if="!rulerCalibrated" class="fm-ruler-strip-note">
            <i class="pi pi-info-circle"></i>
            پس از انجام محاسبه پا، به سانتیمتر تبدیل می‌شود
          </span>
          <button class="fm-ruler-strip-clear" @click="clearRuler" type="button" title="پاک کردن متر">
            <i class="pi pi-times"></i>
          </button>
        </div>
      </Transition>

      <!-- ── نتیجه ── -->
      <div v-if="result" class="fm-result">
        <div class="fm-result-item">
          <span class="fm-result-lbl">طول کف پا</span>
          <span class="fm-result-val">{{ result.lengthCm.toFixed(1) }}<small> cm</small></span>
        </div>
        <div class="fm-result-item">
          <span class="fm-result-lbl">عرض کف پا</span>
          <span class="fm-result-val">{{ result.widthCm.toFixed(1) }}<small> cm</small></span>
        </div>
        <div class="fm-result-item">
          <span class="fm-result-lbl">سایز تخمینی</span>
          <span class="fm-result-val">{{ result.shoeSize }}</span>
        </div>
        <div class="fm-result-item">
          <span class="fm-result-lbl">اطمینان</span>
          <span class="fm-result-val confidence" :class="confidenceClass">{{ result.confidence }}%</span>
        </div>
      </div>

      <div v-if="result?.warning" class="fm-warning">
        <i class="pi pi-exclamation-triangle"></i> {{ result.warning }}
      </div>

      <div v-if="errorMsg" class="fm-error">
        <i class="pi pi-exclamation-circle"></i> {{ errorMsg }}
      </div>

    </div>

    <template #footer>
      <div class="fm-footer">
        <button class="fm-btn-reset" @click="resetPoints" :disabled="measuring" type="button">
          <i class="pi pi-refresh"></i> شروع مجدد
        </button>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="fm-btn-cancel" @click="close" :disabled="measuring" type="button">
            انصراف
          </button>
          <button
            class="fm-btn-measure"
            @click="measure"
            :disabled="!allPlaced || measuring"
            type="button"
          >
            <i :class="measuring ? 'pi pi-spin pi-spinner' : 'pi pi-calculator'"></i>
            {{ measuring ? 'در حال محاسبه...' : 'محاسبه و ذخیره' }}
          </button>
        </div>
      </div>
    </template>
  </Dialog>
</template>

<script setup>
import { ref, watch, computed, nextTick, onUnmounted } from 'vue'
import Dialog from 'primevue/dialog'
import { useToast } from 'primevue/usetoast'
import api from '@/services/api'

// ─────────────────────── props / emits ───────────────────────────────────
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  imageUrl:   { type: String,  default: '' },
  orderId:    { type: String,  default: '' },
})
const emit = defineEmits(['update:modelValue', 'measured'])
const toast = useToast()

// ─────────────────────── visibility ──────────────────────────────────────
const visible = ref(false)
watch(() => props.modelValue, v => { visible.value = v; if (v) init() })
watch(visible, v => { if (!v) { emit('update:modelValue', false); stopRaf() } })

// ─────────────────────── mode ────────────────────────────────────────────
const mode = ref('aruco') // 'aruco' | 'plain'

function setMode(m) {
  if (mode.value === m) return
  mode.value = m
  rulerPoints.value = []
  rulerMode.value   = false
  errorMsg.value    = ''
  // نمایش نتیجه محاسبه مربوط به mode جدید
  result.value = m === 'plain' ? savedResultPlain.value : savedResultAruco.value
  // بارگذاری نقاط ذخیره‌شده برای mode جدید (nextTick: تا totalPoints آپدیت شود)
  nextTick(() => loadLandmarksForMode(m))
}

// ─────────────────────── point definitions ───────────────────────────────
// گوشه‌های کاغذ (فقط در حالت plain)
const paperDefs = [
  { label: 'بالا-چپ کاغذ',    color: '#a855f7', key: 'paperTL' },
  { label: 'بالا-راست کاغذ',  color: '#a855f7', key: 'paperTR' },
  { label: 'پایین-چپ کاغذ',   color: '#a855f7', key: 'paperBL' },
]
// نقاط آناتومیک پا (مشترک)
const footDefs = [
  { label: 'نوک شصت',      color: '#22c55e', key: 'toeTip'    },
  { label: 'انتهای پاشنه', color: '#ef4444', key: 'heel'      },
  { label: 'راست پنجه',    color: '#f59e0b', key: 'ballRight'  },
  { label: 'چپ پنجه',      color: '#3b82f6', key: 'ballLeft'   },
]

// لیست فعال بر اساس mode
const activePointDefs = computed(() =>
  mode.value === 'plain' ? [...paperDefs, ...footDefs] : footDefs
)

// تعداد نقاط مورد نیاز
const totalPoints = computed(() => activePointDefs.value.length)

// ─────────────────────── state ───────────────────────────────────────────
const points        = ref([null, null, null, null])  // آرایه پویا
const nextNullIndex = computed(() => points.value.findIndex(p => p === null))
const allPlaced     = computed(() => points.value.every(p => p !== null))

const canvasRef        = ref(null)
const wrapRef          = ref(null)
const measuring        = ref(false)
const result           = ref(null)
const errorMsg         = ref('')
const imageReady       = ref(false)
const zoomPct          = ref(100)
const loadedFromServer    = ref(false)   // آیا نقاط از DB بارگذاری شدند؟
const savingLandmarks     = ref(false)   // حین ذخیره خودکار
const savedLandmarksAruco = ref(null)    // کش نقاط aruco (از سرور)
const savedLandmarksPlain = ref(null)    // کش نقاط plain (از سرور)
const savedResultAruco    = ref(null)    // نتیجه محاسبه aruco (از سرور)
const savedResultPlain    = ref(null)    // نتیجه محاسبه plain (از سرور)

// ذخیره خودکار وقتی همه نقاط ثبت شدند
watch(allPlaced, async (v) => {
  if (!v || !props.orderId || loadedFromServer.value) return
  // نقاط تازه توسط کاربر گذاشته شده → ذخیره + به‌روزرسانی کش local
  const ptsSnapshot = points.value.map(p => ({ x: p.x, y: p.y }))
  if (mode.value === 'aruco') savedLandmarksAruco.value = ptsSnapshot
  else                        savedLandmarksPlain.value = ptsSnapshot

  savingLandmarks.value = true
  try {
    const token = localStorage.getItem('token')
    await api.post(
      `/foot-measurement/save-landmarks/${props.orderId}`,
      new URLSearchParams({
        Mode:       mode.value,
        PointsJson: JSON.stringify(ptsSnapshot),
      }),
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/x-www-form-urlencoded' } }
    )
  } catch {
    // silent — عدم ذخیره مانع ادامه کار نمی‌شود
  } finally {
    savingLandmarks.value = false
  }
})

let loadedImage = null
let rafId = null
let zoom = 1, panX = 0, panY = 0
let isDragging = false, dragMoved = false
let dragStartX = 0, dragStartY = 0, panStartX = 0, panStartY = 0
let mousePosImg = { x: -1, y: -1 }

const dragging = ref(false)

// ─────────────────────── ruler tool ──────────────────────────────────────
const rulerMode   = ref(false)
const rulerPoints = ref([])   // max 2 — در فضای تصویر (pixel)

// ضریب مقیاس: cm به‌ازای هر pixel — از نتیجه اندازه‌گیری محاسبه می‌شود
const pixelScaleCm = computed(() => {
  if (!result.value) return null
  const offset = mode.value === 'plain' ? paperDefs.length : 0
  const toeTip = points.value[offset]
  const heel   = points.value[offset + 1]
  if (!toeTip || !heel) return null
  const px = Math.hypot(toeTip.x - heel.x, toeTip.y - heel.y)
  if (px < 1) return null
  return result.value.lengthCm / px  // cm/pixel
})

const rulerCalibrated = computed(() => !!pixelScaleCm.value)

const rulerDistPx = computed(() => {
  if (rulerPoints.value.length < 2) return 0
  const [a, b] = rulerPoints.value
  return Math.hypot(b.x - a.x, b.y - a.y)
})

const rulerDistLabel = computed(() => {
  if (rulerPoints.value.length < 2) return ''
  if (pixelScaleCm.value) {
    const cm = rulerDistPx.value * pixelScaleCm.value
    return cm >= 10
      ? `${cm.toFixed(1)} سانتیمتر`
      : `${(cm * 10).toFixed(1)} میلیمتر`
  }
  return `${Math.round(rulerDistPx.value)} px`
})

function toggleRuler() {
  rulerMode.value = !rulerMode.value
  rulerPoints.value = []
}
function clearRuler() {
  rulerPoints.value = []
}

const cursorStyle = computed(() => {
  if (dragging.value)              return 'grabbing'
  if (rulerMode.value)             return 'crosshair'
  if (!allPlaced.value)            return 'crosshair'
  return 'grab'
})

// ─────────────────────── coordinate helpers ──────────────────────────────
function screenToImg(sx, sy) { return { x: (sx - panX) / zoom, y: (sy - panY) / zoom } }
function imgToScreen(ix, iy) { return { x: ix * zoom + panX,   y: iy * zoom + panY   } }
function getCanvasPos(e) {
  const r = canvasRef.value.getBoundingClientRect()
  return { x: e.clientX - r.left, y: e.clientY - r.top }
}

// ─────────────────────── init ────────────────────────────────────────────
async function init() {
  await nextTick()
  await new Promise(r => setTimeout(r, 100))
  result.value           = null
  errorMsg.value         = ''
  imageReady.value       = false
  loadedFromServer.value = false
  rulerPoints.value      = []
  rulerMode.value        = false
  savedLandmarksAruco.value = null
  savedLandmarksPlain.value = null
  savedResultAruco.value = null
  savedResultPlain.value = null
  mode.value             = 'aruco'
  points.value           = Array(totalPoints.value).fill(null)
  loadedImage            = null
  stopRaf()
  if (!props.imageUrl) { errorMsg.value = 'آدرس تصویر ارائه نشده است.'; return }

  // ── بارگذاری هر دو مجموعه نقاط + نتیجه از سرور ───────────────────────
  if (props.orderId) {
    try {
      const token = localStorage.getItem('token')
      const res = await api.get(`/foot-measurement/landmarks/${props.orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const d = res.data
      if (d.found) {
        // کش نقاط هر دو mode
        if (d.arucoLandmarks) {
          try { savedLandmarksAruco.value = JSON.parse(d.arucoLandmarks) } catch { /* noop */ }
        }
        if (d.plainLandmarks) {
          try { savedLandmarksPlain.value = JSON.parse(d.plainLandmarks) } catch { /* noop */ }
        }
        // نتیجه محاسبه هر mode جداگانه
        if (d.arucoMeasurement) {
          savedResultAruco.value = {
            lengthCm:   d.arucoMeasurement.lengthCm,
            widthCm:    d.arucoMeasurement.widthCm,
            shoeSize:   d.arucoMeasurement.shoeSize   ?? 0,
            confidence: d.arucoMeasurement.confidence ?? 0,
          }
        }
        if (d.plainMeasurement) {
          savedResultPlain.value = {
            lengthCm:   d.plainMeasurement.lengthCm,
            widthCm:    d.plainMeasurement.widthCm,
            shoeSize:   d.plainMeasurement.shoeSize   ?? 0,
            confidence: d.plainMeasurement.confidence ?? 0,
          }
        }
        // انتخاب mode بر اساس اینکه کدام لندمارک دارد (اولویت: aruco)
        if (savedLandmarksAruco.value?.length) mode.value = 'aruco'
        else if (savedLandmarksPlain.value?.length) mode.value = 'plain'

        await nextTick()
        // بارگذاری نقاط mode فعلی + نتیجه متناظر
        loadLandmarksForMode(mode.value)
        result.value = mode.value === 'plain' ? savedResultPlain.value : savedResultAruco.value
      }
    } catch {
      // در صورت خطا، با slate تمیز شروع می‌شود
    }
  }

  // ── بارگذاری تصویر ───────────────────────────────────────────────────
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.onload = () => {
    loadedImage = img
    setCanvasSize()
    fitImage()
    imageReady.value = true
    startRaf()
  }
  img.onerror = () => { errorMsg.value = 'بارگذاری تصویر ناموفق بود.' }
  img.src = props.imageUrl
}

// بارگذاری نقاط کش‌شده برای یک mode مشخص روی canvas
function loadLandmarksForMode(m) {
  const saved = m === 'plain' ? savedLandmarksPlain.value : savedLandmarksAruco.value
  const needed = m === 'plain'
    ? paperDefs.length + footDefs.length
    : footDefs.length

  if (saved && saved.length === needed) {
    points.value = saved.map(p => ({ x: Number(p.x), y: Number(p.y) }))
    loadedFromServer.value = true
  } else {
    points.value = Array(needed).fill(null)
    loadedFromServer.value = false
  }
}

function setCanvasSize() {
  if (!canvasRef.value || !wrapRef.value) return
  const w = wrapRef.value.clientWidth, h = wrapRef.value.clientHeight
  if (w > 0 && h > 0) { canvasRef.value.width = w; canvasRef.value.height = h }
}

function fitImage() {
  if (!canvasRef.value || !loadedImage) return
  const cw = canvasRef.value.width, ch = canvasRef.value.height
  zoom = Math.min(cw / loadedImage.width, ch / loadedImage.height) * 0.96
  panX = (cw - loadedImage.width  * zoom) / 2
  panY = (ch - loadedImage.height * zoom) / 2
  zoomPct.value = Math.round(zoom * 100)
}

// ─────────────────────── draw loop ───────────────────────────────────────
function startRaf() { stopRaf(); rafId = requestAnimationFrame(drawLoop) }
function stopRaf()  { if (rafId) { cancelAnimationFrame(rafId); rafId = null } }
function drawLoop() { drawCanvas(); rafId = requestAnimationFrame(drawLoop) }

function drawCanvas() {
  if (!canvasRef.value || !loadedImage) return
  const canvas = canvasRef.value
  const ctx    = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  // تصویر
  ctx.save()
  ctx.translate(panX, panY)
  ctx.scale(zoom, zoom)
  ctx.drawImage(loadedImage, 0, 0)
  ctx.restore()

  // crosshair (در هر دو حالت نمایش می‌شود)
  const showCrosshair = (rulerMode.value || (!allPlaced.value)) && mousePosImg.x >= 0
  if (showCrosshair) {
    const { x: mx, y: my } = imgToScreen(mousePosImg.x, mousePosImg.y)
    ctx.save()
    ctx.strokeStyle = rulerMode.value ? 'rgba(251,191,36,0.5)' : 'rgba(255,255,255,0.5)'
    ctx.lineWidth = 1
    ctx.setLineDash([5, 4])
    ctx.beginPath()
    ctx.moveTo(mx, 0); ctx.lineTo(mx, canvas.height)
    ctx.moveTo(0, my); ctx.lineTo(canvas.width, my)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()
  }

  // ── ابزار متر ──────────────────────────────────────────────────────────
  if (rulerMode.value && rulerPoints.value.length > 0) {
    const rPts = rulerPoints.value.map(p => imgToScreen(p.x, p.y))
    const AMBER = '#fbbf24'
    const AMBER_DIM = 'rgba(251,191,36,0.45)'

    // خط پیش‌نمایش (وقتی فقط نقطه اول ثبت شده و ماوس در حال حرکت است)
    if (rPts.length === 1 && mousePosImg.x >= 0) {
      const cur = imgToScreen(mousePosImg.x, mousePosImg.y)
      ctx.save()
      ctx.strokeStyle = AMBER_DIM
      ctx.lineWidth = 1.5
      ctx.setLineDash([6, 5])
      ctx.beginPath()
      ctx.moveTo(rPts[0].x, rPts[0].y)
      ctx.lineTo(cur.x, cur.y)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.restore()
    }

    // خط اصلی بین دو نقطه
    if (rPts.length === 2) {
      const [A, B] = rPts
      const dx = B.x - A.x, dy = B.y - A.y
      const len = Math.hypot(dx, dy) || 1
      const ux = dx / len, uy = dy / len   // unit vector
      const nx = -uy, ny = ux              // perpendicular (normal)
      const TICK = 9                        // طول خط عمودی سر خط‌کش

      ctx.save()

      // سایه زیر خط برای خوانایی بهتر روی تصاویر روشن
      ctx.shadowColor = 'rgba(0,0,0,0.6)'
      ctx.shadowBlur  = 4

      // خط اصلی
      ctx.strokeStyle = AMBER
      ctx.lineWidth   = 2
      ctx.setLineDash([8, 5])
      ctx.beginPath()
      ctx.moveTo(A.x, A.y)
      ctx.lineTo(B.x, B.y)
      ctx.stroke()
      ctx.setLineDash([])

      // خط عمودی در نقطه A
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(A.x - nx * TICK, A.y - ny * TICK)
      ctx.lineTo(A.x + nx * TICK, A.y + ny * TICK)
      ctx.stroke()

      // خط عمودی در نقطه B
      ctx.beginPath()
      ctx.moveTo(B.x - nx * TICK, B.y - ny * TICK)
      ctx.lineTo(B.x + nx * TICK, B.y + ny * TICK)
      ctx.stroke()

      ctx.shadowBlur = 0

      // ── برچسب فاصله در میانه خط ──
      const mx = (A.x + B.x) / 2
      const my = (A.y + B.y) / 2
      const label = rulerDistLabel.value
      if (label) {
        // ── برچسب بزرگ روی خط ─────────────────────────────────────
        const FONT_SIZE = Math.max(14, Math.round(15 * zoom))   // با zoom بزرگ می‌شود
        ctx.font = `bold ${FONT_SIZE}px Vazirmatn, Arial, sans-serif`
        const tw = ctx.measureText(label).width
        const PAD_X = 13, PAD_Y = 8, R = 9
        const bw = tw + PAD_X * 2
        const bh = FONT_SIZE + PAD_Y * 2

        // offset: عمود بر خط به اندازه نیمی از ارتفاع کارت + فاصله
        const OFF = bh / 2 + 10
        const lx = mx - nx * OFF - bw / 2
        const ly = my - ny * OFF - bh / 2

        // هاله تاری برای خوانایی
        ctx.shadowColor = 'rgba(0,0,0,0.7)'
        ctx.shadowBlur  = 12

        // پس‌زمینه گرد
        function drawRoundRect(x, y, w, h, r) {
          ctx.beginPath()
          if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return }
          ctx.moveTo(x + r, y)
          ctx.lineTo(x + w - r, y);     ctx.arcTo(x+w, y,   x+w, y+r,   r)
          ctx.lineTo(x + w, y + h - r); ctx.arcTo(x+w, y+h, x+w-r, y+h, r)
          ctx.lineTo(x + r, y + h);     ctx.arcTo(x,   y+h, x,   y+h-r, r)
          ctx.lineTo(x, y + r);         ctx.arcTo(x,   y,   x+r, y,     r)
          ctx.closePath()
        }

        drawRoundRect(lx, ly, bw, bh, R)
        ctx.fillStyle = 'rgba(10,15,30,0.92)'
        ctx.fill()
        ctx.shadowBlur  = 0
        ctx.strokeStyle = AMBER
        ctx.lineWidth   = 2
        ctx.stroke()

        // متن
        ctx.fillStyle    = AMBER
        ctx.textAlign    = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(label, lx + bw / 2, ly + bh / 2)
      }

      ctx.restore()
    }

    // نقاط endpoint
    rPts.forEach((p, i) => {
      ctx.save()
      // هاله
      ctx.beginPath()
      ctx.arc(p.x, p.y, 13, 0, Math.PI * 2)
      ctx.fillStyle = i === 0 ? 'rgba(251,191,36,0.18)' : 'rgba(249,115,22,0.18)'
      ctx.fill()
      // دایره اصلی
      ctx.beginPath()
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2)
      ctx.fillStyle   = i === 0 ? AMBER : '#f97316'
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth   = 2
      ctx.stroke()
      // شماره نقطه
      ctx.font         = 'bold 9px Arial'
      ctx.fillStyle    = '#000'
      ctx.textAlign    = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(i === 0 ? 'A' : 'B', p.x, p.y)
      ctx.restore()
    })
  }

  // ── در حالت کاغذ سفید: رسم مستطیل کاغذ ──
  if (mode.value === 'plain') {
    const placedPaper = points.value.slice(0, 3).filter(Boolean)
    if (placedPaper.length >= 2) {
      // محاسبه گوشه چهارم وقتی ۳ گوشه ثبت شده‌اند
      let paperCorners = [...placedPaper]
      if (placedPaper.length === 3) {
        const [tl, tr, bl] = placedPaper
        paperCorners.push({ x: tr.x + bl.x - tl.x, y: tr.y + bl.y - tl.y })
      }
      // رسم مستطیل کاغذ
      ctx.save()
      ctx.strokeStyle = 'rgba(168,85,247,0.7)'
      ctx.lineWidth = 2
      ctx.setLineDash([8, 4])
      ctx.beginPath()
      const corners = [...paperCorners, paperCorners[0]]
      corners.forEach((p, i) => {
        const { x, y } = imgToScreen(p.x, p.y)
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      })
      ctx.stroke()
      ctx.setLineDash([])
      // گوشه چهارم محاسبه‌شده (اگر ۳ تا ثبت شده)
      if (placedPaper.length === 3) {
        const br = paperCorners[3]
        const { x: bx, y: by } = imgToScreen(br.x, br.y)
        ctx.fillStyle = 'rgba(168,85,247,0.5)'
        ctx.strokeStyle = '#a855f7'
        ctx.lineWidth = 1.5
        ctx.setLineDash([3, 3])
        ctx.beginPath()
        ctx.arc(bx, by, 8, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
        ctx.setLineDash([])
        ctx.font = 'bold 11px Vazirmatn, Arial, sans-serif'
        ctx.fillStyle = '#d8b4fe'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'bottom'
        ctx.fillText('پایین-راست (خودکار)', bx, by - 11)
      }
      ctx.restore()
    }
  }

  // ── نقاط ثبت‌شده ──
  const R = 9
  points.value.forEach((p, i) => {
    if (!p) return
    const def = activePointDefs.value[i]
    const { x: sx, y: sy } = imgToScreen(p.x, p.y)

    ctx.beginPath()
    ctx.arc(sx, sy, R * 2.2, 0, Math.PI * 2)
    ctx.fillStyle = def.color + '33'
    ctx.fill()

    ctx.beginPath()
    ctx.arc(sx, sy, R, 0, Math.PI * 2)
    ctx.fillStyle = def.color + 'bb'
    ctx.fill()

    ctx.beginPath()
    ctx.arc(sx, sy, R * 0.38, 0, Math.PI * 2)
    ctx.fillStyle = def.color
    ctx.fill()

    ctx.font = 'bold 12px Vazirmatn, Arial, sans-serif'
    ctx.textAlign    = 'center'
    ctx.textBaseline = 'bottom'
    ctx.lineWidth    = 3.5
    ctx.strokeStyle  = 'rgba(0,0,0,0.85)'
    ctx.strokeText(def.label, sx, sy - R * 2.2 - 3)
    ctx.fillStyle = '#fff'
    ctx.fillText(def.label, sx, sy - R * 2.2 - 3)
  })

  // خطوط بین نقاط پا
  const footOffset = mode.value === 'plain' ? paperDefs.length : 0
  const footPts    = points.value.slice(footOffset).filter(Boolean)
  if (footPts.length >= 2) {
    ctx.save()
    ctx.strokeStyle = 'rgba(255,255,255,0.38)'
    ctx.lineWidth   = 1.5
    ctx.setLineDash([6, 3])
    ctx.beginPath()
    footPts.forEach((p, i) => {
      const { x, y } = imgToScreen(p.x, p.y)
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()
  }
}

// ─────────────────────── mouse events ────────────────────────────────────
function onWheel(e) {
  if (!loadedImage) return
  const { x, y } = getCanvasPos(e)
  const factor  = e.deltaY < 0 ? 1.13 : 0.88
  const newZoom = Math.max(0.25, Math.min(20, zoom * factor))
  panX = x - (x - panX) * (newZoom / zoom)
  panY = y - (y - panY) * (newZoom / zoom)
  zoom = newZoom
  zoomPct.value = Math.round(zoom * 100)
}

function onMouseDown(e) {
  if (e.button !== 0) return
  isDragging = true; dragging.value = true; dragMoved = false
  const pos = getCanvasPos(e)
  dragStartX = pos.x; dragStartY = pos.y; panStartX = panX; panStartY = panY
}

function onMouseMove(e) {
  if (!canvasRef.value) return
  const pos = getCanvasPos(e)
  mousePosImg = screenToImg(pos.x, pos.y)
  if (isDragging) {
    const dx = pos.x - dragStartX, dy = pos.y - dragStartY
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true
    if (dragMoved) { panX = panStartX + dx; panY = panStartY + dy }
  }
}

function onMouseUp(e) {
  if (!isDragging) return
  isDragging = false; dragging.value = false

  if (!dragMoved) {
    const pos    = getCanvasPos(e)
    const imgPos = screenToImg(pos.x, pos.y)

    if (rulerMode.value) {
      // ── حالت متر: کلیک اول → نقطه A | کلیک دوم → نقطه B | کلیک بعدی → جابجایی chain ──
      if (rulerPoints.value.length < 2) {
        rulerPoints.value = [...rulerPoints.value, imgPos]
      } else {
        // زنجیره: نقطه B می‌شود A جدید، کلیک جدید = B
        rulerPoints.value = [rulerPoints.value[1], imgPos]
      }
    } else if (!allPlaced.value && nextNullIndex.value >= 0) {
      // ── حالت عادی: ثبت نقاط آناتومیک ──
      const newPts = [...points.value]
      newPts[nextNullIndex.value] = imgPos
      points.value = newPts
    }
  }
  dragMoved = false
}

function onMouseLeave() {
  mousePosImg = { x: -1, y: -1 }
  isDragging = false; dragging.value = false; dragMoved = false
}

// ─────────────────────── actions ─────────────────────────────────────────
async function resetPoints() {
  const currentMode = mode.value
  points.value           = Array(totalPoints.value).fill(null)
  result.value           = null
  savedResult.value      = null
  errorMsg.value         = ''
  rulerPoints.value      = []
  rulerMode.value        = false
  loadedFromServer.value = false

  // پاک کردن کش local فقط برای mode جاری
  if (currentMode === 'aruco') {
    savedLandmarksAruco.value = null
    savedResultAruco.value    = null
  } else {
    savedLandmarksPlain.value = null
    savedResultPlain.value    = null
  }

  // پاک‌کردن نقاط و نتیجه ذخیره‌شده از سرور — فقط برای mode جاری
  if (props.orderId) {
    try {
      const token = localStorage.getItem('token')
      await api.delete(
        `/foot-measurement/landmarks/${props.orderId}?mode=${currentMode}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
    } catch { /* silent */ }
  }
}

async function measure() {
  if (!allPlaced.value || measuring.value) return
  measuring.value = true
  errorMsg.value  = ''
  result.value    = null

  try {
    const token = localStorage.getItem('token')
    const headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    }

    let res
    if (mode.value === 'aruco') {
      // حالت ArUco — 4 نقطه پا
      const [toeTip, heel, ballRight, ballLeft] = points.value
      res = await api.post(
        `/foot-measurement/measure/${props.orderId}`,
        new URLSearchParams({
          ToeTipX:    toeTip.x.toFixed(2),    ToeTipY:    toeTip.y.toFixed(2),
          HeelX:      heel.x.toFixed(2),      HeelY:      heel.y.toFixed(2),
          BallRightX: ballRight.x.toFixed(2), BallRightY: ballRight.y.toFixed(2),
          BallLeftX:  ballLeft.x.toFixed(2),  BallLeftY:  ballLeft.y.toFixed(2),
        }),
        { headers }
      )
    } else {
      // حالت کاغذ سفید — 3 گوشه + 4 نقطه پا
      const [tl, tr, bl, toeTip, heel, ballRight, ballLeft] = points.value
      res = await api.post(
        `/foot-measurement/measure-plain/${props.orderId}`,
        new URLSearchParams({
          PaperTLX: tl.x.toFixed(2),       PaperTLY: tl.y.toFixed(2),
          PaperTRX: tr.x.toFixed(2),       PaperTRY: tr.y.toFixed(2),
          PaperBLX: bl.x.toFixed(2),       PaperBLY: bl.y.toFixed(2),
          ToeTipX:    toeTip.x.toFixed(2), ToeTipY:    toeTip.y.toFixed(2),
          HeelX:      heel.x.toFixed(2),   HeelY:      heel.y.toFixed(2),
          BallRightX: ballRight.x.toFixed(2), BallRightY: ballRight.y.toFixed(2),
          BallLeftX:  ballLeft.x.toFixed(2),  BallLeftY:  ballLeft.y.toFixed(2),
        }),
        { headers }
      )
    }

    result.value = res.data
    // کش نتیجه در ref مربوط به mode جاری
    const cachedResult = {
      lengthCm:   res.data.lengthCm,
      widthCm:    res.data.widthCm,
      shoeSize:   res.data.shoeSize   ?? 0,
      confidence: res.data.confidence ?? 0,
    }
    if (mode.value === 'aruco') savedResultAruco.value = cachedResult
    else                        savedResultPlain.value = cachedResult
    toast.add({ severity: 'success', summary: 'ذخیره شد', detail: res.data.message, life: 4000 })
    emit('measured', { lengthCm: res.data.lengthCm, widthCm: res.data.widthCm })
  } catch (err) {
    errorMsg.value = err?.response?.data || 'خطا در ارتباط با سرور.'
  } finally {
    measuring.value = false
  }
}

function close() { emit('update:modelValue', false) }

const confidenceClass = computed(() => {
  if (!result.value) return ''
  const c = result.value.confidence
  return c >= 80 ? 'high' : c >= 60 ? 'mid' : 'low'
})

onUnmounted(stopRaf)
</script>

<style scoped>
/* ── header ── */
.fm-header {
  display: flex; align-items: center; gap: 12px;
  direction: rtl; width: 100%;
}
.fm-header-icon {
  width: 40px; height: 40px; border-radius: 10px;
  background: linear-gradient(135deg, #f59e0b, #d97706);
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1.1rem; flex-shrink: 0;
}
.fm-header-text { flex: 1; min-width: 0; }
.fm-title { font-size: 0.96rem; font-weight: 700; color: #f1f5f9; }
.fm-sub   { font-size: 0.72rem; color: #64748b; margin-top: 2px; }

/* mode switch */
.fm-mode-switch {
  display: flex; gap: 4px; flex-shrink: 0;
}
.fm-mode-btn {
  display: flex; align-items: center; gap: 5px;
  padding: 5px 11px; border-radius: 8px;
  border: 1.5px solid #334155; background: transparent;
  color: #64748b; font-size: 0.75rem;
  font-family: 'Vazirmatn', sans-serif; cursor: pointer;
  transition: all 0.18s; white-space: nowrap;
}
.fm-mode-btn:hover { border-color: #475569; color: #94a3b8; }
.fm-mode-btn.active {
  border-color: #6366f1; background: #1e1b4b; color: #a5b4fc;
}

/* ── banner بارگذاری از سرور ── */
.fm-loaded-banner {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  padding: 8px 14px;
  background: linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.08));
  border-bottom: 1px solid rgba(99,102,241,0.25);
  direction: rtl;
}
.fm-banner-icon {
  font-size: 1rem; color: #a5b4fc; flex-shrink: 0;
}
.fm-banner-text {
  font-size: 0.8rem; color: #c4b5fd;
  font-family: 'Vazirmatn', sans-serif; flex: 1;
}
.fm-banner-repoint {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 4px 12px; border-radius: 7px;
  border: 1px solid rgba(99,102,241,0.4); background: rgba(99,102,241,0.12);
  color: #a5b4fc; font-family: 'Vazirmatn', sans-serif;
  font-size: 0.75rem; cursor: pointer; transition: all 0.18s;
}
.fm-banner-repoint:hover { background: rgba(99,102,241,0.22); border-color: #6366f1; color: #e0e7ff; }
.fm-banner-close {
  width: 24px; height: 24px; border-radius: 50%;
  border: none; background: transparent;
  color: #475569; cursor: pointer; transition: all 0.18s;
  display: flex; align-items: center; justify-content: center; font-size: 0.75rem;
}
.fm-banner-close:hover { background: rgba(239,68,68,0.15); color: #f87171; }

/* Transition banner */
.fm-banner-slide-enter-active { transition: all 0.2s ease; }
.fm-banner-slide-leave-active { transition: all 0.15s ease; }
.fm-banner-slide-enter-from   { opacity: 0; max-height: 0; padding-block: 0; }
.fm-banner-slide-leave-to     { opacity: 0; max-height: 0; padding-block: 0; }

/* ── steps bar ── */
.fm-steps {
  display: flex; gap: 5px; flex-wrap: wrap; align-items: center;
  padding: 10px 14px 8px;
  border-bottom: 1px solid #1e293b;
  direction: rtl; background: #0a0f1e;
}
.fm-phase-label {
  display: flex; align-items: center; gap: 5px;
  font-size: 0.7rem; font-weight: 700; color: #64748b;
  font-family: 'Vazirmatn', sans-serif;
  padding: 0 4px;
}
.fm-phase-sep {
  width: 1px; height: 28px;
  background: #1e293b; margin: 0 4px;
  flex-shrink: 0;
}
.fm-step {
  display: flex; align-items: center; gap: 6px;
  padding: 4px 10px 4px 6px;
  border-radius: 20px; border: 1.5px solid #1e293b;
  background: #0f172a; transition: all 0.2s;
}
.fm-step.active  { border-color: #6366f1; background: #1e1b4b; }
.fm-step.done    { border-color: #14532d; background: #052e16; }
.fm-step.waiting { opacity: 0.4; }
.fm-step-dot {
  width: 20px; height: 20px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.68rem; font-weight: 700; color: #fff; flex-shrink: 0;
}
.fm-step-label { font-size: 0.74rem; color: #cbd5e1; font-family: 'Vazirmatn', sans-serif; }

/* ── toolbar ── */
.fm-toolbar {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  padding: 7px 14px; background: #111827;
  border-bottom: 1px solid #1e293b; direction: rtl;
}
.fm-zoom-badge {
  display: inline-flex; align-items: center; gap: 4px;
  background: #1e293b; color: #94a3b8;
  padding: 3px 10px; border-radius: 12px;
  font-size: 0.75rem; font-weight: 600;
  font-family: 'Courier New', monospace; min-width: 62px;
}
.fm-btn-fit {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 4px 10px; border-radius: 7px;
  border: 1px solid #334155; background: transparent;
  color: #94a3b8; font-size: 0.75rem;
  font-family: 'Vazirmatn', sans-serif; cursor: pointer; transition: all 0.18s;
}
.fm-btn-fit:hover { border-color: #6366f1; color: #a5b4fc; background: #1e1b4b; }
.fm-hint-next {
  display: inline-flex; align-items: center; gap: 7px;
  font-size: 0.78rem; color: #cbd5e1;
  font-family: 'Vazirmatn', sans-serif; margin-right: auto;
}
.fm-hint-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.fm-hint-ok {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 0.78rem; color: #4ade80;
  font-family: 'Vazirmatn', sans-serif; margin-right: auto;
}

/* ── دکمه متر ── */
.fm-btn-ruler {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 4px 11px; border-radius: 7px;
  border: 1.5px solid #334155; background: transparent;
  color: #94a3b8; font-size: 0.75rem;
  font-family: 'Vazirmatn', sans-serif; cursor: pointer;
  transition: all 0.18s; white-space: nowrap;
}
.fm-btn-ruler:hover { border-color: #fbbf24; color: #fbbf24; background: rgba(251,191,36,0.08); }
.fm-btn-ruler.active {
  border-color: #fbbf24; background: rgba(251,191,36,0.15); color: #fbbf24;
  box-shadow: 0 0 0 1px rgba(251,191,36,0.25);
}

/* ── hint حالت متر ── */
.fm-hint-ruler {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 0.78rem; color: #fbbf24;
  font-family: 'Vazirmatn', sans-serif; margin-right: auto;
  animation: fm-ruler-blink 1.4s ease-in-out infinite;
}
.fm-hint-ruler.done {
  color: #4ade80; animation: none;
}
.fm-hint-ruler-a {
  display: inline-flex; align-items: center; justify-content: center;
  width: 17px; height: 17px; border-radius: 50%;
  background: #fbbf24; color: #000;
  font-size: 0.65rem; font-weight: 900;
}
@keyframes fm-ruler-blink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.6; }
}

/* ── نوار نتیجه متر (زیر canvas) ── */
.fm-ruler-strip {
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
  padding: 10px 16px;
  background: linear-gradient(135deg, rgba(251,191,36,0.1), rgba(245,158,11,0.06));
  border-top: 1px solid rgba(251,191,36,0.25);
  border-bottom: 1px solid rgba(251,191,36,0.15);
  direction: rtl;
}
.fm-ruler-strip-icon {
  width: 34px; height: 34px; border-radius: 9px; flex-shrink: 0;
  background: rgba(251,191,36,0.18); border: 1px solid rgba(251,191,36,0.35);
  display: flex; align-items: center; justify-content: center;
  color: #fbbf24;
}
.fm-ruler-strip-body {
  display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0;
}
.fm-ruler-strip-label {
  font-size: 0.68rem; color: #92400e;
  font-family: 'Vazirmatn', sans-serif;
  color: rgba(251,191,36,0.7);
}
.fm-ruler-strip-value {
  font-size: 1.25rem; font-weight: 900; color: #fbbf24;
  font-family: 'Courier New', monospace; letter-spacing: 0.02em;
}
.fm-ruler-strip-note {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 0.7rem; color: #78716c;
  font-family: 'Vazirmatn', sans-serif;
  padding: 4px 10px; border-radius: 12px;
  background: rgba(120,113,108,0.12); border: 1px solid #292524;
}
.fm-ruler-strip-clear {
  margin-right: auto; width: 28px; height: 28px;
  border-radius: 50%; border: 1px solid #334155;
  background: transparent; color: #64748b;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all 0.18s; font-size: 0.8rem;
  flex-shrink: 0;
}
.fm-ruler-strip-clear:hover { border-color: #ef4444; color: #ef4444; background: rgba(239,68,68,0.1); }

/* ── Transition ── */
.fm-ruler-slide-enter-active { transition: all 0.22s ease; }
.fm-ruler-slide-leave-active { transition: all 0.18s ease; }
.fm-ruler-slide-enter-from   { opacity: 0; transform: translateY(-6px); }
.fm-ruler-slide-leave-to     { opacity: 0; transform: translateY(-4px); }

/* ── نتیجه متر در toolbar (حذف شد — استفاده از strip) ── */
.fm-ruler-note { font-size: 0.68rem; color: #64748b; font-style: italic; }

/* ── canvas ── */
.fm-canvas-wrap {
  position: relative; width: 100%; height: 52vh; min-height: 300px;
  background: #000; overflow: hidden;
  user-select: none; -webkit-user-select: none;
}
.fm-canvas { display: block; width: 100%; height: 100%; }
.fm-canvas-loading {
  position: absolute; inset: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 10px; color: #64748b;
  font-family: 'Vazirmatn', sans-serif; font-size: 0.9rem; pointer-events: none;
}
.fm-canvas-loading .pi { font-size: 1.6rem; }

/* ── result ── */
.fm-result {
  display: flex; flex-wrap: wrap;
  border-top: 1px solid #1e293b; direction: rtl; background: #0a0f1e;
}
.fm-result-item {
  flex: 1; min-width: 110px;
  display: flex; flex-direction: column; align-items: center;
  padding: 13px 10px; border-left: 1px solid #1e293b;
}
.fm-result-item:last-child { border-left: none; }
.fm-result-lbl { font-size: 0.7rem; color: #64748b; margin-bottom: 4px; }
.fm-result-val {
  font-size: 1.3rem; font-weight: 800; color: #a5b4fc;
  font-family: 'Courier New', monospace;
}
.fm-result-val small { font-size: 0.68rem; font-weight: 400; color: #475569; }
.fm-result-val.confidence.high { color: #4ade80; }
.fm-result-val.confidence.mid  { color: #fbbf24; }
.fm-result-val.confidence.low  { color: #f87171; }

/* ── warning / error ── */
.fm-warning {
  display: flex; align-items: center; gap: 8px;
  margin: 8px 14px 2px;
  padding: 9px 13px;
  background: #451a03; border: 1px solid #92400e;
  border-radius: 8px; color: #fcd34d;
  font-size: 0.82rem; font-family: 'Vazirmatn', sans-serif; direction: rtl;
}
.fm-error {
  display: flex; align-items: center; gap: 8px;
  margin: 8px 14px 2px;
  padding: 9px 13px;
  background: #450a0a; border: 1px solid #b91c1c;
  border-radius: 8px; color: #fca5a5;
  font-size: 0.84rem; font-family: 'Vazirmatn', sans-serif; direction: rtl;
}

/* ── footer ── */
.fm-footer {
  display: flex; justify-content: space-between; align-items: center;
  direction: rtl; gap: 10px;
}
.fm-btn-reset {
  display: flex; align-items: center; gap: 6px;
  padding: 7px 14px; border-radius: 8px;
  border: 1.5px solid #334155; background: transparent;
  color: #94a3b8; font-family: 'Vazirmatn', sans-serif;
  font-size: 0.82rem; cursor: pointer; transition: all 0.2s;
}
.fm-btn-reset:hover:not(:disabled) { border-color: #475569; color: #e2e8f0; }
.fm-btn-reset:disabled { opacity: 0.4; cursor: not-allowed; }
.fm-btn-cancel {
  padding: 7px 16px; border-radius: 8px;
  border: 1.5px solid #334155; background: transparent;
  color: #94a3b8; font-family: 'Vazirmatn', sans-serif;
  font-size: 0.85rem; cursor: pointer; transition: all 0.2s;
}
.fm-btn-cancel:hover:not(:disabled) { border-color: #475569; color: #e2e8f0; }
.fm-btn-cancel:disabled { opacity: 0.4; cursor: not-allowed; }
.fm-btn-measure {
  display: flex; align-items: center; gap: 7px;
  padding: 8px 20px; border-radius: 9px; border: none;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff; font-family: 'Vazirmatn', sans-serif;
  font-size: 0.88rem; font-weight: 700; cursor: pointer;
  box-shadow: 0 3px 12px rgba(99,102,241,0.35); transition: all 0.2s;
}
.fm-btn-measure:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 5px 18px rgba(99,102,241,0.5); }
.fm-btn-measure:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

/* ── mobile ── */
@media (max-width: 600px) {
  .fm-header { flex-wrap: wrap; }
  .fm-mode-switch { order: 3; width: 100%; }
  .fm-mode-btn { flex: 1; justify-content: center; }
  .fm-steps { gap: 4px; padding: 7px 8px; }
  .fm-step  { padding: 3px 7px 3px 4px; }
  .fm-step-label { font-size: 0.68rem; }
  .fm-canvas-wrap { height: 44vh; }
  .fm-result-val  { font-size: 1rem; }
  .fm-footer { flex-direction: column; align-items: stretch; }
  .fm-footer > div { justify-content: flex-end; }
  .fm-btn-measure { flex: 1; justify-content: center; }
}
</style>
