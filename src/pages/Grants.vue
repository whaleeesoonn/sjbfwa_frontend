<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import {
  HandHeart,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  LoaderCircle,
  CircleAlert,
  CircleCheck,
  Landmark,
  CalendarDays,
  Building2,
  ReceiptText,
  Info,
} from 'lucide-vue-next'
import api from '../services/api'
import { loadSession } from '../services/session'

const session = loadSession() || {}
const isAdmin = session.role === 'admin'
const memberId = session.memberId || ''

const STATUSES = ['Announced', 'Ongoing', 'Completed', 'Cancelled']

const grants = ref([])
const disbursements = ref([])
const loading = ref(false)
const saving = ref(false)
const deletingId = ref(null)
const error = ref('')
const success = ref('')
const editingId = ref(null)

function todayISO() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`
}

const form = reactive({
  title: '',
  agency: '',
  description: '',
  amount: null,
  date: todayISO(),
  status: 'Announced',
  remarks: '',
})

const totalAmount = computed(() =>
  grants.value.reduce((sum, grant) => sum + (Number(grant.amount) || 0), 0),
)
const activeCount = computed(
  () => grants.value.filter((grant) => ['Announced', 'Ongoing'].includes(grant.status)).length,
)
const disbursementTotal = computed(() =>
  disbursements.value.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
)

function fmt(value) {
  return (
    '₱' +
    (Number(value) || 0).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  )
}

function formatDate(value) {
  if (!value) return ''
  const parts = String(value).slice(0, 10).split('-')
  if (parts.length !== 3) return String(value)
  return new Date(`${parts[0]}-${parts[1]}-${parts[2]}T00:00:00`).toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function resetForm() {
  editingId.value = null
  form.title = ''
  form.agency = ''
  form.description = ''
  form.amount = null
  form.date = todayISO()
  form.status = 'Announced'
  form.remarks = ''
}

function editGrant(grant) {
  editingId.value = grant.id
  form.title = grant.title
  form.agency = grant.agency
  form.description = grant.description
  form.amount = Number(grant.amount)
  form.date = String(grant.date).slice(0, 10)
  form.status = grant.status
  form.remarks = grant.remarks || ''
  error.value = ''
  success.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function setFlash(message) {
  success.value = message
  setTimeout(() => {
    success.value = ''
  }, 3500)
}

async function loadGrants() {
  loading.value = true
  error.value = ''
  try {
    const response = await api.get('/grants/')
    grants.value = Array.isArray(response.data) ? response.data : []
  } catch {
    error.value = 'Unable to load government grants. Please try again.'
  } finally {
    loading.value = false
  }
}

async function loadDisbursements() {
  try {
    if (isAdmin) {
      const response = await api.get('/finance/summary')
      const activities = Array.isArray(response.data?.activities) ? response.data.activities : []
      disbursements.value = activities
        .filter((activity) => activity.type === 'social')
        .map((activity) => {
          const amount = Number(activity.amount) || 0
          const note = String(activity.note || activity.details || '')
          const [noteType, ...noteRest] = note.split(':')
          return {
            date: activity.date,
            member: activity.member,
            type: noteType === 'Withdrawal' ? 'Withdrawal' : 'Deposit',
            purpose: noteRest.join(':').trim() || note,
            amount,
          }
        })
    } else if (memberId) {
      const response = await api.get(`/finance/${encodeURIComponent(memberId)}`)
      const records = Array.isArray(response.data?.grantRecords) ? response.data.grantRecords : []
      disbursements.value = records.map((record) => ({
        date: record.date,
        member: response.data?.name || session.name || 'Member',
        type: record.type === 'Withdrawal' ? 'Withdrawal' : 'Deposit',
        purpose: record.purpose,
        amount: Number(record.amount) || 0,
      }))
    }
  } catch {
    disbursements.value = []
  }
}

async function submitGrant() {
  error.value = ''
  success.value = ''

  if (!form.title.trim() || !form.agency.trim() || !form.description.trim()) {
    error.value = 'Grant title, agency, and description are required.'
    return
  }

  if (!Number.isFinite(Number(form.amount)) || Number(form.amount) <= 0) {
    error.value = 'Enter a grant amount greater than zero.'
    return
  }

  if (!form.date) {
    error.value = 'Select the date the grant was received or announced.'
    return
  }

  saving.value = true

  const payload = {
    title: form.title.trim(),
    agency: form.agency.trim(),
    description: form.description.trim(),
    amount: Number(form.amount),
    date: form.date,
    status: form.status,
    remarks: form.remarks.trim() || null,
  }

  try {
    if (editingId.value) {
      await api.put(`/grants/${editingId.value}`, payload)
      setFlash('Government grant updated successfully.')
    } else {
      await api.post('/grants/', payload)
      setFlash('Government grant added successfully.')
    }

    resetForm()
    await loadGrants()
  } catch (requestError) {
    const detail = requestError?.response?.data?.detail
    error.value =
      typeof detail === 'string' ? detail : 'Unable to save the government grant. Please try again.'
  } finally {
    saving.value = false
  }
}

async function deleteGrant(grant) {
  if (!grant) return
  if (!window.confirm(`Delete government grant "${grant.title}"? This cannot be undone.`)) {
    return
  }

  error.value = ''
  success.value = ''
  deletingId.value = grant.id

  try {
    await api.delete(`/grants/${grant.id}`)
    if (editingId.value === grant.id) resetForm()
    await loadGrants()
    setFlash('Government grant deleted successfully.')
  } catch (requestError) {
    const detail = requestError?.response?.data?.detail
    error.value = typeof detail === 'string' ? detail : 'Unable to delete the government grant.'
  } finally {
    deletingId.value = null
  }
}

onMounted(async () => {
  await Promise.all([loadGrants(), loadDisbursements()])
})
</script>

<template>
  <div class="grants-page">
    <div class="module-head">
      <div class="mh-icon">
        <HandHeart :size="24" :stroke-width="2" aria-hidden="true" />
      </div>
      <div>
        <h2>Grants</h2>
        <p>
          {{
            isAdmin
              ? 'Manage government grants and review member grant disbursements.'
              : 'View government grant programs and your grant disbursements.'
          }}
        </p>
      </div>
    </div>

    <div class="stat-grid">
      <article class="mini-stat">
        <span>Government Grants</span>
        <b>{{ grants.length }}</b>
      </article>
      <article class="mini-stat">
        <span>Total Grant Amount</span>
        <b>{{ fmt(totalAmount) }}</b>
      </article>
      <article class="mini-stat">
        <span>Active / Ongoing</span>
        <b>{{ activeCount }}</b>
      </article>
      <article class="mini-stat">
        <span>{{ isAdmin ? 'Social Funds Balance' : 'Your Social Funds Balance' }}</span>
        <b>{{ fmt(disbursementTotal) }}</b>
      </article>
    </div>

    <div v-if="error" class="alert alert-error page-alert" role="alert">
      <CircleAlert :size="15" aria-hidden="true" />
      {{ error }}
    </div>
    <div v-if="success" class="alert alert-success page-alert" role="status">
      <CircleCheck :size="15" aria-hidden="true" />
      {{ success }}
    </div>

    <div class="grants-layout" :class="{ 'member-view': !isAdmin }">
      <div v-if="isAdmin" class="panel form-panel">
        <div class="panel-head">
          <div class="ph-title">
            <span class="p-ic">
              <Plus v-if="!editingId" :size="17" aria-hidden="true" />
              <Pencil v-else :size="16" aria-hidden="true" />
            </span>
            <div>
              <h3>{{ editingId ? 'Edit Government Grant' : 'Add Government Grant' }}</h3>
              <p>Record a grant program from a government agency.</p>
            </div>
          </div>
        </div>

        <form class="grant-form" @submit.prevent="submitGrant">
          <div class="field">
            <label for="grant-title">Grant Title / Program Name</label>
            <input
              id="grant-title"
              v-model="form.title"
              type="text"
              maxlength="200"
              placeholder="e.g. Fisherfolk Livelihood Assistance"
              required
            />
          </div>

          <div class="field">
            <label for="grant-agency">Government Agency / Source</label>
            <input
              id="grant-agency"
              v-model="form.agency"
              type="text"
              maxlength="200"
              placeholder="e.g. BFAR"
              required
            />
          </div>

          <div class="field">
            <label for="grant-description">Grant Description</label>
            <textarea
              id="grant-description"
              v-model="form.description"
              rows="3"
              maxlength="5000"
              placeholder="Describe the grant program and its purpose"
              required
            ></textarea>
          </div>

          <div class="field-row">
            <div class="field">
              <label for="grant-amount">Grant Amount (₱)</label>
              <input
                id="grant-amount"
                v-model.number="form.amount"
                type="number"
                min="0.01"
                max="100000000"
                step="0.01"
                required
              />
            </div>

            <div class="field">
              <label for="grant-date">Date Received / Announced</label>
              <input id="grant-date" v-model="form.date" type="date" required />
            </div>
          </div>

          <div class="field">
            <label for="grant-status">Grant Status</label>
            <select id="grant-status" v-model="form.status">
              <option v-for="status in STATUSES" :key="status" :value="status">
                {{ status }}
              </option>
            </select>
          </div>

          <div class="field">
            <label for="grant-remarks">Additional Remarks (optional)</label>
            <textarea
              id="grant-remarks"
              v-model="form.remarks"
              rows="2"
              maxlength="5000"
              placeholder="Notes, requirements, or other details"
            ></textarea>
          </div>

          <div class="form-actions">
            <button v-if="editingId" type="button" class="btn btn-outline" @click="resetForm">
              <X :size="15" aria-hidden="true" />
              Cancel
            </button>
            <button type="submit" class="btn btn-primary" :disabled="saving">
              <LoaderCircle v-if="saving" :size="15" class="spin" aria-hidden="true" />
              <Save v-else :size="15" aria-hidden="true" />
              {{ saving ? 'Saving…' : editingId ? 'Update Grant' : 'Add Grant' }}
            </button>
          </div>
        </form>
      </div>

      <div class="grant-list">
        <div class="panel">
          <div class="panel-head">
            <div class="ph-title">
              <span class="p-ic"><Landmark :size="17" aria-hidden="true" /></span>
              <div>
                <h3>Government Grant Programs</h3>
                <p>Read-only information shown to all registered members.</p>
              </div>
            </div>
          </div>

          <div v-if="loading" class="loading-row">
            <LoaderCircle :size="18" class="spin" aria-hidden="true" />
            Loading grants…
          </div>

          <div v-else-if="grants.length" class="grant-cards">
            <article v-for="grant in grants" :key="grant.id" class="grant-card">
              <div class="grant-top">
                <div class="grant-title-wrap">
                  <span class="grant-ic"><Building2 :size="17" aria-hidden="true" /></span>
                  <div>
                    <h4>{{ grant.title }}</h4>
                    <span class="agency">{{ grant.agency }}</span>
                  </div>
                </div>
                <span class="status-badge" :class="`status-${grant.status.toLowerCase()}`">
                  {{ grant.status }}
                </span>
              </div>

              <p class="grant-desc">{{ grant.description }}</p>

              <div class="grant-meta">
                <span class="amount">{{ fmt(grant.amount) }}</span>
                <span class="date">
                  <CalendarDays :size="13" aria-hidden="true" />
                  {{ formatDate(grant.date) }}
                </span>
              </div>

              <p v-if="grant.remarks" class="grant-remarks">
                <Info :size="12" aria-hidden="true" />
                {{ grant.remarks }}
              </p>

              <div v-if="isAdmin" class="grant-actions">
                <button type="button" class="edit-btn" @click="editGrant(grant)">
                  <Pencil :size="13" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  class="delete-btn"
                  :disabled="deletingId === grant.id"
                  @click="deleteGrant(grant)"
                >
                  <LoaderCircle
                    v-if="deletingId === grant.id"
                    :size="13"
                    class="spin"
                    aria-hidden="true"
                  />
                  <Trash2 v-else :size="13" aria-hidden="true" />
                  Delete
                </button>
              </div>
            </article>
          </div>

          <div v-else class="empty-state">
            <HandHeart :size="34" :stroke-width="1.6" aria-hidden="true" />
            <p>No government grants recorded yet.</p>
            <span v-if="isAdmin">Add the first grant using the form.</span>
            <span v-else>Grant programs will appear here once posted by an administrator.</span>
          </div>
        </div>

        <div class="panel disbursement-panel">
          <div class="panel-head">
            <div class="ph-title">
              <span class="p-ic"><ReceiptText :size="17" aria-hidden="true" /></span>
              <div>
                <h3>{{ isAdmin ? 'Social Fund Activity' : 'Your Social Fund Activity' }}</h3>
                <p>Deposits and withdrawals recorded through the Financial module.</p>
              </div>
            </div>
          </div>

          <div v-if="disbursements.length" class="table-wrap">
            <table class="tbl">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th v-if="isAdmin" scope="col">Member</th>
                  <th scope="col">Type</th>
                  <th scope="col">Purpose</th>
                  <th scope="col" class="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in disbursements" :key="index">
                  <td>{{ formatDate(item.date) }}</td>
                  <td v-if="isAdmin">{{ item.member }}</td>
                  <td>{{ item.type }}</td>
                  <td>{{ item.purpose }}</td>
                  <td class="num">{{ fmt(item.amount) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-else class="empty-mini">
            No grant disbursements recorded{{ isAdmin ? '' : ' for your account' }} yet.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.grants-page {
  min-width: 0;
  animation: fadeIn 0.25s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

.module-head {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 24px;
}

.module-head h2 {
  color: var(--color-primary-900);
  font-size: clamp(21px, 2.4vw, 25px);
  letter-spacing: -0.025em;
}

.module-head p {
  margin-top: 4px;
  color: var(--color-text-muted);
  font-size: 14px;
}

.mh-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 50px;
  height: 50px;
  background: var(--color-accent-100);
  border-radius: var(--radius-md);
  color: var(--color-accent-700);
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}

.mini-stat {
  padding: 15px 18px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
}

.mini-stat span {
  display: block;
  color: var(--color-text-muted);
  font-size: 11.5px;
  font-weight: 600;
}

.mini-stat b {
  color: var(--color-primary-950);
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.page-alert {
  margin-bottom: 16px;
}

.grants-layout {
  display: grid;
  grid-template-columns: minmax(0, 340px) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.grants-layout.member-view {
  grid-template-columns: 1fr;
}

.panel {
  padding: 20px;
  margin-bottom: 18px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
}

.form-panel {
  position: sticky;
  top: 82px;
  margin-bottom: 0;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.ph-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ph-title h3 {
  color: var(--color-primary-900);
  font-size: 15px;
}

.ph-title p {
  margin-top: 2px;
  color: var(--color-text-muted);
  font-size: 12px;
}

.p-ic {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  background: var(--color-primary-50);
  border-radius: var(--radius-sm);
  color: var(--color-primary-700);
}

.grant-form {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 11px;
}

.field label {
  color: var(--color-text-muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.field input,
.field select,
.field textarea {
  width: 100%;
  padding: 10px 12px;
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  outline: none;
  font-size: 13px;
  font-family: inherit;
  resize: vertical;
}

.field input:focus,
.field select:focus,
.field textarea:focus {
  background: var(--color-surface);
  border-color: var(--color-primary-600);
  box-shadow: var(--focus-ring);
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}

.form-actions .btn {
  flex: 1;
  min-height: 42px;
  padding: 9px 14px;
}

.loading-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 34px 10px;
  color: var(--color-text-muted);
  font-size: 13px;
}

.grant-cards {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.grant-card {
  padding: 16px;
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.grant-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.grant-title-wrap {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
}

.grant-ic {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  background: var(--color-primary-100);
  border-radius: var(--radius-sm);
  color: var(--color-primary-700);
}

.grant-title-wrap h4 {
  color: var(--color-primary-950);
  font-size: 14px;
  line-height: 1.35;
}

.agency {
  display: block;
  margin-top: 1px;
  color: var(--color-text-muted);
  font-size: 12px;
}

.status-badge {
  flex-shrink: 0;
  padding: 3px 9px;
  border-radius: var(--radius-full);
  font-size: 10.5px;
  font-weight: 800;
}

.status-announced {
  background: var(--color-info-bg);
  color: var(--color-info-700);
}

.status-ongoing {
  background: var(--color-success-bg);
  color: var(--color-success-700);
}

.status-completed {
  background: var(--color-primary-100);
  color: var(--color-primary-800);
}

.status-cancelled {
  background: var(--color-danger-bg);
  color: var(--color-danger-700);
}

.grant-desc {
  margin-top: 10px;
  color: var(--color-text-muted);
  font-size: 13px;
  line-height: 1.55;
}

.grant-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 11px;
  padding-top: 11px;
  border-top: 1px solid var(--color-border);
}

.grant-meta .amount {
  color: var(--color-primary-800);
  font-size: 16px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.grant-meta .date {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--color-text-subtle);
  font-size: 11.5px;
  font-weight: 600;
}

.grant-remarks {
  display: flex;
  align-items: flex-start;
  gap: 5px;
  margin-top: 9px;
  padding: 7px 9px;
  background: var(--color-accent-100);
  border-radius: 6px;
  color: var(--color-accent-700);
  font-size: 11.5px;
  line-height: 1.45;
}

.grant-remarks svg {
  flex-shrink: 0;
  margin-top: 1px;
}

.grant-actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.edit-btn,
.delete-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  font-size: 11.5px;
  font-weight: 700;
}

.edit-btn {
  background: var(--color-primary-50);
  color: var(--color-primary-800);
}

.edit-btn:hover {
  background: var(--color-primary-100);
}

.delete-btn {
  background: var(--color-danger-bg);
  color: var(--color-danger-700);
}

.delete-btn:hover:not(:disabled) {
  background: #f9d3d1;
}

.delete-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.disbursement-panel {
  margin-bottom: 0;
}

.tbl {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.tbl thead th {
  padding: 9px 10px;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-subtle);
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-align: left;
  text-transform: uppercase;
  white-space: nowrap;
}

.tbl tbody td {
  padding: 10px;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text);
}

.tbl tbody tr:last-child td {
  border-bottom: none;
}

.tbl .num {
  text-align: right;
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  color: var(--color-primary-800);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 40px 18px;
  color: var(--color-text-subtle);
  text-align: center;
}

.empty-state p {
  color: var(--color-text-muted);
  font-size: 13.5px;
  font-weight: 700;
}

.empty-state span {
  font-size: 12.5px;
}

.empty-mini {
  padding: 22px 0;
  color: var(--color-text-muted);
  font-size: 13px;
  text-align: center;
}

@media (max-width: 1000px) {
  .grants-layout {
    grid-template-columns: 1fr;
  }

  .form-panel {
    position: static;
  }
}

@media (max-width: 640px) {
  .field-row {
    grid-template-columns: 1fr;
  }
}
</style>
