<script setup>
import { computed, reactive, watch } from 'vue'
import { CircleAlert, LoaderCircle, PencilLine, Save, X } from 'lucide-vue-next'

const props = defineProps({
  open: { type: Boolean, default: false },
  transaction: { type: Object, default: null },
  members: { type: Array, default: () => [] },
  months: { type: Array, default: () => [] },
  saving: { type: Boolean, default: false },
  error: { type: String, default: '' },
})

const emit = defineEmits(['close', 'save'])

const form = reactive({
  memberId: '',
  type: '',
  amount: null,
  date: '',
  month: '',
  description: '',
  status: 'Pending',
})

const TYPE_OPTIONS = {
  savings: ['Deposit', 'Withdrawal'],
  loan: ['New Loan', 'Payment'],
  social: ['Deposit', 'Withdrawal'],
}

const category = computed(() => props.transaction?.category || '')
const typeOptions = computed(() => TYPE_OPTIONS[category.value] || [])
const hasTypeField = computed(() => typeOptions.value.length > 0)
const hasMonthField = computed(() => category.value === 'dues')
const hasDescriptionField = computed(() => ['social', 'penalties'].includes(category.value))
const hasStatusField = computed(() => category.value === 'penalties')
const isAutomaticPenalty = computed(
  () => category.value === 'penalties' && props.transaction?.source === 'Automatic',
)

const categoryLabel = computed(() => {
  const labels = {
    savings: 'Savings',
    loan: 'Loan',
    dues: 'Monthly Dues',
    social: 'Social Funds',
    penalties: 'Penalty',
  }
  return labels[category.value] || 'Financial'
})

const descriptionLabel = computed(() =>
  category.value === 'social' ? 'Description / Remarks' : 'Reason',
)

const descriptionPlaceholder = computed(() =>
  category.value === 'social' ? 'e.g. Medical assistance' : 'e.g. Late monthly dues',
)

function pad(value) {
  return String(value).padStart(2, '0')
}

function normalizeDate(value) {
  if (!value) return ''
  return String(value).slice(0, 10)
}

function populate() {
  const tx = props.transaction
  if (!tx) return

  form.memberId = tx.memberId || ''
  form.type = tx.type || typeOptions.value[0] || ''
  form.amount = tx.amount === null || tx.amount === undefined ? null : Math.abs(Number(tx.amount))
  form.date = normalizeDate(tx.date)
  form.month = tx.month || props.months[0] || ''
  form.description = tx.description || ''
  form.status = tx.status || 'Pending'
}

watch(
  () => [props.open, props.transaction],
  () => {
    if (props.open) populate()
  },
  { immediate: true },
)

function close() {
  if (!props.saving) emit('close')
}

function submit() {
  const amount = Number(form.amount)
  const memberId = String(form.memberId || '').trim()

  if (!memberId) return
  if (!Number.isFinite(amount) || amount <= 0) return
  if (!form.date) return
  if (hasTypeField.value && !form.type) return
  if (hasMonthField.value && !form.month) return

  emit('save', {
    memberId,
    type: hasTypeField.value ? form.type : null,
    amount,
    date: normalizeDate(form.date),
    month: hasMonthField.value ? form.month : null,
    description: hasDescriptionField.value ? form.description.trim() : null,
    status: hasStatusField.value ? form.status : null,
  })
}

function onKey(event) {
  if (event.key === 'Escape') close()
}
</script>

