<template>
  <div class="dash" :class="`role-${role}`">
    <!-- TOPBAR -->
    <header class="topbar">
      <button
        class="menu-btn"
        type="button"
        @click="sidebarOpen = true"
        aria-label="Open navigation"
        aria-controls="dashboard-sidebar"
      >
        <Menu :size="20" aria-hidden="true" />
      </button>

      <div class="brand">
        <div class="logo">
          <img src="../assets/logonew-removebg-preview.png" class="sj-logo" alt="SJBFWA logo" />
        </div>
        <div class="brand-txt">
          <b>SJBFWA</b>
          <span>{{ role === 'admin' ? 'Admin Dashboard' : 'Member Dashboard' }}</span>
        </div>
      </div>

      <div class="top-right">
        <div class="user-chip">
          <div class="avatar">
            <ShieldCheck v-if="role === 'admin'" :size="18" aria-hidden="true" />
            <UserRound v-else :size="18" aria-hidden="true" />
          </div>
          <div class="u-meta">
            <b>{{ currentUser.name }}</b>
            <span>{{ role === 'admin' ? currentUser.email : currentUser.memberId }}</span>
          </div>
        </div>
        <button class="logout-btn" @click="logout">
          <LogOut :size="15" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </header>

    <div class="dash-body">
      <!-- SIDEBAR -->
      <Sidebar
        id="dashboard-sidebar"
        :nav-items="navItems"
        :active-tab="activeTab"
        :open="sidebarOpen"
        @select="setTab"
        @close="sidebarOpen = false"
      />

      <transition name="fade">
        <div v-if="sidebarOpen" class="sidebar-overlay" @click="sidebarOpen = false"></div>
      </transition>

      <!-- MAIN -->
      <main class="main">
        <!-- DASHBOARD -->
        <section v-if="activeTab === 'dashboard'" class="module">
          <ModuleHead :icon="icons.dashboard" title="Dashboard" :subtitle="dashboardSubtitle" />

          <div v-if="loadingData" class="alert alert-info data-alert" role="status">
            <LoaderCircle :size="15" class="spin" aria-hidden="true" />
            Loading financial data…
          </div>

          <div v-else-if="dataError" class="alert alert-error data-alert" role="alert">
            <CircleAlert :size="15" aria-hidden="true" />
            {{ dataError }}
          </div>

          <div class="stat-grid">
            <article
              class="stat-card"
              v-for="(stat, index) in overviewStats"
              :key="stat.label"
              :class="`tone-${stat.tone}`"
              :style="{ transitionDelay: index * 70 + 'ms' }"
            >
              <div class="stat-ic">
                <component :is="stat.icon" :size="21" :stroke-width="1.9" aria-hidden="true" />
              </div>
              <div class="stat-info">
                <span>{{ stat.label }}</span>
                <b>{{ fmt(stat.value) }}</b>
                <small :class="stat.trend > 0 ? 'up' : stat.trend < 0 ? 'down' : ''">
                  {{ stat.note }}
                </small>
              </div>
            </article>
          </div>

          <div class="overview-grid">
            <div class="panel">
              <div class="panel-head">
                <span class="p-ic"><ReceiptText :size="16" aria-hidden="true" /></span>
                <h3>Recent Activities</h3>
              </div>

              <div class="table-wrap activity-table-wrap">
                <table class="tbl">
                  <thead>
                    <tr>
                      <th scope="col">Date</th>
                      <th scope="col">Type</th>
                      <th scope="col">Details</th>
                      <th scope="col" class="num">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="t in recentTransactions" :key="t.id || t.date + t.details">
                      <td>{{ t.date }}</td>
                      <td>
                        <span class="badge" :class="t.type">{{ t.typeLabel }}</span>
                      </td>
                      <td>{{ t.details }}</td>
                      <td class="num" :class="t.amount >= 0 ? 'pos' : 'neg'">
                        {{ fmt(t.amount) }}
                      </td>
                    </tr>

                    <tr v-if="!recentTransactions.length">
                      <td colspan="4" class="empty-row">No activities recorded yet.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="panel">
              <div class="panel-head">
                <span class="p-ic"><Wallet :size="16" aria-hidden="true" /></span>
                <h3>Module Balances</h3>
              </div>

              <ul class="balance-list">
                <li
                  v-for="balance in moduleBalanceList"
                  :key="balance.label"
                  :class="`tone-${balance.tone}`"
                >
                  <span class="b-ic">
                    <component
                      :is="balance.icon"
                      :size="17"
                      :stroke-width="1.9"
                      aria-hidden="true"
                    />
                  </span>
                  <div class="b-txt">
                    <span>{{ balance.label }}</span>
                    <b>{{ fmt(balance.value) }}</b>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <!-- MEMBERS -->
        <section v-if="activeTab === 'members'" class="module">
          <RouterView />
        </section>

        <!-- FINANCIAL -->
        <section v-if="activeTab === 'financial'" class="module">
          <RouterView />
        </section>

        <!-- REPORTS -->
        <section v-if="activeTab === 'reports'" class="module">
          <ModuleHead
            :icon="icons.reports"
            title="Reports"
            subtitle="Penalties, settled loans and closed records"
          />

          <div class="stat-grid">
            <article
              class="stat-card"
              v-for="(stat, index) in overviewStats"
              :key="'r-' + stat.label"
              :class="`tone-${stat.tone}`"
              :style="{ transitionDelay: index * 70 + 'ms' }"
            >
              <div class="stat-ic">
                <component :is="stat.icon" :size="21" :stroke-width="1.9" aria-hidden="true" />
              </div>
              <div class="stat-info">
                <span>{{ stat.label }}</span>
                <b>{{ fmt(stat.value) }}</b>
                <small :class="stat.trend > 0 ? 'up' : stat.trend < 0 ? 'down' : ''">{{
                  stat.note
                }}</small>
              </div>
            </article>
          </div>

          <div class="panel">
            <div class="panel-head">
              <span class="p-ic"><ReceiptText :size="16" aria-hidden="true" /></span>
              <h3>Full Activity Log</h3>
            </div>

            <div class="table-wrap activity-table-wrap">
              <table class="tbl">
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Type</th>
                    <th scope="col">Details</th>
                    <th scope="col" class="num">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="t in recentTransactions" :key="'rep-' + (t.id || t.date + t.details)">
                    <td>{{ t.date }}</td>
                    <td>
                      <span class="badge" :class="t.type">{{ t.typeLabel }}</span>
                    </td>
                    <td>{{ t.details }}</td>
                    <td class="num" :class="t.amount >= 0 ? 'pos' : 'neg'">{{ fmt(t.amount) }}</td>
                  </tr>

                  <tr v-if="!recentTransactions.length">
                    <td colspan="4" class="empty-row">No activities recorded yet.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- GRANTS -->
        <section v-if="activeTab === 'grants'" class="module">
          <ModuleHead
            :icon="icons.grants"
            title="Grants"
            subtitle="Welfare assistance and community support disbursements"
          />

          <div class="sub-stats">
            <div class="mini-stat">
              <span>Total Disbursed</span>
              <b>{{ fmt(moduleBalances.social) }}</b>
            </div>
            <div class="mini-stat">
              <span>Disbursements</span>
              <b>{{ socialData.disbursements }}</b>
            </div>
          </div>

          <div class="panel">
            <div class="table-wrap">
              <table class="tbl">
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Beneficiary</th>
                    <th scope="col">Purpose</th>
                    <th scope="col" class="num">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(grant, index) in socialData.records" :key="index">
                    <td>{{ grant.date }}</td>
                    <td>{{ grant.beneficiary }}</td>
                    <td>{{ grant.purpose }}</td>
                    <td class="num neg">{{ fmt(-grant.amount) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- ARCHIVE -->
        <section v-if="activeTab === 'archive'" class="module">
          <ModuleHead
            :icon="icons.archive"
            title="Archive"
            subtitle="Penalties, settled loans and closed records"
          />

          <div class="sub-stats">
            <div class="mini-stat">
              <span>Total Penalties</span>
              <b>{{ fmt(moduleBalances.penalties) }}</b>
            </div>
            <div class="mini-stat">
              <span>Pending</span>
              <b>{{ penaltiesData.pending }}</b>
            </div>
          </div>

          <div class="panel">
            <div class="table-wrap">
              <table class="tbl">
                <thead>
                  <tr>
                    <th scope="col">Member</th>
                    <th scope="col">Reason</th>
                    <th scope="col" class="num">Amount</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(penalty, index) in penaltiesData.records" :key="index">
                    <td>{{ penalty.member }}</td>
                    <td>{{ penalty.reason }}</td>
                    <td class="num neg">{{ fmt(-penalty.amount) }}</td>
                    <td>
                      <span class="badge" :class="penalty.status">{{ penalty.status }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="panel settled-panel" v-if="settledLoans.length">
            <div class="panel-head">
              <span class="p-ic"><Landmark :size="16" aria-hidden="true" /></span>
              <h3>Settled Loans</h3>
            </div>

            <div class="table-wrap">
              <table class="tbl">
                <thead>
                  <tr>
                    <th scope="col">Member</th>
                    <th scope="col" class="num">Principal</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(loan, index) in settledLoans" :key="'settled-' + index">
                    <td>{{ loan.member }}</td>
                    <td class="num">{{ fmt(loan.principal) }}</td>
                    <td>
                      <span class="badge" :class="loan.status">{{ loan.status }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<script>
import { RouterView } from 'vue-router'
import { h, markRaw } from 'vue'
import Sidebar from '../components/sideBar.vue'
import {
  LayoutDashboard,
  Users,
  WalletCards,
  ChartNoAxesCombined,
  HandHeart,
  Archive,
  Menu,
  LogOut,
  ShieldCheck,
  UserRound,
  PiggyBank,
  Landmark,
  CalendarDays,
  TriangleAlert,
  ReceiptText,
  Wallet,
  CircleAlert,
  LoaderCircle,
} from 'lucide-vue-next'
import api from '../services/api'
import { loadSession, clearSession } from '../services/session'

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: markRaw(LayoutDashboard), to: '/dashboard' },
  { key: 'members', label: 'Members', icon: markRaw(Users), to: '/members' },
  { key: 'financial', label: 'Financial', icon: markRaw(WalletCards), to: '/financial' },
  { key: 'reports', label: 'Reports', icon: markRaw(ChartNoAxesCombined) },
  { key: 'grants', label: 'Grants', icon: markRaw(HandHeart) },
  { key: 'archive', label: 'Archive', icon: markRaw(Archive) },
]

const ADMIN_ONLY_KEYS = new Set(['members', 'financial'])

const STAT_ICONS = {
  savings: markRaw(PiggyBank),
  loan: markRaw(Landmark),
  dues: markRaw(CalendarDays),
  grants: markRaw(HandHeart),
  penalties: markRaw(TriangleAlert),
}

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
      h('div', { class: 'module-head' }, [
        h('div', { class: 'mh-icon' }, [h(props.icon, { size: 24, 'stroke-width': 2 })]),
        h('div', {}, [h('h2', {}, props.title), h('p', {}, props.subtitle)]),
      ])
  },
}

