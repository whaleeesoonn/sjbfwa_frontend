<template>
  <div class="finance">
    <NotificationPopup
      :open="notify.open"
      :tone="notify.tone"
      :title="notify.title"
      :message="notify.message"
      @close="notify.open = false"
    />

    <EditTransactionModal
      :open="editModal.open"
      :transaction="editModal.transaction"
      :members="memberDirectory"
      :months="months"
      :saving="editSaving"
      :error="editError"
      @close="closeEditModal"
      @save="saveEditedTransaction"
    />

    <!-- HEADER -->
    <ModuleHead
      :icon="icons.walletCards"
      title="Finance Entry"
      subtitle="Look up a member by name or ID to post savings, loans, dues, Social Funds and penalties"
    />

    <!-- MEMBER LOOKUP -->
    <div class="lookup-bar">
      <div class="lookup-field">
        <label for="member-lookup">Member Name or ID</label>

        <input
          id="member-lookup"
          v-model.trim="searchId"
          @keyup.enter="lookupMember"
          type="text"
          placeholder="Search by member name or Member ID..."
          class="lookup-input"
          maxlength="120"
          autocomplete="off"
          spellcheck="false"
        />
      </div>

      <button type="button" class="btn-primary" @click="lookupMember" :disabled="loadingMember">
        <LoaderCircle v-if="loadingMember" :size="15" class="spin" aria-hidden="true" />
        <Search v-else :size="15" aria-hidden="true" />

        {{ loadingMember ? 'Finding…' : 'Find Member' }}
      </button>

      <div class="lookup-hint" v-if="!activeMember">
        <Info :size="13" aria-hidden="true" />
        Search using the member's full name or Member ID.
      </div>

      <p class="lookup-error" v-if="lookupError" role="alert">
        <CircleAlert :size="14" aria-hidden="true" />
        {{ lookupError }}
      </p>
    </div>

    <!-- MEMBER NOT FOUND / EMPTY STATE -->
    <div class="empty-state" v-if="!activeMember && !loadingMember">
      <UserSearch :size="34" :stroke-width="1.6" aria-hidden="true" />

      <p>No member loaded yet</p>

      <span>
        Search by member name or Member ID above to pull up a profile and post a transaction.
      </span>
    </div>

    <!-- LOADING -->
    <div class="empty-state" v-if="loadingMember">
      <LoaderCircle :size="30" class="spin" aria-hidden="true" />

      <p>Loading member…</p>

      <span> Retrieving the member's finance records from the server. </span>
    </div>

    <!-- MEMBER PROFILE + FORM -->
    <div v-if="activeMember" class="member-workspace">
      <!-- PROFILE CARD -->
      <div class="profile-card">
        <div class="profile-top">
          <div class="m-avatar-lg">
            {{ initials(activeMember.name) }}
          </div>

          <div>
            <h3>{{ activeMember.name }}</h3>

            <span class="mid">
              {{ activeMember.id }}
            </span>
          </div>

          <span class="badge" :class="activeMember.status">
            {{ activeMember.status }}
          </span>
        </div>

        <div class="profile-grid">
          <div class="p-item">
            <span>Savings Balance</span>
            <b>{{ fmt(activeMember.savings) }}</b>
          </div>

          <div class="p-item">
            <span>Loan Balance</span>
            <b>{{ fmt(activeMember.loanBalance) }}</b>
          </div>

          <div class="p-item">
            <span>Dues Paid (mo.)</span>
            <b>{{ activeMember.duesPaidCount }}</b>
          </div>

          <div class="p-item">
            <span>Social Funds Balance</span>
            <b>{{ fmt(activeMember.socialFundsBalance) }}</b>
          </div>

          <div class="p-item">
            <span>Penalties Owed</span>
            <b>{{ fmt(activeMember.penaltiesOwed) }}</b>
          </div>

          <div class="p-item">
            <span>Loan Penalties</span>
            <b>{{ fmt(activeMember.loanPenaltyTotal) }}</b>
          </div>

          <div class="p-item">
            <span>Member Since</span>
            <b>{{ formatDate(activeMember.joined) }}</b>
          </div>
        </div>

        <button type="button" class="btn-ghost" @click="clearMember">
          <X :size="14" aria-hidden="true" />
          Clear
        </button>
      </div>

      <!-- ENTRY CARD -->
      <div class="entry-card">
        <!-- CATEGORY TABS -->
        <div class="pill-tabs">
          <button
            v-for="p in categories"
            :key="p.key"
            type="button"
            class="pill"
            :class="{ active: activeCategory === p.key }"
            :aria-pressed="activeCategory === p.key"
            @click="activeCategory = p.key"
          >
            <component :is="p.icon" :size="14" aria-hidden="true" />

            {{ p.label }}
          </button>
        </div>

        <!-- ENTRY FORM -->
        <form class="entry-form" @submit.prevent="submitEntry">
          <!-- SAVINGS -->
          <template v-if="activeCategory === 'savings'">
            <div class="f-row">
              <div class="f-field">
                <label for="savings-type">Type</label>

                <select id="savings-type" v-model="forms.savings.type">
                  <option value="Deposit">Deposit</option>

                  <option value="Withdrawal">Withdrawal</option>
                </select>
              </div>

              <div class="f-field">
                <label for="savings-amount">Amount (₱)</label>

                <input
                  id="savings-amount"
                  type="number"
                  min="0.01"
                  max="100000000"
                  step="0.01"
                  v-model.number="forms.savings.amount"
                  required
                />
              </div>

              <div class="f-field">
                <label for="savings-date">Date Paid</label>

                <input id="savings-date" type="date" v-model="forms.savings.date" required />
              </div>
            </div>
          </template>

          <!-- LOAN -->
          <template v-else-if="activeCategory === 'loan'">
            <div class="f-row">
              <div class="f-field">
                <label for="loan-type">Type</label>

                <select id="loan-type" v-model="forms.loan.type">
                  <option value="New Loan">New Loan</option>

                  <option value="Payment">Payment</option>
                </select>
              </div>

              <div class="f-field">
                <label for="loan-amount">Amount (₱)</label>

                <input
                  id="loan-amount"
                  type="number"
                  min="0.01"
                  max="100000000"
                  step="0.01"
                  v-model.number="forms.loan.amount"
                  required
                />
              </div>

              <div class="f-field">
                <label for="loan-date">Date</label>

                <input id="loan-date" type="date" v-model="forms.loan.date" required />
              </div>
            </div>
          </template>

          <!-- DUES -->
          <template v-else-if="activeCategory === 'dues'">
            <div class="f-row">
              <div class="f-field">
                <label for="dues-month">Month</label>

                <select id="dues-month" v-model="forms.dues.month">
                  <option v-for="m in months" :key="m" :value="m">
                    {{ m }}
                  </option>
                </select>
              </div>

              <div class="f-field">
                <label for="dues-amount">Amount (₱)</label>

                <input
                  id="dues-amount"
                  type="number"
                  min="0.01"
                  max="100000000"
                  step="0.01"
                  v-model.number="forms.dues.amount"
                  required
                />
              </div>

              <div class="f-field">
                <label for="dues-date">Date Paid</label>

                <input id="dues-date" type="date" v-model="forms.dues.date" required />
              </div>
            </div>
          </template>

          <!-- SOCIAL FUNDS -->
          <template v-else-if="activeCategory === 'social'">
            <div class="f-row">
              <div class="f-field">
                <label for="social-type">Type</label>

                <select id="social-type" v-model="forms.social.type">
                  <option value="Deposit">Deposit</option>

                  <option value="Withdrawal">Withdrawal</option>
                </select>
              </div>

              <div class="f-field">
                <label for="social-amount">Amount (₱)</label>

                <input
                  id="social-amount"
                  type="number"
                  min="0.01"
                  max="100000000"
                  step="0.01"
                  v-model.number="forms.social.amount"
                  required
                />
              </div>

              <div class="f-field">
                <label for="social-date">Date</label>

                <input id="social-date" type="date" v-model="forms.social.date" required />
              </div>
            </div>

            <div class="f-row">
              <div class="f-field wide">
                <label for="social-purpose">Description / Remarks (optional)</label>

                <input
                  id="social-purpose"
                  type="text"
                  v-model.trim="forms.social.purpose"
                  placeholder="e.g. Medical assistance"
                  maxlength="255"
                />
              </div>
            </div>

            <p class="balance-note">
              Available Social Funds balance:
              <b>{{ fmt(activeMember.socialFundsBalance) }}</b>
            </p>
          </template>

          <!-- PENALTIES -->
          <template v-else-if="activeCategory === 'penalties'">
            <div class="f-row">
              <div class="f-field wide">
                <label for="penalties-reason">Reason</label>

                <input
                  id="penalties-reason"
                  type="text"
                  v-model.trim="forms.penalties.reason"
                  placeholder="e.g. Late monthly dues"
                  maxlength="120"
                  required
                />
              </div>

              <div class="f-field">
                <label for="penalties-amount">Amount (₱)</label>

                <input
                  id="penalties-amount"
                  type="number"
                  min="0.01"
                  max="100000000"
                  step="0.01"
                  v-model.number="forms.penalties.amount"
                  required
                />
              </div>

              <div class="f-field">
                <label for="penalties-status">Status</label>

                <select id="penalties-status" v-model="forms.penalties.status">
                  <option value="Pending">Pending</option>

                  <option value="Paid">Paid</option>
                </select>
              </div>

              <div class="f-field">
                <label for="penalties-date">Date</label>

                <input id="penalties-date" type="date" v-model="forms.penalties.date" required />
              </div>
            </div>
          </template>

          <!-- ERROR -->
          <p v-if="submitError" class="form-error" role="alert">
            <CircleAlert :size="14" aria-hidden="true" />
            {{ submitError }}
          </p>

          <!-- SUBMIT -->
          <button type="submit" class="btn-primary submit-btn" :disabled="submitting">
            <LoaderCircle v-if="submitting" :size="15" class="spin" aria-hidden="true" />
            <Save v-else :size="15" aria-hidden="true" />

            {{ submitting ? 'Saving…' : `Post ${categoryLabel} Entry` }}
          </button>

          <!-- SUCCESS -->
          <p class="submit-note" v-if="justSubmitted" role="status">
            <CheckCircle2 :size="14" aria-hidden="true" />

            Entry successfully posted for
            {{ activeMember.name }}.
          </p>
        </form>
      </div>

      <!-- HISTORY -->
      <div class="panel history-panel">
        <!-- HISTORY TABS -->
        <div class="pill-tabs">
          <button
            v-for="p in categories"
            :key="'h-' + p.key"
            type="button"
            class="pill"
            :class="{ active: historyCategory === p.key }"
            :aria-pressed="historyCategory === p.key"
            @click="historyCategory = p.key"
          >
            <component :is="p.icon" :size="14" aria-hidden="true" />

            {{ p.label }}
          </button>
        </div>

        <!-- HISTORY TABLE -->
        <div class="table-wrap" v-if="currentHistory.length">
          <table class="tbl">
            <thead>
              <tr>
                <th scope="col">Date</th>

                <th
                  scope="col"
                  v-if="
                    historyCategory === 'savings' ||
                    historyCategory === 'loan' ||
                    historyCategory === 'social'
                  "
                >
                  Type
                </th>

                <th scope="col" v-if="historyCategory === 'dues'">Month</th>

                <th scope="col" v-if="historyCategory === 'social'">Purpose</th>

                <th scope="col" v-if="historyCategory === 'penalties'">Reason</th>

                <th scope="col" class="num">Amount</th>

                <th scope="col" v-if="historyCategory === 'penalties'">Status</th>

                <th scope="col" class="actions-col">Actions</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="(r, i) in currentHistory" :key="r.id || i">
                <td>
                  {{ formatDate(r.date) }}
                </td>

                <td
                  v-if="
                    historyCategory === 'savings' ||
                    historyCategory === 'loan' ||
                    historyCategory === 'social'
                  "
                >
                  {{ r.type }}
                </td>

                <td v-if="historyCategory === 'dues'">
                  {{ r.month }}
                </td>

                <td v-if="historyCategory === 'social'">
                  {{ r.purpose }}
                </td>

                <td v-if="historyCategory === 'penalties'">
                  {{ r.reason }}
                </td>

                <td class="num" :class="Number(r.amount) >= 0 ? 'pos' : 'neg'">
                  {{ fmt(r.amount) }}
                </td>

                <td v-if="historyCategory === 'penalties'">
                  <span class="badge" :class="r.status">
                    {{ r.status }}
                  </span>
                </td>

                <td class="actions-col">
                  <button
                    type="button"
                    class="edit-entry-btn"
                    @click="openHistoryEdit(r)"
                    aria-label="Edit transaction"
                    title="Edit transaction"
                  >
                    <Pencil :size="14" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- NO RECORDS -->
        <div class="empty-mini" v-else>
          No
          {{ categoryLabelFor(historyCategory).toLowerCase() }}
          records yet for this member.
        </div>
      </div>
    </div>

    <!-- TRANSACTION RECORDS + SEARCH -->
    <section class="panel records-panel">
      <div class="records-head">
        <div>
          <h3>Transaction Records</h3>
          <p>Search and filter all active member transactions, then edit any entry safely.</p>
        </div>

        <span class="records-count"
          >{{ recordCount }} record{{ recordCount === 1 ? '' : 's' }}</span
        >
      </div>

      <div class="records-controls">
        <div class="records-filter">
          <label for="record-category">Category</label>
          <select
            id="record-category"
            v-model="recordCategory"
            class="records-category"
            aria-label="Filter transactions by category"
            @change="onRecordCategoryChange"
          >
            <option value="">All Categories</option>
            <option v-for="p in categories" :key="'filter-' + p.key" :value="p.key">
              {{ p.label }}
            </option>
          </select>
        </div>

        <div class="records-search">
          <Search :size="16" aria-hidden="true" />

          <input
            v-model.trim="recordQuery"
            type="text"
            placeholder="Search by member name or Member ID..."
            aria-label="Search transactions by member name or Member ID"
            maxlength="100"
            autocomplete="off"
            spellcheck="false"
            @input="queueRecordSearch"
            @keyup.enter="runRecordSearchNow"
          />

          <button
            v-if="recordQuery"
            type="button"
            class="records-clear"
            aria-label="Clear transaction search"
            @click="clearRecordSearch"
          >
            <X :size="15" aria-hidden="true" />
          </button>

          <button
            type="button"
            class="records-refresh"
            aria-label="Refresh transactions"
            title="Refresh transactions"
            :disabled="loadingTransactions"
            @click="refreshTransactions"
          >
            <RefreshCw :size="15" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div v-if="loadingTransactions" class="records-state">
        <LoaderCircle :size="24" class="spin" aria-hidden="true" />
        Loading transactions…
      </div>

      <div v-else-if="transactionsError" class="records-state error">
        <CircleAlert :size="20" aria-hidden="true" />
        {{ transactionsError }}
      </div>

      <div v-else-if="!recordTransactions.length" class="records-state">
        <ReceiptText :size="22" aria-hidden="true" />
        <template v-if="recordQuery.trim() || recordCategory">
          No matching transactions found. Try another member name, Member ID, or category.
        </template>
        <template v-else> No transactions recorded yet. </template>
      </div>

      <div v-else class="table-wrap records-table">
        <table class="tbl">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Member</th>
              <th scope="col">Category</th>
              <th scope="col">Type</th>
              <th scope="col">Details</th>
              <th scope="col" class="num">Amount</th>
              <th scope="col" class="actions-col">Actions</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="tx in recordTransactions" :key="tx.key">
              <td>{{ formatDate(tx.date) }}</td>

              <td>
                <b class="tx-member">{{ tx.member }}</b>
                <span class="tx-mid">{{ tx.memberId }}</span>
              </td>

              <td>
                <span class="category-chip" :class="tx.category">
                  {{ categoryLabelFor(tx.category) }}
                </span>
              </td>

              <td>{{ tx.type }}</td>

              <td class="tx-details">
                {{ tx.description || '—' }}
                <span v-if="tx.status" class="badge" :class="tx.status">{{ tx.status }}</span>
              </td>

              <td class="num" :class="Number(tx.amount) >= 0 ? 'pos' : 'neg'">
                {{ fmt(tx.amount) }}
              </td>

              <td class="actions-col">
                <button
                  type="button"
                  class="edit-entry-btn"
                  @click="openTransactionEdit(tx)"
                  aria-label="Edit transaction"
                  title="Edit transaction"
                >
                  <Pencil :size="14" aria-hidden="true" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <PaginationBar
        v-if="!transactionsError"
        :page="recordPage"
        :limit="recordLimit"
        :total="recordTotal"
        :total-pages="recordTotalPages"
        :disabled="loadingTransactions"
        item-label="transactions"
        @update:page="changeRecordPage"
        @update:limit="changeRecordLimit"
      />
    </section>
  </div>
