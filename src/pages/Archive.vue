<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  Archive,
  RotateCcw,
  LoaderCircle,
  CircleAlert,
  CircleCheck,
  SearchX,
  Clock3,
  IdCard,
  CalendarDays,
  PiggyBank,
  Landmark,
  HandHeart,
  TriangleAlert,
  ReceiptText,
  ChevronDown,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-vue-next'
import api from '../services/api'
import { loadSession } from '../services/session'

const session = loadSession() || {}
const isAdmin = session.role === 'admin'

const archived = ref([])
const loading = ref(false)
const error = ref('')
const success = ref('')
const restoringId = ref('')
const deletingId = ref('')
const deleteTarget = ref(null)
const selectedId = ref('')
const detail = ref(null)
const loadingDetail = ref(false)
const nowTick = ref(Date.now())

let tickTimer = null

const selected = computed(() =>
  archived.value.find((member) => member.MemberID === selectedId.value),
)

const nextDeletion = computed(() => {
  if (!archived.value.length) return null
  return [...archived.value].sort(
    (a, b) => new Date(a.permanent_delete_at) - new Date(b.permanent_delete_at),
  )[0]
})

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
  return new Date(value).toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function daysRemaining(member) {
  if (!member?.permanent_delete_at) return 0
  const deadline = new Date(member.permanent_delete_at).getTime()
  if (Number.isNaN(deadline)) return member.remaining_days || 0
  return Math.max(0, Math.ceil((deadline - nowTick.value) / 86400000))
}

function setFlash(message) {
  success.value = message
  setTimeout(() => {
    success.value = ''
  }, 4000)
}

function clearMessages() {
  error.value = ''
  success.value = ''
}

async function loadArchived() {
  loading.value = true
  try {
    const response = await api.get('/member/archived')
    archived.value = Array.isArray(response.data) ? response.data : []

    if (selectedId.value && !selected.value) {
      selectedId.value = ''
      detail.value = null
    }
  } catch {
    error.value = 'Unable to load archived members. Please try again.'
    archived.value = []
  } finally {
    loading.value = false
  }
}

async function viewDetail(member) {
  if (!member) return

  if (selectedId.value === member.MemberID) {
    selectedId.value = ''
    detail.value = null
    return
  }

  clearMessages()
  selectedId.value = member.MemberID
  detail.value = null
  loadingDetail.value = true

  try {
    const response = await api.get(`/finance/archive/${encodeURIComponent(member.MemberID)}`)
    detail.value = response.data || null
  } catch {
    error.value = 'Unable to load this archived member’s financial history.'
    selectedId.value = ''
  } finally {
    loadingDetail.value = false
  }
}

async function restoreMember(member) {
  if (!member || deletingId.value) return

  const confirmed = window.confirm(
    `Restore ${member.fullname} (${member.MemberID})? Their account and complete financial history will return to the active system.`,
  )
  if (!confirmed) return

  clearMessages()
  restoringId.value = member.MemberID

  try {
    await api.post(`/member/archived/${encodeURIComponent(member.MemberID)}/restore`)
    if (selectedId.value === member.MemberID) {
      selectedId.value = ''
      detail.value = null
    }
    await loadArchived()
    setFlash(`${member.fullname} was restored successfully.`)
  } catch (requestError) {
    const detailMessage = requestError?.response?.data?.detail
    error.value =
      typeof detailMessage === 'string'
        ? detailMessage
        : 'Unable to restore the member. Please try again.'
  } finally {
    restoringId.value = ''
  }
}

function requestPermanentDelete(member) {
  if (!member || deletingId.value || restoringId.value) return
  deleteTarget.value = member
}

function cancelPermanentDelete() {
  if (deletingId.value) return
  deleteTarget.value = null
}

async function confirmPermanentDelete() {
  const member = deleteTarget.value
  if (!member || deletingId.value) return

  clearMessages()
  deletingId.value = member.MemberID

  try {
    const response = await api.delete(
      `/admin/archive/${encodeURIComponent(member.MemberID)}/permanent`,
    )
    if (selectedId.value === member.MemberID) {
      selectedId.value = ''
      detail.value = null
    }
    deleteTarget.value = null
    await loadArchived()
    setFlash(
      response?.data?.message ||
        'Member and all associated records have been permanently deleted.',
    )
  } catch (requestError) {
    deleteTarget.value = null
    if (requestError?.response?.status === 401) return
    const detailMessage = requestError?.response?.data?.detail
    error.value =
      typeof detailMessage === 'string'
        ? detailMessage
        : 'Unable to permanently delete the member. Please try again.'
  } finally {
    deletingId.value = ''
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape' && deleteTarget.value) {
    cancelPermanentDelete()
  }
}