export default {
  name: 'Dashboard',
  components: {
    ModuleHead,
    Sidebar,
    LayoutDashboard,
    ChartNoAxesCombined,
    HandHeart,
    Archive,
    Menu,
    LogOut,
    ShieldCheck,
    UserRound,
    ReceiptText,
    Wallet,
    Landmark,
    CircleAlert,
    LoaderCircle,
  },
  data() {
    return {
      icons: {
        dashboard: markRaw(LayoutDashboard),
        reports: markRaw(ChartNoAxesCombined),
        grants: markRaw(HandHeart),
        archive: markRaw(Archive),
      },
      role: 'user',
      currentUser: { name: 'Member User', email: '', memberId: '' },
      loadingData: false,
      dataError: '',
      activeTab: 'dashboard',
      sidebarOpen: false,
      savingsData: { active: 0, records: [] },
      loanData: { active: 0, records: [] },
      duesData: { monthPaid: 0, records: [] },
      socialData: { disbursements: 0, records: [] },
      penaltiesData: { pending: 0, records: [] },
      membersData: { goodStanding: 0, records: [] },
      recentTransactions: [],
      moduleBalances: {
        savings: 0,
        loan: 0,
        dues: 0,
        social: 0,
        penalties: 0,
      },
    }
  },
  computed: {
    navItems() {
      if (this.role === 'admin') return NAV_ITEMS
      return NAV_ITEMS.filter((item) => !ADMIN_ONLY_KEYS.has(item.key))
    },
    dashboardSubtitle() {
      if (this.role === 'admin') {
        return "Welcome, Admin. Here's the association's latest financial summary."
      }
      const firstName = (this.currentUser.name || 'Member').split(' ')[0]
      return `Welcome back, ${firstName}! Here's your financial summary.`
    },
    overviewStats() {
      return [
        {
          icon: STAT_ICONS.savings,
          label: 'Savings',
          value: this.moduleBalances.savings,
          note: 'Combined member savings',
          trend: 1,
          tone: 'green',
        },
        {
          icon: STAT_ICONS.loan,
          label: 'Loan',
          value: this.moduleBalances.loan,
          note: 'Total outstanding',
          trend: -1,
          tone: 'blue',
        },
        {
          icon: STAT_ICONS.dues,
          label: 'Monthly Dues',
          value: this.moduleBalances.dues,
          note: 'Combined collections',
          trend: 1,
          tone: 'teal',
        },
        {
          icon: STAT_ICONS.grants,
          label: 'Grants',
          value: this.moduleBalances.social,
          note: 'Total disbursed',
          trend: 1,
          tone: 'gold',
        },
        {
          icon: STAT_ICONS.penalties,
          label: 'Penalties',
          value: this.moduleBalances.penalties,
          note: 'Total assessed',
          trend: -1,
          tone: 'red',
        },
      ]
    },
    moduleBalanceList() {
      return [
        {
          icon: STAT_ICONS.savings,
          label: 'Savings',
          value: this.moduleBalances.savings,
          tone: 'green',
        },
        { icon: STAT_ICONS.loan, label: 'Loan', value: this.moduleBalances.loan, tone: 'blue' },
        {
          icon: STAT_ICONS.dues,
          label: 'Monthly Dues',
          value: this.moduleBalances.dues,
          tone: 'teal',
        },
        {
          icon: STAT_ICONS.grants,
          label: 'Grants',
          value: this.moduleBalances.social,
          tone: 'gold',
        },
        {
          icon: STAT_ICONS.penalties,
          label: 'Penalties',
          value: this.moduleBalances.penalties,
          tone: 'red',
        },
      ]
    },
    settledLoans() {
      return this.loanData.records.filter((loan) => loan.status === 'Settled')
    },
  },
  methods: {
    fmt(value) {
      const number = Number(value) || 0
      return (
        '₱' + number.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      )
    },
    setTab(item) {
      const key = typeof item === 'string' ? item : item.key
      const to = typeof item === 'object' && item !== null ? item.to : null

      this.activeTab = key
      this.sidebarOpen = false

      if (to && this.$route.path !== to) {
        this.$router.push(to)
      }
    },
    logout() {
      clearSession()
      this.sidebarOpen = false
      this.$router.push('/')
    },
    toNumber(value) {
      const number = Number(value)
      return Number.isFinite(number) ? number : 0
    },
    activityFromSummary(activity) {
      return {
        id: String(activity?.id || ''),
        date: String(activity?.date || ''),
        type: String(activity?.type || 'savings'),
        typeLabel: String(activity?.typeLabel || 'Activity'),
        details: String(activity?.details || ''),
        note: typeof activity?.note === 'string' ? activity.note : '',
        status: typeof activity?.status === 'string' ? activity.status : '',
        member: String(activity?.member || ''),
        amount: this.toNumber(activity?.amount),
      }
    },
    sortActivities(activities) {
      return activities.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))
    },
    async loadUserData() {
      this.loadingData = true
      this.dataError = ''

      try {
        const memberId = this.currentUser.memberId

        if (!memberId) {
          this.dataError = 'Unable to find the Member ID for this session. Please sign in again.'
          return
        }

        const response = await api.get(`/finance/${encodeURIComponent(memberId)}`)
        const data = response.data || {}
        const name = String(data.name || this.currentUser.name || '')
        const savingsRecords = Array.isArray(data.savingsRecords) ? data.savingsRecords : []
        const loanRecords = Array.isArray(data.loanRecords) ? data.loanRecords : []
        const duesRecords = Array.isArray(data.duesRecords) ? data.duesRecords : []
        const grantRecords = Array.isArray(data.grantRecords) ? data.grantRecords : []
        const penaltyRecords = Array.isArray(data.penaltyRecords) ? data.penaltyRecords : []

        const activities = []

        savingsRecords.forEach((record, index) => {
          activities.push({
            id: `savings-${index}-${record.date}`,
            date: String(record.date || ''),
            type: 'savings',
            typeLabel: 'Savings',
            details: `${record.type} - ${name}`,
            note: String(record.type || ''),
            member: name,
            amount: this.toNumber(record.amount),
          })
        })

        loanRecords.forEach((record, index) => {
          activities.push({
            id: `loan-${index}-${record.date}`,
            date: String(record.date || ''),
            type: 'loan',
            typeLabel: 'Loan',
            details: `${record.type} - ${name}`,
            note: String(record.type || ''),
            member: name,
            amount: this.toNumber(record.amount),
          })
        })

        duesRecords.forEach((record, index) => {
          activities.push({
            id: `dues-${index}-${record.date}`,
            date: String(record.date || ''),
            type: 'dues',
            typeLabel: 'Monthly Dues',
            details: `${record.month} dues - ${name}`,
            note: String(record.month || ''),
            member: name,
            amount: this.toNumber(record.amount),
          })
        })

        grantRecords.forEach((record, index) => {
          activities.push({
            id: `grant-${index}-${record.date}`,
            date: String(record.date || ''),
            type: 'social',
            typeLabel: 'Grant',
            details: `${record.purpose} - ${name}`,
            note: String(record.purpose || ''),
            member: name,
            amount: -Math.abs(this.toNumber(record.amount)),
          })
        })

        penaltyRecords.forEach((record, index) => {
          activities.push({
            id: `penalty-${index}-${record.date}`,
            date: String(record.date || ''),
            type: 'penalty',
            typeLabel: 'Penalty',
            details: `${record.reason} (${record.status}) - ${name}`,
            note: String(record.reason || ''),
            status: String(record.status || ''),
            member: name,
            amount: -Math.abs(this.toNumber(record.amount)),
          })
        })

        const duesTotal = duesRecords.reduce((sum, record) => sum + this.toNumber(record.amount), 0)
        const penaltiesTotal = penaltyRecords.reduce(
          (sum, record) => sum + Math.abs(this.toNumber(record.amount)),
          0,
        )
        const loanBalance = this.toNumber(data.loanBalance)
        const loanPrincipal = loanRecords
          .filter((record) => record.type === 'New Loan')
          .reduce((sum, record) => sum + this.toNumber(record.amount), 0)

        this.recentTransactions = this.sortActivities(activities)
        this.savingsData = {
          active: savingsRecords.length,
          records: savingsRecords.map((record) => ({
            date: String(record.date || ''),
            member: name,
            type: String(record.type || ''),
            amount: this.toNumber(record.amount),
          })),
        }
        this.loanData = {
          active: loanBalance > 0 ? 1 : 0,
          records: loanRecords.length
            ? [
                {
                  member: name,
                  principal: loanPrincipal,
                  balance: loanBalance,
                  status: loanBalance > 0 ? 'Active' : 'Settled',
                },
              ]
            : [],
        }
        this.duesData = {
          monthPaid: this.toNumber(data.duesPaidCount),
          records: duesRecords.map((record) => ({
            member: name,
            month: String(record.month || ''),
            amount: this.toNumber(record.amount),
            status: 'Paid',
          })),
        }
        this.socialData = {
          disbursements: grantRecords.length,
          records: grantRecords.map((record) => ({
            date: String(record.date || ''),
            beneficiary: name,
            purpose: String(record.purpose || ''),
            amount: Math.abs(this.toNumber(record.amount)),
          })),
        }
        this.penaltiesData = {
          pending: penaltyRecords.filter((record) => record.status === 'Pending').length,
          records: penaltyRecords.map((record) => ({
            member: name,
            reason: String(record.reason || ''),
            amount: Math.abs(this.toNumber(record.amount)),
            status: String(record.status || 'Pending'),
          })),
        }
        this.moduleBalances = {
          savings: this.toNumber(data.savings),
          loan: loanBalance,
          dues: duesTotal,
          social: this.toNumber(data.grantsReceived),
          penalties: penaltiesTotal,
        }
        this.membersData = {
          goodStanding: this.penaltiesData.pending ? 0 : 1,
          records: [],
        }
      } catch {
        this.dataError = 'Unable to load your financial records. Please try again later.'
      } finally {
        this.loadingData = false
      }
    },
    async loadAdminData() {
      this.loadingData = true
      this.dataError = ''

      try {
        const response = await api.get('/finance/summary')
        const data = response.data || {}
        const totals = data.totals || {}
        const activities = Array.isArray(data.activities)
          ? data.activities.map((activity) => this.activityFromSummary(activity))
          : []

        this.recentTransactions = activities
        this.savingsData = {
          active: this.toNumber(totals.members),
          records: activities.filter((activity) => activity.type === 'savings'),
        }
        this.loanData = {
          active: this.toNumber(totals.activeLoans),
          records: (Array.isArray(data.loans) ? data.loans : []).map((loan) => ({
            member: String(loan.member || loan.memberId || ''),
            principal: this.toNumber(loan.principal),
            balance: this.toNumber(loan.balance),
            status: String(loan.status || (this.toNumber(loan.balance) > 0 ? 'Active' : 'Settled')),
          })),
        }
        this.duesData = {
          monthPaid: this.toNumber(totals.duesPayments),
          records: activities.filter((activity) => activity.type === 'dues'),
        }
        this.socialData = {
          disbursements: this.toNumber(totals.grantsCount),
          records: activities
            .filter((activity) => activity.type === 'social')
            .map((activity) => ({
              date: activity.date,
              beneficiary: activity.member,
              purpose: activity.note || activity.details,
              amount: Math.abs(activity.amount),
            })),
        }
        this.penaltiesData = {
          pending: this.toNumber(totals.pendingPenalties),
          records: activities
            .filter((activity) => activity.type === 'penalty')
            .map((activity) => ({
              member: activity.member,
              reason: activity.note || activity.details,
              amount: Math.abs(activity.amount),
              status: activity.status || 'Pending',
            })),
        }
        this.moduleBalances = {
          savings: this.toNumber(totals.savings),
          loan: this.toNumber(totals.loan),
          dues: this.toNumber(totals.dues),
          social: this.toNumber(totals.grants),
          penalties: this.toNumber(totals.penalties),
        }
        this.membersData = {
          goodStanding: this.toNumber(totals.members),
          records: [],
        }
      } catch {
        this.dataError =
          'Unable to load the combined finance summary. Please check the backend connection and try again.'
      } finally {
        this.loadingData = false
      }
    },
  },
  mounted() {
    const session = loadSession()
    if (session) {
      this.role = session.role
      this.currentUser = {
        name: session.name || (this.role === 'admin' ? 'Admin Officer' : 'Member User'),
        email: session.email || '',
        memberId: session.memberId || '',
      }
    }

    if (this.role === 'admin') {
      this.loadAdminData()
    } else {
      this.loadUserData()
    }

    if (this.$route && this.$route.path.startsWith('/members')) {
      this.activeTab = 'members'
    } else if (this.$route && this.$route.path.startsWith('/financial')) {
      this.activeTab = 'financial'
    }
  },
  watch: {
    $route(to) {
      if (to.path.startsWith('/members')) {
        this.activeTab = 'members'
      } else if (to.path.startsWith('/financial')) {
        this.activeTab = 'financial'
      } else {
        this.activeTab = 'dashboard'
      }
      this.sidebarOpen = false
    },
  },
}
</script>

