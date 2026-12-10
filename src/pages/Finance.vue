<template>
  <div class="finance">
    <!-- HEADER -->
    <ModuleHead
      :icon="icons.walletCards"
      title="Finance Entry"
      subtitle="Look up a member by ID to post savings, loans, dues, grants and penalties"
    />

    <!-- MEMBER LOOKUP -->
    <div class="lookup-bar">
      <div class="lookup-field">
        <label for="member-lookup">Member ID</label>

        <input
          id="member-lookup"
          v-model.trim="searchId"
          @keyup.enter="lookupMember"
          type="text"
          placeholder="e.g. SJB-001"
          class="lookup-input"
          maxlength="32"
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
        Enter the Member ID created by the admin.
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

      <span> Enter a Member ID above to pull up their profile and post a transaction. </span>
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
            <span>Grants Received</span>
            <b>{{ fmt(activeMember.grantsReceived) }}</b>
          </div>

          <div class="p-item">
            <span>Penalties Owed</span>
            <b>{{ fmt(activeMember.penaltiesOwed) }}</b>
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

          <!-- GRANTS -->
          <template v-else-if="activeCategory === 'grants'">
            <div class="f-row">
              <div class="f-field wide">
                <label for="grants-purpose">Purpose</label>

                <input
                  id="grants-purpose"
                  type="text"
                  v-model.trim="forms.grants.purpose"
                  placeholder="e.g. Medical assistance"
                  maxlength="120"
                  required
                />
              </div>

              <div class="f-field">
                <label for="grants-amount">Amount (₱)</label>

                <input
                  id="grants-amount"
                  type="number"
                  min="0.01"
                  max="100000000"
                  step="0.01"
                  v-model.number="forms.grants.amount"
                  required
                />
              </div>

              <div class="f-field">
                <label for="grants-date">Date</label>

                <input id="grants-date" type="date" v-model="forms.grants.date" required />
              </div>
            </div>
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

                <th scope="col" v-if="historyCategory === 'savings' || historyCategory === 'loan'">
                  Type
                </th>

                <th scope="col" v-if="historyCategory === 'dues'">Month</th>

                <th scope="col" v-if="historyCategory === 'grants'">Purpose</th>

                <th scope="col" v-if="historyCategory === 'penalties'">Reason</th>

                <th scope="col" class="num">Amount</th>

                <th scope="col" v-if="historyCategory === 'penalties'">Status</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="(r, i) in currentHistory" :key="r.id || i">
                <td>
                  {{ formatDate(r.date) }}
                </td>

                <td v-if="historyCategory === 'savings' || historyCategory === 'loan'">
                  {{ r.type }}
                </td>

                <td v-if="historyCategory === 'dues'">
                  {{ r.month }}
                </td>

                <td v-if="historyCategory === 'grants'">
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
  </div>
</template>

<script>
import { h, markRaw } from 'vue'

import api from '../services/api'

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
    key: 'grants',
    label: 'Grants',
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

    grants: {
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
    Search,
    UserSearch,
    X,
    Save,
    CheckCircle2,
    WalletCards,
    CircleAlert,
    Info,
    LoaderCircle,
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
        grants: 'grantRecords',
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
  },

  /* =======================================================
     METHODS
  ======================================================= */

  methods: {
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
        penaltiesOwed: Number(safe.penaltiesOwed) || 0,

        savingsRecords: records(safe.savingsRecords),
        loanRecords: records(safe.loanRecords),
        duesRecords: records(safe.duesRecords),
        grantRecords: records(safe.grantRecords),
        penaltyRecords: records(safe.penaltyRecords),
      }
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

      this.forms = freshForms()
    },

    /* -------------------------------------------------------
       LOOKUP MEMBER FROM FASTAPI
       
       GET /finance/{MemberID}
       
       Example:
       GET /finance/SJB-001
    ------------------------------------------------------- */

    async lookupMember() {
      const id = this.searchId.trim().toUpperCase()

      this.lookupError = ''
      this.submitError = ''
      this.justSubmitted = false

      if (!id) {
        this.activeMember = null

        this.lookupError = 'Enter a Member ID to search.'

        return
      }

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
          this.lookupError = `No member found for "${id}".`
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
      if (!this.activeMember) {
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

      this.submitting = true

      try {
        let response

        /* =================================================
           SAVINGS
           
           POST /finance/SJB-001/savings
        ================================================= */

        if (category === 'savings') {
          const payload = {
            type: form.type,
            amount: Number(form.amount),
            date: form.date,
          }

          response = await api.post(`/finance/${encodeURIComponent(memberId)}/savings`, payload)
        }

        /* =================================================
           LOAN
           
           POST /finance/SJB-001/loan
        ================================================= */
        else if (category === 'loan') {
          const payload = {
            type: form.type,
            amount: Number(form.amount),
            date: form.date,
          }

          response = await api.post(`/finance/${encodeURIComponent(memberId)}/loan`, payload)
        }

        /* =================================================
           MONTHLY DUES
           
           POST /finance/SJB-001/dues
        ================================================= */
        else if (category === 'dues') {
          const payload = {
            month: form.month,
            amount: Number(form.amount),
            date: form.date,
          }

          response = await api.post(`/finance/${encodeURIComponent(memberId)}/dues`, payload)
        }

        /* =================================================
           GRANTS
           
           POST /finance/SJB-001/grants
        ================================================= */
        else if (category === 'grants') {
          const payload = {
            purpose: form.purpose.trim(),

            amount: Number(form.amount),

            date: form.date,
          }

          response = await api.post(`/finance/${encodeURIComponent(memberId)}/grants`, payload)
        }

        /* =================================================
           PENALTIES
           
           POST /finance/SJB-001/penalties
        ================================================= */
        else if (category === 'penalties') {
          const payload = {
            reason: form.reason.trim(),

            amount: Number(form.amount),

            status: form.status,

            date: form.date,
          }

          response = await api.post(`/finance/${encodeURIComponent(memberId)}/penalties`, payload)
        }

        /* =================================================
           UPDATE MEMBER WITH RESPONSE FROM FASTAPI
           
           Your router returns MemberFinanceProfile after
           every successful POST.
        ================================================= */

        if (response?.data) {
          this.activeMember = this.memberFromApi(response.data)
        }

        /* =================================================
           SUCCESS
        ================================================= */

        this.historyCategory = category

        this.forms[category] = freshForms()[category]

        this.justSubmitted = true

        setTimeout(() => {
          this.justSubmitted = false
        }, 2500)
      } catch (error) {
        if (error.response?.status === 404) {
          this.submitError = 'Member not found. Please search for the Member ID again.'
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

.role-admin .btn-primary {
  background: var(--gold);
}

.role-admin .btn-primary:hover {
  background: #9c7d22;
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

.role-admin .pill.active {
  background: var(--gold);
  border-color: var(--gold);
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
}
</style>
