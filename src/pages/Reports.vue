<script setup>
import { computed, onMounted, ref } from 'vue'
import {
  ChartNoAxesCombined,
  RefreshCw,
  LoaderCircle,
  CircleAlert,
  UserRound,
  PiggyBank,
  Landmark,
  ReceiptText,
  TriangleAlert,
  ChevronDown,
  FileDown,
} from 'lucide-vue-next'
import api from '../services/api'
import { loadSession } from '../services/session'
import TransactionChart from '../components/TransactionChart.vue'
import NotificationPopup from '../components/NotificationPopup.vue'

const session = loadSession() || {}
const isAdmin = session.role === 'admin'
const ownMemberId = session.memberId || ''

const members = ref([])
const selectedId = ref(isAdmin ? '' : ownMemberId)
const profile = ref(null)
const loadingMembers = ref(false)
const loadingProfile = ref(false)
const error = ref('')
const downloading = ref('')
const notify = ref({ open: false, tone: 'info', title: '', message: '' })

const selectedMember = computed(() => {
  if (!isAdmin) {
    return { id: profile.value?.id || ownMemberId, name: profile.value?.name || session.name || '' }
  }
  const match = members.value.find((member) => member.id === selectedId.value)
  if (match) return match
  if (profile.value) return { id: profile.value.id, name: profile.value.name }
  return null
})

const savingsRecords = computed(() =>
  Array.isArray(profile.value?.savingsRecords) ? profile.value.savingsRecords : [],
)
const loanRecords = computed(() =>
  Array.isArray(profile.value?.loanRecords) ? profile.value.loanRecords : [],
)
const totalTransactions = computed(
  () => savingsRecords.value.length + loanRecords.value.length,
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

async function loadMembers() {
  if (!isAdmin) return
  loadingMembers.value = true
  try {
    const response = await api.get('/member/')
    const rows = Array.isArray(response.data) ? response.data : []
    members.value = rows.map((row) => ({
      id: String(row.MemberID || ''),
      name: String(row.fullname || ''),
    }))

    if (!selectedId.value && members.value.length) {
      selectedId.value = members.value[0].id
    }
    if (selectedId.value) await loadProfile()
  } catch {
    error.value = 'Unable to load the member list. Please try again.'
  } finally {
    loadingMembers.value = false
  }
}

async function loadProfile() {
  if (!selectedId.value) {
    profile.value = null
    return
  }

  loadingProfile.value = true
  error.value = ''

  try {
    const response = await api.get(`/finance/${encodeURIComponent(selectedId.value)}`)
    profile.value = response.data || null
  } catch (requestError) {
    profile.value = null
    if (requestError?.response?.status === 403) {
      error.value = 'You can only view your own financial records.'
    } else if (requestError?.response?.status === 404) {
      error.value = 'This member is not available in active reports.'
    } else {
      error.value = 'Unable to load transaction records. Please try again.'
    }
  } finally {
    loadingProfile.value = false
  }
}

function onMemberChange() {
  profile.value = null
  error.value = ''
  loadProfile()
}

function showNotification(tone, title, message) {
  notify.value = { open: true, tone, title, message }
}

function closeNotification() {
  notify.value.open = false
}

function fallbackFilename(kind) {
  const stamp = new Date().toISOString().slice(0, 10)
  if (kind === 'admin') {
    return `SJBFWA_All_Financial_Transactions_${stamp}.docx`
  }
  const safeId = (ownMemberId || 'Member').replace(/[^A-Za-z0-9_-]+/g, '_')
  return `SJBFWA_Financial_Transactions_${safeId}_${stamp}.docx`
}

function filenameFromDisposition(header, fallback) {
  if (!header) return fallback
  const utf8Match = header.match(/filename\*=UTF-8''([^;]+)/i)
  if (utf8Match) {
    try {
      return decodeURIComponent(utf8Match[1].trim().replace(/^"|"$/g, ''))
    } catch {
      return fallback
    }
  }
  const plainMatch = header.match(/filename="?([^";]+)"?/i)
  return plainMatch ? plainMatch[1].trim() : fallback
}