</template>

<script>
import { h, markRaw } from 'vue'

import api from '../services/api'
import NotificationPopup from '../components/NotificationPopup.vue'
import EditTransactionModal from '../components/EditTransactionModal.vue'
import PaginationBar from '../components/PaginationBar.vue'
import { createIdempotencyKey } from '../services/idempotency'

import {
  WalletCards,
  Search,
  UserSearch,
  X,
  Save,
  CheckCircle2,
  PiggyBank,
  Landmark,
  CalendarDays,
  HandHeart,
  ShieldAlert,
  CircleAlert,
  Info,
  LoaderCircle,
  Pencil,
  RefreshCw,
  ReceiptText,
} from 'lucide-vue-next'

/* =========================================================
   MODULE HEADER
========================================================= */

const ModuleHead = {
  props: {
    icon: {
      type: [Object, Function],
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    subtitle: {
      type: String,
      required: true,
    },
  },

  setup(props) {
    return () =>
      h(
        'div',
        {
          class: 'module-head',
        },
        [
          h(
            'div',
            {
              class: 'mh-icon',
            },
            [
              h(props.icon, {
                size: 24,
                'stroke-width': 2,
              }),
            ],
          ),

          h('div', {}, [h('h2', {}, props.title), h('p', {}, props.subtitle)]),
        ],
      )
  },
}

/* =========================================================
   MONTHS
========================================================= */

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/* =========================================================
   FINANCE CATEGORIES
========================================================= */

const CATEGORIES = [
  {
    key: 'savings',
    label: 'Savings',
    icon: markRaw(PiggyBank),
  },

  {
    key: 'loan',
    label: 'Loan',
    icon: markRaw(Landmark),
  },

  {
    key: 'dues',
    label: 'Monthly Dues',
    icon: markRaw(CalendarDays),
  },

  {
    key: 'social',
    label: 'Social Funds',
    icon: markRaw(HandHeart),
  },

  {
    key: 'penalties',
    label: 'Penalties',
    icon: markRaw(ShieldAlert),
  },
]

/* =========================================================
   TODAY
========================================================= */

function todayISO() {
  const now = new Date()

  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')

  const day = String(now.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

/* =========================================================
   EMPTY FORMS
========================================================= */

function freshForms() {
  return {
    savings: {
      type: 'Deposit',
      amount: null,
      date: todayISO(),
    },

    loan: {
      type: 'Payment',
      amount: null,
      date: todayISO(),
    },

    dues: {
      month: MONTHS[new Date().getMonth()],
      amount: 100,
      date: todayISO(),
    },

    social: {
      type: 'Deposit',
      purpose: '',
      amount: null,
      date: todayISO(),
    },

    penalties: {
      reason: '',
      amount: null,
      status: 'Pending',
      date: todayISO(),
    },
  }
}

/* =========================================================
   COMPONENT
========================================================= */

export default {
  name: 'Finance',

  components: {
    ModuleHead,
    NotificationPopup,
    EditTransactionModal,
    PaginationBar,
    Search,
    UserSearch,
    X,
    Save,
    CheckCircle2,
    WalletCards,
    CircleAlert,
    Info,
    LoaderCircle,
    Pencil,
    RefreshCw,
    ReceiptText,
  },

  data() {
    return {
      icons: {
        walletCards: markRaw(WalletCards),
      },

      /* MEMBER SEARCH */
      searchId: '',
      lookupError: '',
      loadingMember: false,
      memberDirectory: [],

      /* CURRENT MEMBER */
      activeMember: null,

      /* CATEGORY */
      activeCategory: 'savings',
      historyCategory: 'savings',

      categories: CATEGORIES,
      months: MONTHS,

      /* FORM DATA */
      forms: freshForms(),

      /* SUBMISSION */
      submitting: false,
      submitError: '',
      justSubmitted: false,
      pendingSubmission: null,

      /* NOTIFICATION POPUP */
      notify: {
        open: false,
        tone: 'error',
        title: '',
        message: '',
      },

      /* TRANSACTION SEARCH + PAGINATION */
      recordQuery: '',
      recordTransactions: [],
      recordTotal: 0,
      recordPage: 1,
      recordLimit: 10,
      recordTotalPages: 1,
      recordCategory: '',
      loadingTransactions: false,
      transactionsError: '',
      transactionsRequestId: 0,
      searchTimer: null,

      /* EDIT MODAL */
      editModal: {
        open: false,
        transaction: null,
      },
      editSaving: false,
      editError: '',
    }
  },

  /* =======================================================
     COMPUTED
  ======================================================= */

  computed: {
    categoryLabel() {
      return this.categoryLabelFor(this.activeCategory)
    },

    currentHistory() {
      if (!this.activeMember) {
        return []
      }

      const keyMap = {
        savings: 'savingsRecords',
        loan: 'loanRecords',
        dues: 'duesRecords',
        social: 'grantRecords',
        penalties: 'penaltyRecords',
      }

      const key = keyMap[this.historyCategory]

      const records = this.activeMember[key] || []

      return [...records].sort((a, b) => {
        const dateA = new Date(a.date || 0).getTime()

        const dateB = new Date(b.date || 0).getTime()

        return dateB - dateA
      })
    },

    recordCount() {
      return this.recordTotal
    },
  },

  mounted() {
    this.loadMembers()
    this.loadTransactions()
  },

  beforeUnmount() {
    if (this.searchTimer) {
      clearTimeout(this.searchTimer)
    }
  },

  /* =======================================================
     METHODS
  ======================================================= */

  methods: {
    async loadMembers() {
      try {
        const response = await api.get('/member/')

        const members = Array.isArray(response.data) ? response.data : []

        this.memberDirectory = members.map((member) => ({
          id: String(member.MemberID || ''),
          name: String(member.fullname || ''),
        }))
      } catch {
        this.memberDirectory = []
      }
    },

    resolveMemberId(query) {
      const term = String(query || '')
        .trim()
        .toLowerCase()

      if (!term) {
        return { error: 'Enter a member name or Member ID to search.' }
      }

      const exactId = this.memberDirectory.find((member) => member.id.toLowerCase() === term)
      if (exactId) {
        return { id: exactId.id }
      }

      const matches = this.memberDirectory.filter(
        (member) =>
          member.name.toLowerCase() === term ||
          member.name.toLowerCase().includes(term) ||
          member.id.toLowerCase().includes(term),
      )

      const exactName = matches.filter((member) => member.name.toLowerCase() === term)

      if (exactName.length === 1) {
        return { id: exactName[0].id }
      }

      if (matches.length === 1) {
        return { id: matches[0].id }
      }

      if (matches.length > 1) {
        return {
          error: `Multiple members match "${query}". Enter the exact Member ID to continue.`,
        }
      }

      return { error: `No member found for "${query}".` }
    },

    dispatchFinanceUpdate() {
      window.dispatchEvent(new CustomEvent('sjbfwa:finance-updated'))
    },

    async loadTransactions() {
      const requestId = ++this.transactionsRequestId

      this.loadingTransactions = true
      this.transactionsError = ''

      try {
        const params = {
          page: this.recordPage,
          limit: this.recordLimit,
          search: this.recordQuery.trim(),
        }

        if (this.recordCategory) {
          params.category = this.recordCategory
        }

        const response = await api.get('/finance/transactions', { params })

        if (requestId !== this.transactionsRequestId) return

        const data = response.data || {}
        const items = Array.isArray(data.items) ? data.items : []
        const total = Number(data.total) || 0
        const totalPages = Math.max(1, Number(data.total_pages) || 1)

        if (this.recordPage > totalPages) {
          this.recordPage = totalPages
          await this.loadTransactions()
          return
        }

        this.recordTransactions = items
        this.recordTotal = total
        this.recordTotalPages = totalPages
      } catch (error) {
        if (requestId !== this.transactionsRequestId) return

        this.recordTransactions = []
        this.recordTotal = 0
        this.recordTotalPages = 1

        if (error.response?.status === 403) {
          this.transactionsError = 'Only admins can search all financial transactions.'
        } else {
          this.transactionsError = 'Unable to load transactions. Please try again.'
        }
      } finally {
        if (requestId === this.transactionsRequestId) {
          this.loadingTransactions = false
        }
      }
    },

    queueRecordSearch() {
      this.recordPage = 1

      if (this.searchTimer) {
        clearTimeout(this.searchTimer)
      }

      this.searchTimer = setTimeout(() => {
        this.searchTimer = null
        this.loadTransactions()
      }, 300)
    },

    runRecordSearchNow() {
      if (this.searchTimer) {
        clearTimeout(this.searchTimer)
        this.searchTimer = null
      }

      this.recordPage = 1
      this.loadTransactions()
    },

    clearRecordSearch() {
      this.recordQuery = ''
      this.recordPage = 1

      if (this.searchTimer) {
        clearTimeout(this.searchTimer)
        this.searchTimer = null
      }

      this.loadTransactions()
    },

    refreshTransactions() {
      this.loadTransactions()
    },

    onRecordCategoryChange() {
      this.recordPage = 1
      this.loadTransactions()
    },

    changeRecordPage(page) {
      if (page === this.recordPage) return

      this.recordPage = page
      this.loadTransactions()
    },

    changeRecordLimit(limit) {
      if (limit === this.recordLimit) return

      this.recordLimit = limit
      this.recordPage = 1
      this.loadTransactions()
    },

    openTransactionEdit(transaction) {
      if (!transaction) return

      this.editError = ''
      this.editModal = {
        open: true,
        transaction,
      }
    },

    openHistoryEdit(row) {
      const category = this.historyCategory

      this.openTransactionEdit({
        key: `${category}-${row.id}`,
        category,
        recordId: row.id,
        memberId: this.activeMember?.id || '',
        member: this.activeMember?.name || '',
        type:
          row.type ||
          (category === 'dues' ? 'Monthly Dues' : category === 'penalties' ? 'Penalty' : ''),
        amount: Math.abs(Number(row.amount) || 0),
        date: row.date,
        description: row.purpose || row.reason || row.month || '',
        month: row.month || null,
        status: row.status || null,
        source: row.source || null,
      })
    },

    closeEditModal() {
      if (this.editSaving) return

      this.editModal = { open: false, transaction: null }
      this.editError = ''
    },

    async saveEditedTransaction(payload) {
      const transaction = this.editModal.transaction

      if (!transaction) return

      if (!window.confirm('Are you sure you want to update this financial transaction?')) {
        return
      }

      this.editSaving = true
      this.editError = ''

      try {
        const response = await api.put(
          `/finance/transactions/${transaction.category}/${transaction.recordId}`,
          {
            memberId: payload.memberId,
            type: payload.type || undefined,
            amount: Number(payload.amount),
            date: payload.date,
            month: payload.month || undefined,
            description: payload.description || undefined,
            status: payload.status || undefined,
          },
        )

        this.editModal = { open: false, transaction: null }

        const editedMemberId = response.data?.memberId
        const originalMemberId = response.data?.originalMemberId

        if (
          this.activeMember &&
          [editedMemberId, originalMemberId].includes(this.activeMember.id)
        ) {
          await this.refreshActiveMember(this.activeMember.id)
        }

        await this.loadTransactions()
        this.dispatchFinanceUpdate()

        this.showNotification(
          'success',
          'Transaction Updated',
          'The financial transaction was updated and affected balances were recalculated.',
        )
      } catch (error) {
        const detail = error.response?.data?.detail

        if (error.response?.status === 400) {
          this.editError =
            typeof detail === 'string'
              ? detail
              : 'This transaction could not be updated because it would create an invalid balance.'
        } else if (error.response?.status === 404) {
          this.editError = 'Transaction or member not found. Refresh the list and try again.'
        } else if (error.response?.status === 422) {
          if (Array.isArray(detail)) {
            this.editError = detail.map((item) => item.msg || 'Invalid input').join(', ')
          } else {
            this.editError =
              typeof detail === 'string'
                ? detail
                : 'The information entered is invalid. Please review the fields.'
          }
        } else {
          this.editError = 'Unable to update this transaction. Please try again.'
        }
      } finally {
        this.editSaving = false
      }
    },

    async refreshActiveMember(memberId) {
      try {
        const response = await api.get(`/finance/${encodeURIComponent(memberId)}`)

        this.activeMember = this.memberFromApi(response.data)
      } catch {
        // Keep the current profile when a refresh fails; the next lookup will restore it.
      }
    },

    memberFromApi(data) {
      const safe = data && typeof data === 'object' ? data : {}
      const records = (value) => (Array.isArray(value) ? value : [])

      return {
        id: String(safe.id ?? ''),
        name: String(safe.name ?? ''),
        status: String(safe.status ?? 'Active'),
        joined: safe.joined ?? '',

        savings: Number(safe.savings) || 0,
        loanBalance: Number(safe.loanBalance) || 0,
        duesPaidCount: Number(safe.duesPaidCount) || 0,
        grantsReceived: Number(safe.grantsReceived) || 0,
        socialFundsBalance: Number(safe.socialFundsBalance) || 0,
        penaltiesOwed: Number(safe.penaltiesOwed) || 0,
        loanPenaltyTotal: Number(safe.loanPenaltyTotal) || 0,

        savingsRecords: records(safe.savingsRecords),
        loanRecords: records(safe.loanRecords),
        duesRecords: records(safe.duesRecords),
        grantRecords: records(safe.grantRecords),
        penaltyRecords: records(safe.penaltyRecords),
        loanPenalties: records(safe.loanPenalties),
      }
    },

    showNotification(tone, title, message) {
      this.notify = { open: true, tone, title, message }
    },

    /* -------------------------------------------------------
       FORMAT MONEY
    ------------------------------------------------------- */

    fmt(value) {
      const number = Number(value) || 0

      return (
        '₱' +
        number.toLocaleString('en-PH', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      )
    },

    /* -------------------------------------------------------
       FORMAT DATE
    ------------------------------------------------------- */

    formatDate(value) {
      if (!value) {
        return ''
      }

      /*
       * Avoid timezone shifting for YYYY-MM-DD
       */
      const dateString = String(value).slice(0, 10)

      const parts = dateString.split('-')

      if (parts.length !== 3) {
        return value
      }

      return `${parts[1]}/${parts[2]}/${parts[0]}`
    },

    /* -------------------------------------------------------
       INITIALS
    ------------------------------------------------------- */

    initials(name) {
      if (!name) {
        return '?'
      }

      return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase()
    },

    /* -------------------------------------------------------
       CATEGORY LABEL
    ------------------------------------------------------- */

    categoryLabelFor(key) {
      return this.categories.find((category) => category.key === key)?.label || ''
    },

    /* -------------------------------------------------------
       CLEAR MEMBER
    ------------------------------------------------------- */

    clearMember() {
      this.activeMember = null

      this.searchId = ''

      this.lookupError = ''

      this.submitError = ''

      this.justSubmitted = false

      this.notify.open = false

      this.pendingSubmission = null

      this.forms = freshForms()
    },

    /* -------------------------------------------------------
       LOOKUP MEMBER FROM FASTAPI
       
       GET /finance/{MemberID}
       
       Example:
       GET /finance/SJB-001
    ------------------------------------------------------- */

    async lookupMember() {
      const query = this.searchId.trim()

      this.lookupError = ''
      this.submitError = ''
      this.justSubmitted = false

      if (!this.memberDirectory.length) {
        await this.loadMembers()
      }

      const resolved = this.resolveMemberId(query)

      if (resolved.error) {
        this.activeMember = null
        this.lookupError = resolved.error
        return
      }

      const id = resolved.id

      this.loadingMember = true

      try {
        const response = await api.get(`/finance/${encodeURIComponent(id)}`)

        const data = response.data

        this.activeMember = this.memberFromApi(data)

        this.activeCategory = 'savings'

        this.historyCategory = 'savings'

        this.forms = freshForms()
      } catch (error) {
        this.activeMember = null

        if (error.response?.status === 404) {
          this.lookupError = `No member found for "${query}".`
        } else if (error.response?.status === 500) {
          this.lookupError = 'The server encountered an error while loading this member.'
        } else {
          this.lookupError =
            'Cannot connect to the server. Make sure your FastAPI backend is running.'
        }
      } finally {
        this.loadingMember = false
      }
    },

    /* -------------------------------------------------------
       SUBMIT ENTRY
    ------------------------------------------------------- */

    async submitEntry() {
      if (this.submitting || !this.activeMember) {
        return
      }

      this.submitError = ''
      this.justSubmitted = false

      const memberId = this.activeMember.id
      const category = this.activeCategory
      const form = this.forms[category]

      if (form.amount === null || form.amount === undefined || Number(form.amount) <= 0) {
        this.submitError = 'Please enter an amount greater than zero.'
        return
      }

      const inCents = (value) => Math.round((Number(value) || 0) * 100)

      if (category === 'savings' && form.type === 'Withdrawal') {
        if (inCents(form.amount) > inCents(this.activeMember.savings)) {
          this.submitError =
            'Insufficient Balance! Your available savings balance is not enough to complete this withdrawal.'
          this.showNotification('error', 'Insufficient Balance', this.submitError)
          return
        }
      }

      if (category === 'social' && form.type === 'Withdrawal') {
        if (inCents(form.amount) > inCents(this.activeMember.socialFundsBalance)) {
          this.submitError =
            "Insufficient Balance! The member's available Social Funds balance is not enough to complete this withdrawal."
          this.showNotification('error', 'Insufficient Balance', this.submitError)
          return
        }
      }

      let endpoint = ''
      let payload = null

      if (category === 'savings') {
        endpoint = `/finance/${encodeURIComponent(memberId)}/savings`
        payload = {
          type: form.type,
          amount: Number(form.amount),
          date: form.date,
        }
      } else if (category === 'loan') {
        endpoint = `/finance/${encodeURIComponent(memberId)}/loan`
        payload = {
          type: form.type,
          amount: Number(form.amount),
          date: form.date,
        }
      } else if (category === 'dues') {
        endpoint = `/finance/${encodeURIComponent(memberId)}/dues`
        payload = {
          month: form.month,
          amount: Number(form.amount),
          date: form.date,
        }
      } else if (category === 'social') {
        endpoint = `/finance/${encodeURIComponent(memberId)}/grants`
        payload = {
          type: form.type,
          purpose: form.purpose.trim() || null,
          amount: Number(form.amount),
          date: form.date,
        }
      } else if (category === 'penalties') {
        endpoint = `/finance/${encodeURIComponent(memberId)}/penalties`
        payload = {
          reason: form.reason.trim(),
          amount: Number(form.amount),
          status: form.status,
          date: form.date,
        }
      }

      if (!endpoint || !payload) {
        return
      }

      const signature = JSON.stringify({ memberId, category, endpoint, payload })

      if (!this.pendingSubmission || this.pendingSubmission.signature !== signature) {
        this.pendingSubmission = {
          key: createIdempotencyKey(),
          signature,
        }
      }

      const idempotencyKey = this.pendingSubmission.key
      this.submitting = true

      try {
        const response = await api.post(endpoint, payload, {
          headers: { 'Idempotency-Key': idempotencyKey },
        })

        this.pendingSubmission = null

        if (response?.data) {
          this.activeMember = this.memberFromApi(response.data)
        }

        this.historyCategory = category
        this.forms[category] = freshForms()[category]
        this.justSubmitted = true

        await this.loadTransactions()
        this.dispatchFinanceUpdate()

        this.showNotification(
          'success',
          'Transaction Posted',
          `Entry successfully posted for ${this.activeMember.name}.`,
        )

        setTimeout(() => {
          this.justSubmitted = false
        }, 2500)
      } catch (error) {
        if (error.response?.status === 400) {
          const detail = error.response?.data?.detail

          this.submitError =
            typeof detail === 'string'
              ? detail
              : 'This transaction could not be completed. Please review the amount and try again.'

          this.showNotification('error', 'Transaction Failed', this.submitError)
        } else if (error.response?.status === 404) {
          this.submitError = 'Member not found. Please search for the Member ID again.'
        } else if (error.response?.status === 409) {
          const detail = error.response?.data?.detail

          this.submitError =
            typeof detail === 'string'
              ? detail
              : 'A duplicate request is already being processed. Please wait and try again.'

          this.showNotification('error', 'Request Not Processed', this.submitError)

          if (
            typeof detail === 'string' &&
            detail.toLowerCase().includes('different request payload')
          ) {
            this.pendingSubmission = null
          }
        } else if (error.response?.status === 422) {
          const detail = error.response?.data?.detail

          if (Array.isArray(detail)) {
            this.submitError = detail.map((item) => item.msg || 'Invalid input').join(', ')
          } else {
            this.submitError = 'The information entered is invalid. Please check the fields.'
          }
        } else if (error.response?.status === 500) {
          this.submitError = 'The server encountered an error while saving the transaction.'
        } else {
          this.submitError = 'Cannot connect to the server. Make sure FastAPI is running.'
        }
      } finally {
        this.submitting = false
      }
    },
  },
}
</script>

<style scoped>
.finance {
  min-width: 0;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

/* =========================================================
   HEADER
========================================================= */

.module-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.module-head h2 {
  font-size: 26px;
  color: var(--green-900);
  letter-spacing: -0.2px;
}

.module-head p {
  color: var(--muted);
  margin-top: 4px;
  font-size: 14.5px;
}

.mh-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  background: var(--green-100);
  color: var(--green-700);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

/* =========================================================
   LOOKUP BAR
========================================================= */

.lookup-bar {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  flex-wrap: wrap;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 18px 20px;
  margin-bottom: 22px;
  box-shadow: 0 2px 10px rgba(14, 61, 36, 0.04);
}

.lookup-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 220px;
}

.lookup-field label {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.lookup-input {
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.lookup-input:focus {
  border-color: var(--green-700);
  box-shadow: 0 0 0 3px rgba(14, 61, 36, 0.08);
}

.lookup-hint {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--muted);
}

.lookup-error {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  margin-top: 4px;
  color: var(--color-danger-700);
  font-size: 12.5px;
  font-weight: 600;
}

.balance-note {
  margin: 0;
  padding: 9px 12px;
  border: 1px solid var(--green-200);
  border-radius: 8px;
  background: var(--green-50);
  color: var(--green-800);
  font-size: 12.5px;
}

.balance-note b {
  font-variant-numeric: tabular-nums;
}

/* =========================================================
   BUTTONS
========================================================= */

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--green-900);
  color: #fff;
  border: none;
  padding: 10px 18px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 13.5px;
  cursor: pointer;
  transition:
    background 0.2s,
    transform 0.15s;
}

.btn-primary:hover:not(:disabled) {
  background: #0e3d24;
  transform: translateY(-1px);
}

.btn-primary:disabled {
  opacity: 0.65;
  cursor: not-allowed;
  transform: none;
}

.btn-ghost {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: 1px solid var(--line);
  color: var(--muted);
  padding: 8px 14px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 12.5px;
  cursor: pointer;
  transition: all 0.15s;
  margin-top: 14px;
}

.btn-ghost:hover {
  border-color: #b3261e;
  color: #b3261e;
}

/* =========================================================
   EMPTY STATES
========================================================= */

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 60px 20px;
  color: var(--muted);
  background: #fff;
  border: 1px dashed var(--line);
  border-radius: 12px;
}

.empty-state p {
  font-weight: 700;
  color: var(--green-900);
  margin: 0;
}

.empty-state span {
  font-size: 13px;
  max-width: 320px;
  text-align: center;
}

.empty-mini {
  padding: 24px 0;
  text-align: center;
  color: var(--muted);
  font-size: 13px;
}

/* =========================================================
   WORKSPACE
========================================================= */

.member-workspace {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 22px;
  min-width: 0;
}

/* =========================================================
   PROFILE CARD
========================================================= */

.profile-card {
  position: sticky;
  top: 82px;
  height: fit-content;
  padding: 22px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(14, 61, 36, 0.04);
}

.profile-top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}

.m-avatar-lg {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: var(--green-100);
  color: var(--green-800);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 15px;
  flex-shrink: 0;
}

.profile-top h3 {
  font-size: 15.5px;
  color: var(--green-900);
  margin: 0;
}

.mid {
  font-size: 12px;
  color: var(--muted);
}

.profile-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.p-item span {
  display: block;
  font-size: 11px;
  color: var(--muted);
}

.p-item b {
  font-size: 14.5px;
  color: var(--green-900);
}

/* =========================================================
   ENTRY + HISTORY
========================================================= */

.entry-card,
.history-panel {
  grid-column: 2;
  min-width: 0;
}

.entry-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 22px;
  box-shadow: 0 2px 10px rgba(14, 61, 36, 0.04);
  margin-bottom: 22px;
}