<style scoped>
.dash {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  overflow-x: hidden;
  background: var(--color-bg);
  color: var(--color-text);
}

/* TOPBAR */
.topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px clamp(16px, 2.6vw, 28px);
  color: #fff;
  background:
    radial-gradient(600px 140px at 100% 0%, rgba(255, 255, 255, 0.09), transparent 70%),
    linear-gradient(120deg, var(--color-primary-950), var(--color-primary-900));
  box-shadow: var(--shadow-sm);
}

.menu-btn {
  display: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-sm);
  color: #fff;
}

.menu-btn:hover {
  background: rgba(255, 255, 255, 0.18);
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.brand .logo {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  padding: 2px;
  overflow: hidden;
  background: #fff;
  border-radius: 50%;
}

.brand .sj-logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 50%;
}

.brand-txt {
  min-width: 0;
}

.brand-txt b {
  display: block;
  font-size: 15px;
  letter-spacing: 0.03em;
}

.brand-txt span {
  display: block;
  overflow: hidden;
  color: #bfd8c8;
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.top-right {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-left: auto;
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  color: #e8f4ed;
}

.u-meta {
  min-width: 0;
  line-height: 1.3;
}

.u-meta b {
  display: block;
  max-width: 220px;
  overflow: hidden;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.u-meta span {
  display: block;
  max-width: 220px;
  overflow: hidden;
  color: #bfd8c8;
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.logout-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 36px;
  padding: 8px 14px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-sm);
  color: #fff;
  font-size: 12.5px;
  font-weight: 700;
  transition:
    background var(--transition-fast),
    border-color var(--transition-fast);
}

.logout-btn:hover {
  background: var(--color-danger-700);
  border-color: transparent;
}

/* BODY */
.dash-body {
  position: relative;
  display: flex;
  flex: 1;
  min-width: 0;
}

.sidebar-overlay {
  position: fixed;
  inset: 0;
  z-index: 85;
  background: rgba(8, 37, 23, 0.42);
  backdrop-filter: blur(2px);
}

/* MAIN */
.main {
  flex: 1;
  min-width: 0;
  padding: clamp(20px, 2.8vw, 32px) clamp(16px, 2.8vw, 34px);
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

.role-admin .mh-icon {
  background: var(--color-accent-100);
  color: var(--color-accent-700);
}

/* STAT CARDS */
.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
  transition:
    transform var(--transition-fast),
    box-shadow var(--transition-fast);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.stat-ic {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-sm);
}

.tone-green .stat-ic {
  background: var(--color-success-bg);
  color: var(--color-success-700);
}

.tone-blue .stat-ic {
  background: var(--color-info-bg);
  color: var(--color-info-700);
}

.tone-teal .stat-ic {
  background: #e4f6f4;
  color: #0f766e;
}

.tone-gold .stat-ic {
  background: var(--color-accent-100);
  color: var(--color-accent-700);
}

.tone-red .stat-ic {
  background: var(--color-danger-bg);
  color: var(--color-danger-700);
}

.stat-info {
  min-width: 0;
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
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stat-info small {
  color: var(--color-text-subtle);
  font-size: 11px;
}

.stat-info small.up {
  color: var(--color-success-700);
}

.stat-info small.down {
  color: var(--color-danger-700);
}

/* SUB STATS */
.sub-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 20px;
}

.mini-stat {
  min-width: 180px;
  padding: 16px 20px;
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
  font-size: 20px;
  font-weight: 800;
}

/* PANELS */
.overview-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  gap: 18px;
}