async function extractErrorDetail(requestError, fallback) {
  const data = requestError?.response?.data
  if (data instanceof Blob) {
    try {
      const parsed = JSON.parse(await data.text())
      if (typeof parsed?.detail === 'string' && parsed.detail.trim()) {
        return parsed.detail
      }
    } catch {
      return fallback
    }
    return fallback
  }
  if (typeof data?.detail === 'string' && data.detail.trim()) {
    return data.detail
  }
  return fallback
}

async function downloadReport(kind) {
  if (downloading.value) return

  if (kind === 'member' && !ownMemberId) {
    showNotification(
      'error',
      'Download Failed',
      'Unable to find the Member ID for this session. Please sign in again.',
    )
    return
  }

  const endpoint =
    kind === 'admin'
      ? '/reports/admin/financial-transactions/download'
      : '/reports/member/financial-transactions/download'

  downloading.value = kind
  try {
    const response = await api.get(endpoint, { responseType: 'blob' })
    const blob =
      response.data instanceof Blob
        ? response.data
        : new Blob([response.data], {
            type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          })
    const dispositionHeader =
      response.headers?.['content-disposition'] ||
      (typeof response.headers?.get === 'function'
        ? response.headers.get('content-disposition')
        : '')
    const filename = filenameFromDisposition(
      dispositionHeader,
      fallbackFilename(kind),
    )

    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.setTimeout(() => window.URL.revokeObjectURL(url), 1000)

    showNotification(
      'success',
      'Download Complete',
      kind === 'admin'
        ? 'All financial reports have been downloaded successfully.'
        : 'Your personal financial report has been downloaded successfully.',
    )
  } catch (requestError) {
    if (requestError?.response?.status === 401) return

    const status = requestError?.response?.status
    let message =
      kind === 'admin'
        ? 'Unable to generate the financial reports. Please try again.'
        : 'Unable to generate your financial report. Please try again.'

    if (status === 403) {
      message =
        kind === 'admin'
          ? 'Administrator access is required to download all financial reports.'
          : 'You are only allowed to download your own financial report.'
    } else {
      message = await extractErrorDetail(requestError, message)
    }

    showNotification('error', 'Download Failed', message)
  } finally {
    downloading.value = ''
  }
}

onMounted(async () => {
  if (isAdmin) {
    await loadMembers()
  } else if (!ownMemberId) {
    error.value = 'Unable to find the Member ID for this session. Please sign in again.'
  } else {
    await loadProfile()
  }
})
</script>