/* =========================================================
   TABS
========================================================= */

.pill-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--line);
  background: #fff;
  padding: 9px 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  color: var(--muted);
  cursor: pointer;
  transition: all 0.18s;
}

.pill:hover {
  border-color: var(--green-700);
  color: var(--green-700);
}

.pill.active {
  background: var(--green-900);
  border-color: var(--green-900);
  color: #fff;
}

/* =========================================================
   FORM
========================================================= */

.entry-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.f-row {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.f-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 160px;
  flex: 1;
}

.f-field.wide {
  flex: 2;
  min-width: 240px;
}

.f-field label {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.f-field input,
.f-field select {
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  font-size: 13.5px;
  outline: none;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
  font-family: inherit;
  background: #fff;
}

.f-field input:focus,
.f-field select:focus {
  border-color: var(--green-700);
  box-shadow: 0 0 0 3px rgba(14, 61, 36, 0.08);
}

.submit-btn {
  align-self: flex-start;
}

.form-error {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  padding: 9px 12px;
  background: var(--color-danger-bg);
  border: 1px solid #f5c6c6;
  border-radius: var(--radius-sm);
  color: var(--color-danger-700);
  font-size: 12.5px;
  font-weight: 600;
}

.submit-note {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--green-700);
  font-size: 12.5px;
  font-weight: 700;
  margin: 0;
}