.panel {
  min-width: 0;
  padding: 20px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
}

.settled-panel {
  margin-top: 20px;
}

.panel-head {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 16px;
}

.panel-head h3 {
  color: var(--color-primary-900);
  font-size: 15px;
}

.p-ic {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  background: var(--color-primary-50);
  border-radius: 7px;
  color: var(--color-primary-700);
}

/* TABLE */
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
}

.tbl tbody tr {
  transition: background var(--transition-fast);
}

.tbl tbody tr:hover {
  background: var(--color-primary-50);
}

.tbl tbody tr:last-child td {
  border-bottom: none;
}

.tbl .num {
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.tbl .pos {
  color: var(--color-success-700);
  font-weight: 700;
}

.tbl .neg {
  color: var(--color-danger-700);
  font-weight: 700;
}

.activity-table-wrap {
  max-height: 460px;
  overflow-y: auto;
}

.activity-table-wrap .tbl thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--color-surface);
}

.empty-row {
  padding: 22px 10px !important;
  color: var(--color-text-subtle) !important;
  font-size: 13px;
  text-align: center;
}

.data-alert {
  margin-bottom: 18px;
}

/* BADGES */
.badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: var(--radius-full);
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-transform: capitalize;
  white-space: nowrap;
}

.badge.savings,
.badge.Paid,
.badge.Settled,
.badge.Active {
  background: var(--color-success-bg);
  color: var(--color-success-700);
}