<template>
  <div class="reports-page">
    <div class="module-head">
      <div class="mh-icon">
        <ChartNoAxesCombined :size="24" :stroke-width="2" aria-hidden="true" />
      </div>
      <div>
        <h2>Reports</h2>
        <p>Individual member savings and loan transaction charts.</p>
      </div>
    </div>

    <div v-if="isAdmin" class="filter-panel">
      <div class="filter-field">
        <label for="report-member">Select Member</label>
        <div class="select-wrap">
          <select id="report-member" v-model="selectedId" @change="onMemberChange">
            <option v-if="!members.length" value="" disabled>No active members</option>
            <option v-for="member in members" :key="member.id" :value="member.id">
              {{ member.name }} — {{ member.id }}
            </option>
          </select>
          <ChevronDown :size="16" class="select-ic" aria-hidden="true" />
        </div>
      </div>

      <button
        type="button"
        class="refresh-btn"
        :disabled="loadingProfile || !selectedId"
        @click="loadProfile"
      >
        <LoaderCircle v-if="loadingProfile" :size="15" class="spin" aria-hidden="true" />
        <RefreshCw v-else :size="15" aria-hidden="true" />
        Refresh
      </button>

      <button
        type="button"
        class="refresh-btn download-btn"
        :disabled="Boolean(downloading)"
        @click="downloadReport('admin')"
      >
        <LoaderCircle
          v-if="downloading === 'admin'"
          :size="15"
          class="spin"
          aria-hidden="true"
        />
        <FileDown v-else :size="15" aria-hidden="true" />
        {{ downloading === 'admin' ? 'Generating Report…' : 'Download All Financial Reports' }}
      </button>

      <div v-if="loadingMembers" class="filter-note">
        <LoaderCircle :size="14" class="spin" aria-hidden="true" />
        Loading members…
      </div>
    </div>

    <div v-if="selectedMember" class="member-banner">
      <div class="m-avatar">{{ (selectedMember.name || '?').slice(0, 1).toUpperCase() }}</div>
      <div class="m-info">
        <b>{{ selectedMember.name || 'Member' }}</b>
        <span>Member ID: {{ selectedMember.id }}</span>
      </div>
      <div v-if="!isAdmin" class="banner-actions">
        <button
          type="button"
          class="refresh-btn download-btn"
          :disabled="Boolean(downloading)"
          @click="downloadReport('member')"
        >
          <LoaderCircle
            v-if="downloading === 'member'"
            :size="15"
            class="spin"
            aria-hidden="true"
          />
          <FileDown v-else :size="15" aria-hidden="true" />
          {{ downloading === 'member' ? 'Generating Report…' : 'Download My Financial Report' }}
        </button>
        <button
          type="button"
          class="refresh-btn"
          :disabled="loadingProfile"
          @click="loadProfile"
        >
          <LoaderCircle v-if="loadingProfile" :size="15" class="spin" aria-hidden="true" />
          <RefreshCw v-else :size="15" aria-hidden="true" />
          Refresh
        </button>
      </div>
    </div>

    <div v-if="error" class="alert alert-error data-alert" role="alert">
      <CircleAlert :size="15" aria-hidden="true" />
      {{ error }}
    </div>

    <div v-if="loadingProfile" class="loading-state">
      <LoaderCircle :size="22" class="spin" aria-hidden="true" />
      Loading transaction records…
    </div>

    <template v-else-if="profile">
      <div class="stat-grid">
        <article class="stat-card tone-green">
          <div class="stat-ic"><PiggyBank :size="21" aria-hidden="true" /></div>
          <div class="stat-info">
            <span>Savings Balance</span>
            <b>{{ fmt(profile.savings) }}</b>
          </div>
        </article>

        <article class="stat-card tone-soft">
          <div class="stat-ic"><Landmark :size="21" aria-hidden="true" /></div>
          <div class="stat-info">
            <span>Loan Balance</span>
            <b>{{ fmt(profile.loanBalance) }}</b>
          </div>
        </article>

        <article class="stat-card tone-mint">
          <div class="stat-ic"><ReceiptText :size="21" aria-hidden="true" /></div>
          <div class="stat-info">
            <span>Total Transactions</span>
            <b>{{ totalTransactions }}</b>
          </div>
        </article>

        <article class="stat-card tone-gold">
          <div class="stat-ic"><TriangleAlert :size="21" aria-hidden="true" /></div>
          <div class="stat-info">
            <span>Loan Penalties</span>
            <b>{{ fmt(profile.loanPenaltyTotal) }}</b>
          </div>
        </article>
      </div>

      <div class="charts-grid">
        <TransactionChart title="Savings Transactions" kind="savings" :records="savingsRecords" />
        <TransactionChart title="Loan Transactions" kind="loan" :records="loanRecords" />
      </div>

      <p class="report-foot">
        <UserRound :size="13" aria-hidden="true" />
        Charts use actual savings and loan records. Archived members are excluded from active
        reports.
      </p>
    </template>

    <div v-else-if="!loadingProfile && !error" class="empty-state">
      <UserRound :size="36" :stroke-width="1.6" aria-hidden="true" />
      <p>No member selected</p>
      <span>Choose a member to view their savings and loan transaction charts.</span>
    </div>

    <NotificationPopup
      :open="notify.open"
      :tone="notify.tone"
      :title="notify.title"
      :message="notify.message"
      @close="closeNotification"
    />
  </div>
</template>

<style scoped>
.reports-page {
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
  background: var(--color-primary-100);
  border-radius: var(--radius-md);
  color: var(--color-primary-700);
}

.filter-panel {
  display: flex;
  align-items: flex-end;
  gap: 14px;
  flex-wrap: wrap;
  padding: 18px 20px;
  margin-bottom: 18px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
}