/* =========================================================
   HISTORY PANEL
========================================================= */

.panel {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 22px;
  box-shadow: 0 2px 10px rgba(14, 61, 36, 0.04);
}

/* =========================================================
   TABLE
========================================================= */

.tbl {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}

.tbl thead th {
  text-align: left;
  font-size: 11.5px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--muted);
  padding: 10px 12px;
  border-bottom: 1px solid var(--line);
}

.tbl tbody td {
  padding: 11px 12px;
  border-bottom: 1px solid var(--line);
  color: var(--ink);
}

.tbl tbody tr:hover {
  background: var(--green-50);
}

.tbl tbody tr:last-child td {
  border-bottom: none;
}

.tbl .num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.tbl .pos {
  color: var(--green-700);
  font-weight: 700;
}

.tbl .neg {
  color: #b3261e;
  font-weight: 700;
}

/* =========================================================
   BADGES
========================================================= */

.badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  text-transform: capitalize;
}

.badge.Active {
  background: var(--green-100);
  color: var(--green-700);
}

.badge.Pending {
  background: #fdecec;
  color: #b3261e;
}

.badge.Paid {
  background: var(--green-100);
  color: var(--green-700);
}

/* =========================================================
   TRANSACTION RECORDS
========================================================= */

.records-panel {
  margin-top: 22px;
  min-width: 0;
}

