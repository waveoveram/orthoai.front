<template>
  <Dialog
    v-model:visible="visible"
    modal
    :closable="true"
    :style="{ width: '420px', maxWidth: '95vw' }"
    :pt="{ header: { style: 'background:#1e293b;color:#f1f5f9;padding:1rem 1.25rem;border-radius:8px 8px 0 0' }, content: { style: 'background:#0f172a;padding:1.5rem' }, footer: { style: 'background:#0f172a;padding:0.75rem 1.5rem 1.25rem;border-top:1px solid #1e293b' } }"
  >
    <template #header>
      <span style="font-weight:700;font-size:1rem">🔒 تغییر رمز عبور</span>
    </template>

    <div class="cp-form">
      <div class="cp-field">
        <label>رمز عبور فعلی</label>
        <div class="cp-input-wrap">
          <InputText
            v-model="form.currentPassword"
            :type="show.current ? 'text' : 'password'"
            placeholder="رمز عبور فعلی"
            class="cp-input"
            :class="{ 'cp-error': errors.current }"
          />
          <button type="button" class="cp-eye" @click="show.current = !show.current">
            {{ show.current ? '🙈' : '👁' }}
          </button>
        </div>
        <span v-if="errors.current" class="cp-err-msg">{{ errors.current }}</span>
      </div>

      <div class="cp-field">
        <label>رمز عبور جدید</label>
        <div class="cp-input-wrap">
          <InputText
            v-model="form.newPassword"
            :type="show.new ? 'text' : 'password'"
            placeholder="حداقل ۶ کاراکتر"
            class="cp-input"
            :class="{ 'cp-error': errors.new }"
          />
          <button type="button" class="cp-eye" @click="show.new = !show.new">
            {{ show.new ? '🙈' : '👁' }}
          </button>
        </div>
        <span v-if="errors.new" class="cp-err-msg">{{ errors.new }}</span>
      </div>

      <div class="cp-field">
        <label>تکرار رمز عبور جدید</label>
        <div class="cp-input-wrap">
          <InputText
            v-model="form.confirmPassword"
            :type="show.confirm ? 'text' : 'password'"
            placeholder="تکرار رمز عبور جدید"
            class="cp-input"
            :class="{ 'cp-error': errors.confirm }"
          />
          <button type="button" class="cp-eye" @click="show.confirm = !show.confirm">
            {{ show.confirm ? '🙈' : '👁' }}
          </button>
        </div>
        <span v-if="errors.confirm" class="cp-err-msg">{{ errors.confirm }}</span>
      </div>

      <div v-if="serverError" class="cp-server-err">{{ serverError }}</div>
      <div v-if="successMsg" class="cp-success">{{ successMsg }}</div>
    </div>

    <template #footer>
      <div class="cp-footer">
        <Button label="انصراف" severity="secondary" text @click="close" :disabled="saving" />
        <Button label="ذخیره" icon="pi pi-check" :loading="saving" @click="save" />
      </div>
    </template>
  </Dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import Dialog    from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Button    from 'primevue/button'
import { useToast } from 'primevue/usetoast'
import api from '@/services/api'

const props = defineProps({ modelValue: { type: Boolean, default: false } })
const emit  = defineEmits(['update:modelValue'])

const toast = useToast()

const visible = ref(false)
watch(() => props.modelValue, v => {
  visible.value = v
  if (v) reset()
})
watch(visible, v => { if (!v) emit('update:modelValue', false) })

const form = ref({ currentPassword: '', newPassword: '', confirmPassword: '' })
const show   = ref({ current: false, new: false, confirm: false })
const errors = ref({ current: '', new: '', confirm: '' })
const serverError = ref('')
const successMsg  = ref('')
const saving = ref(false)

function reset() {
  form.value = { currentPassword: '', newPassword: '', confirmPassword: '' }
  show.value = { current: false, new: false, confirm: false }
  errors.value = { current: '', new: '', confirm: '' }
  serverError.value = ''
  successMsg.value  = ''
}

function validate() {
  errors.value = { current: '', new: '', confirm: '' }
  let ok = true
  if (!form.value.currentPassword) { errors.value.current = 'رمز عبور فعلی الزامی است.'; ok = false }
  if (!form.value.newPassword || form.value.newPassword.length < 6) { errors.value.new = 'رمز عبور جدید باید حداقل ۶ کاراکتر باشد.'; ok = false }
  if (form.value.newPassword !== form.value.confirmPassword) { errors.value.confirm = 'رمز عبور جدید و تکرار آن یکسان نیستند.'; ok = false }
  return ok
}

async function save() {
  serverError.value = ''
  successMsg.value  = ''
  if (!validate()) return
  saving.value = true
  try {
    const token = localStorage.getItem('token')
    await api.post('/auth/change-password',
      { currentPassword: form.value.currentPassword, newPassword: form.value.newPassword },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    successMsg.value = 'رمز عبور با موفقیت تغییر یافت.'
    toast.add({ severity: 'success', summary: 'موفق', detail: 'رمز عبور تغییر یافت.', life: 3000 })
    setTimeout(() => close(), 1500)
  } catch (err) {
    const msg = err?.response?.data || 'خطا در تغییر رمز عبور.'
    serverError.value = typeof msg === 'string' ? msg : JSON.stringify(msg)
  } finally {
    saving.value = false
  }
}

function close() { emit('update:modelValue', false) }
</script>

<style scoped>
.cp-form { display: flex; flex-direction: column; gap: 1.1rem; }

.cp-field { display: flex; flex-direction: column; gap: 0.35rem; }
.cp-field label { color: #94a3b8; font-size: 0.85rem; }

.cp-input-wrap { position: relative; display: flex; align-items: center; }
.cp-input { width: 100%; background: #1e293b; border: 1px solid #334155; color: #f1f5f9;
  border-radius: 6px; padding: 0.55rem 2.4rem 0.55rem 0.75rem; font-size: 0.95rem; direction: ltr; }
.cp-input:focus { border-color: #3b82f6; outline: none; box-shadow: 0 0 0 2px rgba(59,130,246,.25); }
.cp-input.cp-error { border-color: #ef4444; }

.cp-eye { position: absolute; left: 0.5rem; background: none; border: none; cursor: pointer;
  font-size: 1rem; padding: 0; line-height: 1; color: #64748b; }
.cp-eye:hover { color: #94a3b8; }

.cp-err-msg  { color: #f87171; font-size: 0.78rem; }
.cp-server-err { background: #450a0a; border: 1px solid #b91c1c; color: #fca5a5;
  border-radius: 6px; padding: 0.6rem 0.9rem; font-size: 0.88rem; }
.cp-success    { background: #052e16; border: 1px solid #16a34a; color: #86efac;
  border-radius: 6px; padding: 0.6rem 0.9rem; font-size: 0.88rem; }

.cp-footer { display: flex; justify-content: flex-end; gap: 0.75rem; }
</style>