.filter-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 280px;
  max-width: 100%;
}

.filter-field label {
  color: var(--color-text-muted);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.select-wrap {
  position: relative;
}

.select-wrap select {
  width: 100%;
  height: 42px;
  padding: 0 38px 0 13px;
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  outline: none;
  appearance: none;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--color-text);
}

.select-wrap select:focus {
  background: var(--color-surface);
  border-color: var(--color-primary-600);
  box-shadow: var(--focus-ring);
}

.select-ic {
  position: absolute;
  top: 50%;
  right: 12px;
  color: var(--color-text-subtle);
  pointer-events: none;
  transform: translateY(-50%);
}

.refresh-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 42px;
  padding: 9px 16px;
  background: var(--color-primary-800);
  border: 1px solid var(--color-primary-800);
  border-radius: var(--radius-sm);
  color: #fff;
  font-size: 12.5px;
  font-weight: 700;
}

.refresh-btn:hover:not(:disabled) {
  background: var(--color-primary-700);
  border-color: var(--color-primary-700);
}

.refresh-btn:disabled {
  opacity: 0.62;
  cursor: not-allowed;
}

.download-btn {
  background: var(--color-surface);
  border-color: var(--color-primary-700);
  color: var(--color-primary-800);
}

.download-btn:hover:not(:disabled) {
  background: var(--color-primary-50);
  border-color: var(--color-primary-700);
}

.filter-note {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--color-text-muted);
  font-size: 12.5px;
}

.member-banner {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 15px 18px;
  margin-bottom: 18px;
  background: linear-gradient(120deg, var(--color-primary-900), var(--color-primary-800));
  border-radius: var(--radius-md);
  color: #fff;
  box-shadow: var(--shadow-sm);
}

.m-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 50%;
  color: #fff;
  font-size: 15px;
  font-weight: 800;
}

.m-info {
  min-width: 0;
}

.m-info b {
  display: block;
  font-size: 14.5px;
}

.m-info span {
  display: block;
  color: #c7e3d2;
  font-size: 12px;
}

.banner-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-left: auto;
}

.member-banner .refresh-btn {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.16);
}

.member-banner .refresh-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.2);
}

.member-banner .download-btn {
  background: #fff;
  border-color: #fff;
  color: var(--color-primary-800);
}

.member-banner .download-btn:hover:not(:disabled) {
  background: var(--color-primary-50);
  border-color: var(--color-primary-50);
  color: var(--color-primary-900);
}

.data-alert {
  margin-bottom: 16px;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 60px 20px;
  color: var(--color-text-muted);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 13.5px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 16px 18px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
}

.stat-ic {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  border-radius: var(--radius-sm);
}

.tone-green .stat-ic {
  background: var(--color-success-bg);
  color: var(--color-success-700);
}

.tone-soft .stat-ic {
  background: var(--color-primary-50);
  color: var(--color-primary-700);
}

.tone-mint .stat-ic {
  background: #e4f6f4;
  color: #0f766e;
}

.tone-gold .stat-ic {
  background: var(--color-accent-100);
  color: var(--color-accent-700);
}

.stat-info span {
  display: block;
  color: var(--color-text-muted);
  font-size: 11.5px;
  font-weight: 600;
}

.stat-info b {
  display: block;
  overflow: hidden;
  color: var(--color-primary-950);
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.report-foot {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 16px;
  color: var(--color-text-subtle);
  font-size: 12px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 60px 20px;
  color: var(--color-text-subtle);
  background: var(--color-surface);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-md);
  text-align: center;
}

.empty-state p {
  color: var(--color-primary-900);
  font-size: 14px;
  font-weight: 700;
}

.empty-state span {
  max-width: 340px;
  font-size: 13px;
}

@media (max-width: 1180px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .filter-field {
    min-width: 100%;
  }

  .filter-panel .refresh-btn {
    width: 100%;
  }

  .member-banner {
    flex-wrap: wrap;
  }

  .member-banner .banner-actions {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
    margin-left: 0;
  }

  .member-banner .refresh-btn {
    width: 100%;
    margin-left: 0;
  }
}
</style>