function totalRecords(profile) {
  if (!profile) return 0
  return (
    (profile.savingsRecords?.length || 0) +
    (profile.loanRecords?.length || 0) +
    (profile.duesRecords?.length || 0) +
    (profile.grantRecords?.length || 0) +
    (profile.penaltyRecords?.length || 0)
  )
}

onMounted(async () => {
  if (!isAdmin) return
  await loadArchived()
  window.addEventListener('keydown', handleKeydown)
  tickTimer = setInterval(() => {
    nowTick.value = Date.now()
  }, 60000)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  if (tickTimer) clearInterval(tickTimer)
})
</script>

<template>
  <div class="archive-page">
    <div class="module-head">
      <div class="mh-icon">
        <Archive :size="24" :stroke-width="2" aria-hidden="true" />
      </div>
      <div>
        <h2>Archive</h2>
        <p>
          Deleted members and their complete financial history are kept for 10 days before
          permanent deletion.
        </p>
      </div>

      <button
        type="button"
        class="refresh-btn"
        :disabled="loading"
        @click="loadArchived"
        aria-label="Refresh archive"
      >
        <LoaderCircle v-if="loading" :size="15" class="spin" aria-hidden="true" />
        <RefreshCw v-else :size="15" aria-hidden="true" />
        Refresh
      </button>
    </div>

    <div v-if="!isAdmin" class="alert alert-error" role="alert">
      <ShieldAlert :size="15" aria-hidden="true" />
      Administrator access is required to view the Archive.
    </div>

    <template v-else>
      <div class="stat-grid">
        <article class="mini-stat">
          <span>Archived Members</span>
          <b>{{ archived.length }}</b>
        </article>
        <article class="mini-stat">
          <span>Retention Period</span>
          <b>10 days</b>
        </article>
        <article class="mini-stat">
          <span>Next Permanent Deletion</span>
          <b>{{ nextDeletion ? formatDate(nextDeletion.permanent_delete_at) : '—' }}</b>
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

      <div class="panel">
        <div class="panel-head">
          <div class="ph-title">
            <span class="p-ic"><Clock3 :size="17" aria-hidden="true" /></span>
            <div>
              <h3>Archived Member Records</h3>
              <p>Restore a member before their retention period expires.</p>
            </div>
          </div>
        </div>

        <div v-if="loading && !archived.length" class="loading-row">
          <LoaderCircle :size="18" class="spin" aria-hidden="true" />
          Loading archive…
        </div>

        <div v-else-if="archived.length" class="table-wrap">
          <table class="tbl">
            <thead>
              <tr>
                <th scope="col">Member</th>
                <th scope="col">Member ID</th>
                <th scope="col">Date Archived</th>
                <th scope="col">Permanent Deletion</th>
                <th scope="col">Remaining</th>
                <th scope="col" class="num">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="member in archived" :key="member.MemberID">
                <td>
                  <div class="member-cell">
                    <span class="m-avatar">{{ (member.fullname || '?').slice(0, 1) }}</span>
                    <div>
                      <b>{{ member.fullname }}</b>
                      <small>Joined {{ formatDate(member.date_joined) }}</small>
                    </div>
                  </div>
                </td>
                <td class="mono">{{ member.MemberID }}</td>
                <td>{{ formatDate(member.archived_at) }}</td>
                <td>{{ formatDate(member.permanent_delete_at) }}</td>
                <td>
                  <span class="days-badge" :class="{ soon: daysRemaining(member) <= 2 }">
                    {{ daysRemaining(member) }}
                    {{ daysRemaining(member) === 1 ? 'day' : 'days' }}
                  </span>
                </td>
                <td class="num actions-cell">
                  <button type="button" class="view-btn" @click="viewDetail(member)">
                    {{ selectedId === member.MemberID ? 'Hide' : 'View' }}
                    <ChevronDown
                      :size="13"
                      :class="{ rotated: selectedId === member.MemberID }"
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    class="restore-btn"
                    :disabled="restoringId === member.MemberID || Boolean(deletingId)"
                    @click="restoreMember(member)"
                  >
                    <LoaderCircle
                      v-if="restoringId === member.MemberID"
                      :size="13"
                      class="spin"
                      aria-hidden="true"
                    />
                    <RotateCcw v-else :size="13" aria-hidden="true" />
                    Restore
                  </button>
                  <button
                    type="button"
                    class="delete-btn"
                    :disabled="Boolean(deletingId) || Boolean(restoringId)"
                    @click="requestPermanentDelete(member)"
                  >
                    <LoaderCircle
                      v-if="deletingId === member.MemberID"
                      :size="13"
                      class="spin"
                      aria-hidden="true"
                    />
                    <Trash2 v-else :size="13" aria-hidden="true" />
                    {{ deletingId === member.MemberID ? 'Deleting…' : 'Delete Permanently' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="empty-state">
          <SearchX :size="34" :stroke-width="1.6" aria-hidden="true" />
          <p>No archived members.</p>
          <span>Members deleted by an administrator will appear here for 10 days.</span>
        </div>
      </div>

      <div v-if="selectedId" class="detail-panel">
        <div class="panel">
          <div class="panel-head">
            <div class="ph-title">
              <span class="p-ic"><IdCard :size="17" aria-hidden="true" /></span>
              <div>
                <h3>{{ selected?.fullname }} — Financial History</h3>
                <p>
                  {{ selected?.MemberID }} · Archived {{ formatDate(selected?.archived_at) }} ·
                  Permanent deletion in {{ daysRemaining(selected) }} days
                </p>
              </div>
            </div>
          </div>

          <div v-if="loadingDetail" class="loading-row">
            <LoaderCircle :size="18" class="spin" aria-hidden="true" />
            Loading financial history…
          </div>

          <template v-else-if="detail">
            <div class="detail-stats">
              <div class="d-stat">
                <PiggyBank :size="16" aria-hidden="true" />
                <span>Savings</span>
                <b>{{ fmt(detail.savings) }}</b>
              </div>
              <div class="d-stat">
                <Landmark :size="16" aria-hidden="true" />
                <span>Loan Balance</span>
                <b>{{ fmt(detail.loanBalance) }}</b>
              </div>
              <div class="d-stat">
                <ReceiptText :size="16" aria-hidden="true" />
                <span>Dues Paid</span>
                <b>{{ detail.duesPaidCount }}</b>
              </div>
              <div class="d-stat">
                <HandHeart :size="16" aria-hidden="true" />
                <span>Grants</span>
                <b>{{ fmt(detail.grantsReceived) }}</b>
              </div>
              <div class="d-stat">
                <TriangleAlert :size="16" aria-hidden="true" />
                <span>Penalties</span>
                <b>{{ fmt(detail.penaltiesOwed) }}</b>
              </div>
              <div class="d-stat">
                <CalendarDays :size="16" aria-hidden="true" />
                <span>Records</span>
                <b>{{ totalRecords(detail) }}</b>
              </div>
            </div>

            <div class="history-grid">
              <section class="history-section">
                <h4>Savings &amp; Withdrawals</h4>
                <div v-if="detail.savingsRecords?.length" class="table-wrap">
                  <table class="mini-tbl">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Type</th>
                        <th class="num">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, index) in detail.savingsRecords" :key="'s-' + index">
                        <td>{{ formatDate(row.date) }}</td>
                        <td>{{ row.type }}</td>
                        <td class="num" :class="Number(row.amount) >= 0 ? 'pos' : 'neg'">
                          {{ fmt(row.amount) }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p v-else class="empty-mini">No savings records.</p>
              </section>

              <section class="history-section">
                <h4>Loans &amp; Payments</h4>
                <div v-if="detail.loanRecords?.length" class="table-wrap">
                  <table class="mini-tbl">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Type</th>
                        <th class="num">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, index) in detail.loanRecords" :key="'l-' + index">
                        <td>{{ formatDate(row.date) }}</td>
                        <td>{{ row.type }}</td>
                        <td class="num" :class="Number(row.amount) >= 0 ? 'pos' : 'neg'">
                          {{ fmt(row.amount) }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p v-else class="empty-mini">No loan records.</p>
              </section>

              <section class="history-section">
                <h4>Monthly Dues</h4>
                <div v-if="detail.duesRecords?.length" class="table-wrap">
                  <table class="mini-tbl">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Month</th>
                        <th class="num">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, index) in detail.duesRecords" :key="'d-' + index">
                        <td>{{ formatDate(row.date) }}</td>
                        <td>{{ row.month }}</td>
                        <td class="num pos">{{ fmt(row.amount) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p v-else class="empty-mini">No dues records.</p>
              </section>

              <section class="history-section">
                <h4>Social Grants</h4>
                <div v-if="detail.grantRecords?.length" class="table-wrap">
                  <table class="mini-tbl">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Purpose</th>
                        <th class="num">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, index) in detail.grantRecords" :key="'g-' + index">
                        <td>{{ formatDate(row.date) }}</td>
                        <td>{{ row.purpose }}</td>
                        <td class="num pos">{{ fmt(row.amount) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p v-else class="empty-mini">No grant records.</p>
              </section>

              <section class="history-section wide">
                <h4>Penalties</h4>
                <div v-if="detail.penaltyRecords?.length" class="table-wrap">
                  <table class="mini-tbl">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Reason</th>
                        <th class="num">Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, index) in detail.penaltyRecords" :key="'p-' + index">
                        <td>{{ formatDate(row.date) }}</td>
                        <td>{{ row.reason }}</td>
                        <td class="num neg">{{ fmt(row.amount) }}</td>
                        <td>
                          <span class="status-badge" :class="`status-${row.status.toLowerCase()}`">
                            {{ row.status }}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p v-else class="empty-mini">No penalty records.</p>
              </section>
            </div>
          </template>
        </div>
      </div>
    </template>

    <div
      v-if="deleteTarget"
      class="confirm-overlay"
      role="presentation"
      @click.self="cancelPermanentDelete"
    >
      <div
        class="confirm-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="permanent-delete-title"
      >
        <div class="confirm-ic" aria-hidden="true">
          <Trash2 :size="26" :stroke-width="1.9" />
        </div>

        <h3 id="permanent-delete-title">Delete Permanently</h3>
        <p class="confirm-question">
          Are you sure you want to permanently delete this member?
        </p>

        <div class="confirm-member">
          <b>{{ deleteTarget.fullname }}</b>
          <span>{{ deleteTarget.MemberID }}</span>
        </div>

        <div class="confirm-warning">
          <p>Important:</p>
          <ul>
            <li>The member's archived profile will be permanently deleted.</li>
            <li>All associated financial transaction records will be deleted.</li>
            <li>
              Savings, Loans, Monthly Dues, Social Funds, and Penalties records will be
              permanently removed.
            </li>
            <li>This action cannot be undone.</li>
            <li>The member will no longer be recoverable from the Archive Page.</li>
          </ul>
        </div>

        <div class="confirm-actions">
          <button
            type="button"
            class="cancel-btn"
            :disabled="Boolean(deletingId)"
            @click="cancelPermanentDelete"
          >
            Cancel
          </button>
          <button
            type="button"
            class="confirm-delete-btn"
            :disabled="Boolean(deletingId)"
            @click="confirmPermanentDelete"
          >
            <LoaderCircle
              v-if="deletingId"
              :size="14"
              class="spin"
              aria-hidden="true"
            />
            <Trash2 v-else :size="14" aria-hidden="true" />
            {{ deletingId ? 'Deleting…' : 'Delete Permanently' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.archive-page {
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

.refresh-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 38px;
  margin-left: auto;
  padding: 8px 14px;
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  color: var(--color-primary-800);
  font-size: 12.5px;
  font-weight: 700;
}

.refresh-btn:hover:not(:disabled) {
  background: var(--color-primary-50);
}

.refresh-btn:disabled {
  opacity: 0.62;
  cursor: not-allowed;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 14px;
  margin-bottom: 18px;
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
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.page-alert {
  margin-bottom: 16px;
}

.panel {
  padding: 20px;
  margin-bottom: 18px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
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

.loading-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 34px 10px;
  color: var(--color-text-muted);
  font-size: 13px;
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
  padding: 11px 10px;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text);
  vertical-align: middle;
}

.tbl tbody tr:last-child td {
  border-bottom: none;
}

.tbl .num {
  text-align: right;
}

.member-cell {
  display: flex;
  align-items: center;
  gap: 9px;
}

.m-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  background: var(--color-primary-100);
  border-radius: 50%;
  color: var(--color-primary-800);
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
}

.member-cell b {
  display: block;
  font-size: 13px;
}

.member-cell small {
  display: block;
  color: var(--color-text-subtle);
  font-size: 11px;
}

.mono {
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: 12px;
}

.days-badge {
  display: inline-block;
  padding: 3px 9px;
  background: var(--color-warning-bg);
  border-radius: var(--radius-full);
  color: var(--color-warning-700);
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
}

.days-badge.soon {
  background: var(--color-danger-bg);
  color: var(--color-danger-700);
}

.actions-cell {
  display: flex;
  justify-content: flex-end;
  gap: 7px;
  white-space: nowrap;
}

.view-btn,
.restore-btn,
.delete-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 700;
}

.view-btn {
  background: var(--color-primary-50);
  color: var(--color-primary-800);
}

.view-btn:hover {
  background: var(--color-primary-100);
}

.view-btn svg {
  transition: transform var(--transition-fast);
}

.view-btn svg.rotated {
  transform: rotate(180deg);
}

.restore-btn {
  background: var(--color-success-bg);
  color: var(--color-success-700);
}

.restore-btn:hover:not(:disabled) {
  background: #d7efdf;
}

.restore-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.delete-btn {
  background: var(--color-danger-bg);
  color: var(--color-danger-700);
}

.delete-btn:hover:not(:disabled) {
  background: #fbd9d5;
}

.delete-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.confirm-overlay {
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

.confirm-card {
  width: 100%;
  max-width: 480px;
  max-height: calc(100vh - 36px);
  overflow-y: auto;
  padding: 26px 24px 22px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  text-align: left;
}

.confirm-ic {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  margin-bottom: 14px;
  background: var(--color-danger-bg);
  border-radius: 50%;
  color: var(--color-danger-700);
}

.confirm-card h3 {
  color: var(--color-primary-900);
  font-size: 18px;
  letter-spacing: -0.01em;
}

.confirm-question {
  margin-top: 6px;
  color: var(--color-text);
  font-size: 13.5px;
  font-weight: 700;
  line-height: 1.5;
}

.confirm-member {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 12px;
  padding: 10px 12px;
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  font-size: 13px;
}

.confirm-member b {
  color: var(--color-primary-900);
}

.confirm-member span {
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: 12px;
}

.confirm-warning {
  margin-top: 14px;
  padding: 12px 14px;
  background: var(--color-danger-bg);
  border: 1px solid #f3c7c2;
  border-radius: var(--radius-sm);
}

.confirm-warning p {
  color: var(--color-danger-700);
  font-size: 12.5px;
  font-weight: 800;
}

.confirm-warning ul {
  margin: 7px 0 0 18px;
  padding: 0;
  color: #7a241c;
  font-size: 12.5px;
  line-height: 1.55;
}

.confirm-warning li + li {
  margin-top: 4px;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 20px;
}

.cancel-btn,
.confirm-delete-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 42px;
  padding: 10px 16px;
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-weight: 700;
}

.cancel-btn {
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  color: var(--color-text);
}

.cancel-btn:hover:not(:disabled) {
  background: var(--color-surface-subtle);
}

.confirm-delete-btn {
  background: var(--color-danger-700);
  border: 1px solid var(--color-danger-700);
  color: #fff;
}

.confirm-delete-btn:hover:not(:disabled) {
  background: #961d13;
  border-color: #961d13;
}

.cancel-btn:disabled,
.confirm-delete-btn:disabled {
  opacity: 0.62;
  cursor: not-allowed;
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

.detail-panel .panel {
  border-color: var(--color-primary-200);
  box-shadow: var(--shadow-sm);
}

.detail-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
  margin-bottom: 18px;
}

.d-stat {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px;
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-primary-700);
}

.d-stat span {
  color: var(--color-text-muted);
  font-size: 11px;
  font-weight: 600;
}

.d-stat b {
  color: var(--color-primary-950);
  font-size: 15px;
  font-variant-numeric: tabular-nums;
}

.history-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.history-section {
  min-width: 0;
  padding: 14px;
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.history-section.wide {
  grid-column: 1 / -1;
}

.history-section h4 {
  margin-bottom: 9px;
  color: var(--color-primary-900);
  font-size: 12.5px;
  letter-spacing: 0.01em;
}

.mini-tbl {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.mini-tbl thead th {
  padding: 6px 7px;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-subtle);
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-align: left;
  text-transform: uppercase;
}

.mini-tbl tbody td {
  padding: 7px;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text);
}

.mini-tbl tbody tr:last-child td {
  border-bottom: none;
}

.mini-tbl .num {
  text-align: right;
  font-variant-numeric: tabular-nums;
  font-weight: 700;
}

.mini-tbl .pos {
  color: var(--color-success-700);
}

.mini-tbl .neg {
  color: var(--color-danger-700);
}

.status-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  font-size: 10px;
  font-weight: 800;
}

.status-pending {
  background: var(--color-danger-bg);
  color: var(--color-danger-700);
}

.status-paid {
  background: var(--color-success-bg);
  color: var(--color-success-700);
}

.empty-mini {
  padding: 12px 0;
  color: var(--color-text-muted);
  font-size: 12px;
  text-align: center;
}

@media (max-width: 900px) {
  .history-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .module-head {
    flex-wrap: wrap;
    align-items: flex-start;
  }

  .refresh-btn {
    width: 100%;
    margin-left: 0;
    justify-content: center;
  }

  .actions-cell {
    flex-direction: column;
    align-items: flex-end;
  }
}
</style>