.records-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.records-head h3 {
  margin: 0;
  color: var(--green-900);
  font-size: 17px;
}

.records-head p {
  margin-top: 4px;
  color: var(--muted);
  font-size: 13px;
}

.records-count {
  flex-shrink: 0;
  padding: 5px 11px;
  border-radius: 999px;
  background: var(--green-50);
  border: 1px solid var(--green-200);
  color: var(--green-800);
  font-size: 12px;
  font-weight: 700;
}

.records-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 16px;
}

.records-filter {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 170px;
}

.records-filter label {
  color: var(--muted);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.records-category {
  height: 43px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: #fff;
  color: var(--ink);
  font-family: inherit;
  font-size: 13.5px;
  cursor: pointer;
  outline: none;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.records-category:focus {
  border-color: var(--green-700);
  box-shadow: 0 0 0 3px rgba(14, 61, 36, 0.08);
}

.records-search {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 0 8px 0 12px;
  margin-bottom: 16px;
  border: 1px solid var(--line);
  border-radius: 9px;
  color: var(--muted);
  background: #fff;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.records-controls .records-search {
  flex: 1;
  min-width: 220px;
  margin-bottom: 0;
}

.records-refresh:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.records-search:focus-within {
  border-color: var(--green-700);
  box-shadow: 0 0 0 3px rgba(14, 61, 36, 0.08);
}

.records-search input {
  flex: 1;
  min-width: 0;
  padding: 11px 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--ink);
  font-family: inherit;
  font-size: 13.5px;
}

.records-clear,
.records-refresh {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}

.records-clear:hover,
.records-refresh:hover {
  background: var(--green-50);
  color: var(--green-800);
}

.records-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 38px 16px;
  color: var(--muted);
  font-size: 13px;
  text-align: center;
}

