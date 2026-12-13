<script setup>
import { CircleAlert, CircleCheck, Info, X } from 'lucide-vue-next'
import { onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  tone: { type: String, default: 'info' },
  title: { type: String, default: '' },
  message: { type: String, default: '' },
  confirmLabel: { type: String, default: 'OK' },
})

const emit = defineEmits(['close'])

function close() {
  emit('close')
}

function onKey(event) {
  if (event.key === 'Escape' && props.open) close()
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <transition name="popup">
    <div v-if="open" class="popup-overlay" role="presentation" @click.self="close">
      <div
        class="popup-card"
        :class="`tone-${tone}`"
        role="alertdialog"
        aria-modal="true"
        :aria-label="title || 'Notification'"
      >
        <button class="popup-close" type="button" aria-label="Close notification" @click="close">
          <X :size="17" aria-hidden="true" />
        </button>

        <div class="popup-ic" aria-hidden="true">
          <CircleAlert v-if="tone === 'error'" :size="28" :stroke-width="1.9" />
          <CircleCheck v-else-if="tone === 'success'" :size="28" :stroke-width="1.9" />
          <Info v-else :size="28" :stroke-width="1.9" />
        </div>

        <h3>{{ title }}</h3>
        <p>{{ message }}</p>

        <button class="popup-btn" type="button" @click="close">
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </transition>
</template>

<style scoped>
.popup-overlay {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(8, 37, 23, 0.55);
  backdrop-filter: blur(3px);
}

.popup-card {
  position: relative;
  width: 100%;
  max-width: 420px;
  padding: 26px 24px 22px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  text-align: center;
}

.popup-close {
  position: absolute;
  top: 10px;
  right: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  color: var(--color-text-muted);
}

.popup-close:hover {
  background: var(--color-primary-50);
  color: var(--color-primary-800);
}

.popup-ic {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 58px;
  height: 58px;
  margin: 0 auto 14px;
  border-radius: 50%;
}

.tone-error .popup-ic {
  background: var(--color-danger-bg);
  color: var(--color-danger-700);
}

.tone-success .popup-ic {
  background: var(--color-success-bg);
  color: var(--color-success-700);
}

.tone-info .popup-ic {
  background: var(--color-primary-100);
  color: var(--color-primary-700);
}

.popup-card h3 {
  color: var(--color-primary-900);
  font-size: 17.5px;
  letter-spacing: -0.01em;
}

.popup-card p {
  margin-top: 8px;
  color: var(--color-text-muted);
  font-size: 13.5px;
  line-height: 1.6;
}

.popup-btn {
  width: 100%;
  min-height: 42px;
  margin-top: 20px;
  padding: 10px 16px;
  background: var(--color-primary-800);
  border: 1px solid var(--color-primary-800);
  border-radius: var(--radius-sm);
  color: #fff;
  font-size: 13.5px;
  font-weight: 700;
}

.popup-btn:hover {
  background: var(--color-primary-700);
  border-color: var(--color-primary-700);
}

.tone-error .popup-btn {
  background: var(--color-danger-700);
  border-color: var(--color-danger-700);
}

.tone-error .popup-btn:hover {
  background: #961d13;
  border-color: #961d13;
}

.popup-enter-active,
.popup-leave-active {
  transition: opacity 0.2s ease;
}

.popup-enter-active .popup-card,
.popup-leave-active .popup-card {
  transition: transform 0.2s ease;
}

.popup-enter-from,
.popup-leave-to {
  opacity: 0;
}

.popup-enter-from .popup-card,
.popup-leave-to .popup-card {
  transform: translateY(12px) scale(0.97);
}
</style>