.badge.dues {
  background: var(--color-info-bg);
  color: var(--color-info-700);
}

.badge.loan {
  background: #e4f6f4;
  color: #0f766e;
}

.badge.social {
  background: var(--color-accent-100);
  color: var(--color-accent-700);
}

.badge.penalty,
.badge.Pending {
  background: var(--color-danger-bg);
  color: var(--color-danger-700);
}

/* BALANCE LIST */
.balance-list {
  padding: 0;
  margin: 0;
  list-style: none;
}

.balance-list li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--color-border);
}

.balance-list li:last-child {
  border-bottom: none;
}

.b-ic {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  border-radius: var(--radius-sm);
}

.balance-list .tone-green .b-ic {
  background: var(--color-success-bg);
  color: var(--color-success-700);
}

.balance-list .tone-blue .b-ic {
  background: var(--color-info-bg);
  color: var(--color-info-700);
}

.balance-list .tone-teal .b-ic {
  background: #e4f6f4;
  color: #0f766e;
}

.balance-list .tone-gold .b-ic {
  background: var(--color-accent-100);
  color: var(--color-accent-700);
}

.balance-list .tone-red .b-ic {
  background: var(--color-danger-bg);
  color: var(--color-danger-700);
}

.b-txt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

.b-txt span {
  color: var(--color-text-muted);
  font-size: 13px;
}