<template>
  <transition name="edit-modal">
    <div v-if="open" class="edit-overlay" role="presentation" @click.self="close" @keydown="onKey">
      <section class="edit-card" role="dialog" aria-modal="true" aria-labelledby="edit-title">
        <header class="edit-head">
          <div class="edit-title">
            <span class="edit-ic" aria-hidden="true">
              <PencilLine :size="19" />
            </span>
            <div>
              <h3 id="edit-title">Edit {{ categoryLabel }} Transaction</h3>
              <p>Record #{{ transaction?.recordId }} · {{ transaction?.member }}</p>
            </div>
          </div>

          <button class="icon-btn" type="button" aria-label="Close edit dialog" @click="close">
            <X :size="18" aria-hidden="true" />
          </button>
        </header>

        <form class="edit-form" @submit.prevent="submit">
          <div class="edit-grid">
            <div class="edit-field full">
              <label for="edit-member">Member</label>
              <select
                id="edit-member"
                v-model="form.memberId"
                :disabled="isAutomaticPenalty"
                required
              >
                <option v-for="member in members" :key="member.id" :value="member.id">
                  {{ member.name }} ({{ member.id }})
                </option>
              </select>
              <small v-if="isAutomaticPenalty" class="edit-hint">
                Automatic loan penalties remain linked to the member who owns the source loan.
              </small>
            </div>

            <div v-if="hasTypeField" class="edit-field">
              <label for="edit-type">Transaction Type</label>
              <select id="edit-type" v-model="form.type" required>
                <option v-for="option in typeOptions" :key="option" :value="option">
                  {{ option }}
                </option>
              </select>
            </div>

            <div class="edit-field">
              <label for="edit-amount">Amount (₱)</label>
              <input
                id="edit-amount"
                v-model.number="form.amount"
                type="number"
                min="0.01"
                max="100000000"
                step="0.01"
                required
              />
            </div>

            <div class="edit-field">
              <label for="edit-date">Date</label>
              <input id="edit-date" v-model="form.date" type="date" required />
            </div>

            <div v-if="hasMonthField" class="edit-field">
              <label for="edit-month">Month</label>
              <select id="edit-month" v-model="form.month" required>
                <option v-for="month in months" :key="month" :value="month">
                  {{ month }}
                </option>
              </select>
            </div>

            <div v-if="hasStatusField" class="edit-field">
              <label for="edit-status">Status</label>
              <select id="edit-status" v-model="form.status">
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
              </select>
            </div>

            <div v-if="hasDescriptionField" class="edit-field full">
              <label for="edit-description">{{ descriptionLabel }}</label>
              <input
                id="edit-description"
                v-model.trim="form.description"
                type="text"
                maxlength="255"
                :placeholder="descriptionPlaceholder"
              />
            </div>
          </div>

          <p v-if="error" class="edit-error" role="alert">
            <CircleAlert :size="14" aria-hidden="true" />
            {{ error }}
          </p>

          <footer class="edit-actions">
            <button class="btn-ghost" type="button" :disabled="saving" @click="close">
              Cancel
            </button>
            <button class="btn-primary" type="submit" :disabled="saving">
              <LoaderCircle v-if="saving" :size="15" class="spin" aria-hidden="true" />
              <Save v-else :size="15" aria-hidden="true" />
              {{ saving ? 'Updating…' : 'Save Changes' }}
            </button>
          </footer>
        </form>
      </section>
    </div>
  </transition>
</template>

<style scoped>
.edit-overlay {
  position: fixed;
  inset: 0;
  z-index: 110;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(8, 37, 23, 0.55);
  backdrop-filter: blur(3px);
}

.edit-card {
  width: 100%;
  max-width: 580px;
  max-height: calc(100vh - 36px);
  overflow-y: auto;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: 0 24px 60px rgba(8, 37, 23, 0.28);
}

.edit-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 20px 22px 16px;
  border-bottom: 1px solid var(--line);
}

.edit-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.edit-ic {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: var(--green-100);
  color: var(--green-800);
  flex-shrink: 0;
}

.edit-title h3 {
  margin: 0;
  color: var(--green-900);
  font-size: 17px;
}

.edit-title p {
  margin-top: 3px;
  color: var(--muted);
  font-size: 12.5px;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: #fff;
  color: var(--muted);
}

.icon-btn:hover {
  background: var(--green-50);
  color: var(--green-800);
}

.edit-form {
  padding: 20px 22px 22px;
}

.edit-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px 16px;
}

.edit-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.edit-field.full {
  grid-column: 1 / -1;
}

.edit-field label {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.edit-field input,
.edit-field select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: #fff;
  color: var(--ink);
  font-family: inherit;
  font-size: 13.5px;
  outline: none;
}

.edit-field input:focus,
.edit-field select:focus {
  border-color: var(--green-700);
  box-shadow: 0 0 0 3px rgba(14, 61, 36, 0.08);
}

.edit-field select:disabled {
  background: var(--green-50);
  color: var(--muted);
  cursor: not-allowed;
}

.edit-hint {
  color: var(--muted);
  font-size: 11.5px;
  line-height: 1.4;
}

.edit-error {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 16px 0 0;
  padding: 9px 12px;
  border: 1px solid #f5c6c6;
  border-radius: 8px;
  background: var(--color-danger-bg);
  color: var(--color-danger-700);
  font-size: 12.5px;
  font-weight: 600;
}

.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
}

.edit-actions .btn-primary,
.edit-actions .btn-ghost {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 9px 18px;
  border-radius: 8px;
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
}

.edit-actions .btn-primary {
  border: 1px solid var(--green-700);
  background: var(--green-700);
  color: #fff;
}

.edit-actions .btn-primary:hover:not(:disabled) {
  background: var(--green-600);
}

.edit-actions .btn-ghost {
  border: 1px solid var(--line);
  background: #fff;
  color: var(--muted);
}

.edit-actions .btn-ghost:hover:not(:disabled) {
  border-color: var(--green-700);
  color: var(--green-700);
}

.edit-actions button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.spin {
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.edit-modal-enter-active,
.edit-modal-leave-active {
  transition: opacity 0.18s ease;
}

.edit-modal-enter-active .edit-card,
.edit-modal-leave-active .edit-card {
  transition: transform 0.18s ease;
}

.edit-modal-enter-from,
.edit-modal-leave-to {
  opacity: 0;
}

.edit-modal-enter-from .edit-card,
.edit-modal-leave-to .edit-card {
  transform: translateY(10px) scale(0.98);
}

@media (max-width: 580px) {
  .edit-grid {
    grid-template-columns: 1fr;
  }

  .edit-actions {
    flex-direction: column-reverse;
  }

  .edit-actions button {
    width: 100%;
    justify-content: center;
  }
}
</style>
