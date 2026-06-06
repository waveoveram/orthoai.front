<template>
  <div class="faq-item" :class="{ open }">
    <button class="faq-q" @click="open = !open">
      <span class="q-text" v-html="highlighted(item.q)" />
      <span class="chevron">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </span>
    </button>

    <Transition name="slide">
      <div v-if="open" class="faq-a">
        <p v-for="(line, i) in lines" :key="i" v-html="highlighted(line)" />
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  item:      { type: Object,  required: true },
  highlight: { type: String,  default: '' },
})

const open = ref(false)

// تبدیل خط‌های جدید به پاراگراف جداگانه
const lines = computed(() =>
  props.item.a.split('\n').filter(l => l.trim())
)

// هایلایت کلمه جستجو‌شده
function highlighted(text) {
  if (!props.highlight?.trim()) return text
  const escaped = props.highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return text.replace(
    new RegExp(escaped, 'gi'),
    m => `<mark>${m}</mark>`
  )
}
</script>

<style scoped>
.faq-item {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
  transition: border-color 0.2s;
}

.faq-item:hover  { border-color: rgba(59,130,246,0.3); }
.faq-item.open   { border-color: rgba(59,130,246,0.5); }

.faq-q {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
  background: none;
  border: none;
  cursor: pointer;
  text-align: right;
  font-family: inherit;
}

.q-text {
  font-size: 0.97rem;
  font-weight: 600;
  color: var(--text);
  line-height: 1.6;
  flex: 1;
}

.faq-item.open .q-text { color: #fff; }

.chevron {
  width: 24px; height: 24px;
  flex-shrink: 0;
  color: var(--muted);
  transition: transform 0.3s;
}

.faq-item.open .chevron {
  transform: rotate(180deg);
  color: var(--accent2);
}

.chevron svg { width: 100%; height: 100%; }

/* Answer */
.faq-a {
  padding: 0 24px 20px;
  border-top: 1px solid var(--border);
}

.faq-a p {
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.85;
  margin-top: 16px;
}

/* Highlight */
:deep(mark) {
  background: rgba(59,130,246,0.3);
  color: var(--accent2);
  border-radius: 3px;
  padding: 1px 3px;
}

/* Transition */
.slide-enter-active,
.slide-leave-active {
  transition: max-height 0.3s ease, opacity 0.25s ease;
  overflow: hidden;
}

.slide-enter-from,
.slide-leave-to {
  max-height: 0;
  opacity: 0;
}

.slide-enter-to,
.slide-leave-from {
  max-height: 600px;
  opacity: 1;
}
</style>