.b-txt b {
  color: var(--color-primary-950);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

/* MODULE TRANSITION */
.module {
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

/* RESPONSIVE */
@media (max-width: 1024px) {
  .overview-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .menu-btn {
    display: inline-flex;
  }

  .dash-body {
    display: block;
  }

  .main {
    padding: 20px 16px;
  }

  .stat-grid {
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  }
}

@media (max-width: 640px) {
  .topbar {
    gap: 10px;
    padding: 10px 14px;
  }

  .brand .logo {
    width: 38px;
    height: 38px;
  }

  .brand-txt b {
    font-size: 13.5px;
  }

  .brand-txt span {
    display: none;
  }

  .u-meta span {
    display: none;
  }

  .u-meta b {
    max-width: 120px;
    font-size: 12px;
  }

  .avatar {
    width: 34px;
    height: 34px;
  }

  .logout-btn {
    padding: 8px;
  }

  .logout-btn span {
    display: none;
  }

  .module-head {
    align-items: flex-start;
  }

  .mh-icon {
    width: 44px;
    height: 44px;
  }

  .stat-grid {
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .stat-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    padding: 14px;
  }

  .stat-info b {
    font-size: 16.5px;
  }

  .stat-info small {
    font-size: 10px;
  }

  .mini-stat {
    flex: 1;
    min-width: 140px;
  }
}

@media (max-width: 430px) {
  .stat-grid {
    grid-template-columns: 1fr;
  }
}
</style>