.records-state.error {
  color: var(--color-danger-700);
}

.records-table {
  border: 1px solid var(--line);
  border-radius: 10px;
}

.records-table .tbl {
  min-width: 820px;
}

.tx-member {
  display: block;
  color: var(--green-900);
  font-size: 13px;
}

.tx-mid {
  display: block;
  margin-top: 1px;
  color: var(--muted);
  font-size: 11.5px;
}

.tx-details {
  max-width: 220px;
  color: var(--muted);
  font-size: 12.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tx-details .badge {
  margin-left: 6px;
}

.category-chip {
  display: inline-block;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.category-chip.savings {
  background: var(--green-100);
  color: var(--green-800);
}

.category-chip.loan {
  background: var(--color-primary-50);
  color: var(--green-800);
}

.category-chip.dues {
  background: #e4f6f4;
  color: #0f766e;
}

.category-chip.social {
  background: #fbf3df;
  color: #8a6413;
}

.category-chip.penalties {
  background: #fdecec;
  color: #b3261e;
}

.actions-col {
  width: 64px;
  text-align: center !important;
}

.edit-entry-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: #fff;
  color: var(--muted);
  cursor: pointer;
  transition: all 0.15s;
}

.edit-entry-btn:hover {
  border-color: var(--green-700);
  background: var(--green-50);
  color: var(--green-800);
}

/* =========================================================
   RESPONSIVE
========================================================= */

@media (max-width: 1080px) {
  .member-workspace {
    grid-template-columns: 1fr;
  }

  .profile-card {
    position: static;
  }

  .entry-card,
  .history-panel {
    grid-column: 1;
  }
}

@media (max-width: 640px) {
  .lookup-bar {
    align-items: stretch;
  }

  .lookup-field {
    min-width: 100%;
  }

  .lookup-bar > .btn-primary {
    width: 100%;
    justify-content: center;
  }

  .pill-tabs {
    flex-wrap: nowrap;
    overflow-x: auto;
    padding-bottom: 4px;
    -webkit-overflow-scrolling: touch;
  }

  .pill {
    flex-shrink: 0;
  }

  .f-field,
  .f-field.wide {
    min-width: 100%;
  }

  .submit-btn {
    width: 100%;
    justify-content: center;
  }

  .records-head {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
