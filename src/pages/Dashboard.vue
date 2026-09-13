<template>
  <div class="dash" :class="`role-${role}`">
    <!-- TOPBAR -->
    <header class="topbar">
      <div class="brand">
        <div class="logo">
          <img src="../assets/logonew-removebg-preview.png" class="sj-logo" alt="Logo">
        </div>
        <div class="brand-txt">
          <b>SJBFWA</b>
          <span>{{ role === 'admin' ? 'Admin Dashboard' : 'Member Dashboard' }}</span>
        </div>
      </div>

      <div class="top-right">
        <div class="user-chip">
          <div class="avatar">{{ role === 'admin' ? '🛡' : '👤' }}</div>
          <div class="u-meta">
            <b>{{ currentUser.name }}</b>
            <span>{{ currentUser.email }}</span>
          </div>
        </div>
        <button class="logout-btn" @click="logout">Logout</button>
      </div>
    </header>

    <div class="dash-body">
      <!-- SIDEBAR -->
      <Sidebar
        :nav-items="navItems"
        :active-tab="activeTab"
        @select="setTab"
      />

      <!-- MAIN -->
      <main class="main">
        <!-- DASHBOARD -->
        <section v-if="activeTab === 'dashboard'" class="module">
          <div class="module-head">
            <div>
              <h2>Dashboard</h2>
              <p v-if="role === 'user'">Welcome back, {{ currentUser.name.split(' ')[0] }}! Here's your financial summary.</p>
              <p v-else>Welcome, Admin. Here's the association's financial summary.</p>
            </div>
          </div>

          <div class="stat-grid">
            <div class="stat-card" v-for="(s,i) in overviewStats" :key="s.label" :style="{transitionDelay:(i*70)+'ms'}">
              <div class="stat-ic">{{ s.icon }}</div>
              <div class="stat-info">
                <span>{{ s.label }}</span>
                <b>{{ fmt(s.value) }}</b>
                <small :class="s.trend > 0 ? 'up' : s.trend < 0 ? 'down' : ''">
                  {{ s.note }}
                </small>
              </div>
            </div>
          </div>

          <div class="overview-grid">
            <div class="panel">
              <h3>Recent Transactions</h3>
              <table class="tbl">
                <thead>
                  <tr><th>Date</th><th>Type</th><th>Details</th><th class="num">Amount</th></tr>
                </thead>
                <tbody>
                  <tr v-for="t in recentTransactions" :key="t.date + t.details">
                    <td>{{ t.date }}</td>
                    <td><span class="badge" :class="t.type">{{ t.typeLabel }}</span></td>
                    <td>{{ t.details }}</td>
                    <td class="num" :class="t.amount >= 0 ? 'pos' : 'neg'">{{ fmt(t.amount) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="panel">
              <h3>Module Balances</h3>
              <ul class="balance-list">
                <li v-for="b in moduleBalanceList" :key="b.label">
                  <span class="b-ic">{{ b.icon }}</span>
                  <div class="b-txt">
                    <span>{{ b.label }}</span>
                    <b>{{ fmt(b.value) }}</b>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <!-- MEMBERS -->
        <section v-if="activeTab === 'members'" class="module">
          <RouterView/>
        </section>

        <!-- FINANCIAL -->
        <section v-if="activeTab === 'financial'" class="module">
          <RouterView/>

        </section>

        <!-- REPORTS -->
        <section v-if="activeTab === 'reports'" class="module">
          <ModuleHead
            :icon="ChartNoAxesCombined"
            title="Archive"
            subtitle="Penalties, settled loans and closed records"
          />

          <div class="stat-grid">
            <div class="stat-card" v-for="(s,i) in overviewStats" :key="'r-'+s.label" :style="{transitionDelay:(i*70)+'ms'}">
              <div class="stat-ic">{{ s.icon }}</div>
              <div class="stat-info">
                <span>{{ s.label }}</span>
                <b>{{ fmt(s.value) }}</b>
                <small :class="s.trend > 0 ? 'up' : s.trend < 0 ? 'down' : ''">{{ s.note }}</small>
              </div>
            </div>
          </div>

          <div class="panel">
            <h3>Full Transaction Log</h3>
            <table class="tbl">
              <thead>
                <tr><th>Date</th><th>Type</th><th>Details</th><th class="num">Amount</th></tr>
              </thead>
              <tbody>
                <tr v-for="t in recentTransactions" :key="'rep-'+t.date + t.details">
                  <td>{{ t.date }}</td>
                  <td><span class="badge" :class="t.type">{{ t.typeLabel }}</span></td>
                  <td>{{ t.details }}</td>
                  <td class="num" :class="t.amount >= 0 ? 'pos' : 'neg'">{{ fmt(t.amount) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- GRANTS (formerly Social Funds) -->
        <section v-if="activeTab === 'grants'" class="module">
          <ModuleHead
            :icon="HandHeart"
            title="Archive"
            subtitle="Penalties, settled loans and closed records"
          />
          <div class="sub-stats">
            <div class="mini-stat"><span>Fund Balance</span><b>{{ fmt(moduleBalances.social) }}</b></div>
            <div class="mini-stat"><span>Disbursements</span><b>{{ socialData.disbursements }}</b></div>
          </div>
          <table class="tbl">
            <thead>
              <tr><th>Date</th><th>Beneficiary</th><th>Purpose</th><th class="num">Amount</th></tr>
            </thead>
            <tbody>
              <tr v-for="(s,i) in socialData.records" :key="i">
                <td>{{ s.date }}</td>
                <td>{{ s.beneficiary }}</td>
                <td>{{ s.purpose }}</td>
                <td class="num neg">{{ fmt(-s.amount) }}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <!-- ARCHIVE (formerly Penalties + settled records) -->
        <section v-if="activeTab === 'archive'" class="module">
          <ModuleHead
            :icon="Archive"
            title="Archive"
            subtitle="Penalties, settled loans and closed records"
          />
          <div class="sub-stats">
            <div class="mini-stat"><span>Total Penalties</span><b>{{ fmt(moduleBalances.penalties) }}</b></div>
            <div class="mini-stat"><span>Pending</span><b>{{ penaltiesData.pending }}</b></div>
          </div>
          <table class="tbl">
            <thead>
              <tr><th>Member</th><th>Reason</th><th class="num">Amount</th><th>Status</th></tr>
            </thead>
            <tbody>
              <tr v-for="(p,i) in penaltiesData.records" :key="i">
                <td>{{ p.member }}</td>
                <td>{{ p.reason }}</td>
                <td class="num neg">{{ fmt(-p.amount) }}</td>
                <td><span class="badge" :class="p.status">{{ p.status }}</span></td>
              </tr>
            </tbody>
          </table>

          <div class="panel" style="margin-top: 22px;" v-if="settledLoans.length">
            <h3>Settled Loans</h3>
            <table class="tbl">
              <thead>
                <tr><th>Member</th><th class="num">Principal</th><th>Status</th></tr>
              </thead>
              <tbody>
                <tr v-for="(l,i) in settledLoans" :key="'settled-'+i">
                  <td>{{ l.member }}</td>
                  <td class="num">{{ fmt(l.principal) }}</td>
                  <td><span class="badge" :class="l.status">{{ l.status }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<script>
import { RouterView } from "vue-router";
import { h } from "vue";
import Sidebar from "../components/sideBar.vue";
import {
  LayoutDashboard,
  Users,
  WalletCards,
  ChartNoAxesCombined,
  HandHeart,
  Archive
} from 'lucide-vue-next'

const ALL_MEMBERS = [
  "Maria Sonia S. Gumilao", "Juan Dela Cruz", "Pedro Santos", "Liza Ramos",
  "Benjie Castro", "Nena Villanueva", "Romy Aquino", "Cora Mendoza"
];

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard, to: "/dashboard" },
  { key: "members", label: "Members", icon: Users, to: "/members" },
  { key: "financial", label: "Financial", icon: WalletCards, to: "/financial" },
  { key: "reports", label: "Reports", icon: ChartNoAxesCombined },
  { key: "grants", label: "Grants", icon: HandHeart },
  { key: "archive", label: "Archive", icon: Archive },
];

const ModuleHead = {
  props: {
    icon: {
      type: [Object, Function],
      required: true
    },
    title: {
      type: String,
      required: true
    },
    subtitle: {
      type: String,
      required: true
    }
  },

  setup(props) {
    return () =>
      h("div", { class: "module-head" }, [
        h(
          "div",
          { class: "mh-icon" },
          [
            h(props.icon, {
              size: 24,
              "stroke-width": 2
            })
          ]
        ),

        h("div", {}, [
          h("h2", {}, props.title),
          h("p", {}, props.subtitle)
        ])
      ]);
  }
};

export default {
  name: "Dashboard",
  components: { ModuleHead, Sidebar },
  data() {
    return {
      role: "user",
      currentUser: { name: "Member User", email: "user@sjbfwa.org" },
      activeTab: "dashboard",
      financialSub: "savings",
      memberSearch: "",
      navItems: NAV_ITEMS,
      financialPanels: [
        { key: "savings", label: "Savings", icon: "💰" },
        { key: "loan", label: "Loan", icon: "🏦" },
        { key: "dues", label: "Monthly Dues", icon: "📅" },
      ],
      savingsData: { active: 0, records: [] },
      loanData: { active: 0, records: [] },
      duesData: { monthPaid: 0, records: [] },
      socialData: { disbursements: 0, records: [] },
      penaltiesData: { pending: 0, records: [] },
      membersData: { goodStanding: 0, records: [] },
      recentTransactions: [],
      moduleBalances: {
        savings: 0, loan: 0, dues: 0, social: 0, penalties: 0,
      },
    };
  },
  computed: {
    overviewStats() {
      return [
        { icon: "💰", label: "Savings", value: this.moduleBalances.savings, note: "Total deposits", trend: 1 },
        { icon: "🏦", label: "Loan", value: this.moduleBalances.loan, note: "Outstanding", trend: -1 },
        { icon: "📅", label: "Monthly Dues", value: this.moduleBalances.dues, note: "Collected YTD", trend: 1 },
        { icon: "🎗️", label: "Grants", value: this.moduleBalances.social, note: "Fund balance", trend: 1 },
        { icon: "⚠️", label: "Penalties", value: this.moduleBalances.penalties, note: "Total assessed", trend: -1 },
      ];
    },
    moduleBalanceList() {
      return [
        { icon: "💰", label: "Savings", value: this.moduleBalances.savings },
        { icon: "🏦", label: "Loan", value: this.moduleBalances.loan },
        { icon: "📅", label: "Monthly Dues", value: this.moduleBalances.dues },
        { icon: "🎗️", label: "Grants", value: this.moduleBalances.social },
        { icon: "⚠️", label: "Penalties", value: this.moduleBalances.penalties },
      ];
    },
    settledLoans() {
      return this.loanData.records.filter(l => l.status === "Settled");
    },
    filteredMembers() {
      const q = this.memberSearch.trim().toLowerCase();
      if (!q) return this.membersData.records;
      return this.membersData.records.filter(m => m.name.toLowerCase().includes(q));
    },
  },
  methods: {
    fmt(v) {
      const n = Number(v) || 0;
      return '₱' + n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },
    initials(name) {
      return name.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase();
    },
    // Accepts the full nav item so we can navigate using its `to` path
    // (falls back gracefully if a plain string/key is ever passed in).
    setTab(item) {
      const key = typeof item === 'string' ? item : item.key;
      const to = typeof item === 'object' && item !== null ? item.to : null;

      this.activeTab = key;

      if (to && this.$route.path !== to) {
        this.$router.push(to);
      }
    },
    logout() {
      localStorage.removeItem('sjbfwa_session');
      this.$router.push('/');
    },
    buildMembersFromRecords() {
      // Derive a member directory from savings/loan/dues records
      const names = Array.from(new Set([
        ...this.savingsData.records.map(r => r.member),
        ...this.loanData.records.map(r => r.member),
        ...this.duesData.records.map(r => r.member),
      ]));
      const records = names.map(name => {
        const savings = this.savingsData.records
          .filter(r => r.member === name)
          .reduce((sum, r) => sum + r.amount, 0);
        const loan = this.loanData.records.find(r => r.member === name);
        const duesPaid = this.duesData.records.filter(r => r.member === name && r.status === "Paid").length;
        const hasPenalty = this.penaltiesData.records.some(p => p.member === name && p.status === "Pending");
        return {
          name,
          savings,
          loanBalance: loan ? loan.balance : 0,
          duesPaid,
          status: hasPenalty ? "Pending" : "Active",
        };
      });
      this.membersData = {
        goodStanding: records.filter(r => r.status === "Active").length,
        records,
      };
    },
    loadUserData() {
      // User: only personal records
      const me = this.currentUser.name;
      this.savingsData = {
        active: 1,
        records: [
          { date: "2026-01-15", member: me, type: "Deposit", amount: 500 },
          { date: "2026-02-15", member: me, type: "Deposit", amount: 500 },
          { date: "2026-03-15", member: me, type: "Deposit", amount: 500 },
          { date: "2026-04-15", member: me, type: "Deposit", amount: 500 },
        ],
      };
      this.loanData = {
        active: 1,
        records: [
          { member: me, principal: 12000, balance: 8400, status: "Active" },
        ],
      };
      this.duesData = {
        monthPaid: 4,
        records: [
          { member: me, month: "January", amount: 100, status: "Paid" },
          { member: me, month: "February", amount: 100, status: "Paid" },
          { member: me, month: "March", amount: 100, status: "Paid" },
          { member: me, month: "April", amount: 100, status: "Paid" },
        ],
      };
      this.socialData = {
        disbursements: 0,
        records: [
          { date: "2026-02-20", beneficiary: me, purpose: "Welfare assistance", amount: 1000 },
        ],
      };
      this.penaltiesData = {
        pending: 1,
        records: [
          { member: me, reason: "Late monthly dues (March)", amount: 50, status: "Pending" },
        ],
      };
      this.recentTransactions = [
        { date: "2026-04-15", type: "savings", typeLabel: "Savings", details: "Monthly deposit", amount: 500 },
        { date: "2026-04-15", type: "dues", typeLabel: "Monthly Dues", details: "April dues", amount: -100 },
        { date: "2026-03-20", type: "penalty", typeLabel: "Penalty", details: "Late payment", amount: -50 },
      ];
      this.moduleBalances = {
        savings: 2000, loan: 8400, dues: 400, social: 1000, penalties: 50,
      };
      this.buildMembersFromRecords();
    },
    loadAdminData() {
      // Admin: all members + totals
      this.savingsData = {
        active: 32,
        records: [
          { date: "2026-04-15", member: "Maria Sonia S. Gumilao", type: "Deposit", amount: 500 },
          { date: "2026-04-15", member: "Juan Dela Cruz", type: "Deposit", amount: 400 },
          { date: "2026-04-14", member: "Pedro Santos", type: "Deposit", amount: 500 },
          { date: "2026-04-14", member: "Liza Ramos", type: "Deposit", amount: 300 },
          { date: "2026-04-13", member: "Benjie Castro", type: "Deposit", amount: 500 },
          { date: "2026-04-13", member: "Nena Villanueva", type: "Deposit", amount: 500 },
        ],
      };
      this.loanData = {
        active: 6,
        records: [
          { member: "Juan Dela Cruz", principal: 15000, balance: 9000, status: "Active" },
          { member: "Pedro Santos", principal: 20000, balance: 12000, status: "Active" },
          { member: "Liza Ramos", principal: 8000, balance: 8000, status: "Active" },
          { member: "Benjie Castro", principal: 10000, balance: 2000, status: "Active" },
          { member: "Nena Villanueva", principal: 5000, balance: 0, status: "Settled" },
          { member: "Cora Mendoza", principal: 12000, balance: 4500, status: "Active" },
        ],
      };
      this.duesData = {
        monthPaid: 24,
        records: [
          { member: "Maria Sonia S. Gumilao", month: "April", amount: 100, status: "Paid" },
          { member: "Juan Dela Cruz", month: "April", amount: 100, status: "Paid" },
          { member: "Pedro Santos", month: "April", amount: 100, status: "Pending" },
          { member: "Liza Ramos", month: "April", amount: 100, status: "Paid" },
          { member: "Benjie Castro", month: "April", amount: 100, status: "Paid" },
          { member: "Nena Villanueva", month: "April", amount: 100, status: "Pending" },
        ],
      };
      this.socialData = {
        disbursements: 3,
        records: [
          { date: "2026-02-20", beneficiary: "Liza Ramos", purpose: "Medical assistance", amount: 1500 },
          { date: "2026-03-05", beneficiary: "Benjie Castro", purpose: "Family burial support", amount: 2000 },
          { date: "2026-03-18", beneficiary: "Nena Villanueva", purpose: "Emergency relief", amount: 1000 },
        ],
      };
      this.penaltiesData = {
        pending: 3,
        records: [
          { member: "Pedro Santos", reason: "Late monthly dues", amount: 50, status: "Pending" },
          { member: "Nena Villanueva", reason: "Late monthly dues", amount: 50, status: "Pending" },
          { member: "Juan Dela Cruz", reason: "Loan late payment", amount: 100, status: "Paid" },
        ],
      };
      this.recentTransactions = [
        { date: "2026-04-15", type: "savings", typeLabel: "Savings", details: "Deposit - M. Gumilao", amount: 500 },
        { date: "2026-04-15", type: "dues", typeLabel: "Monthly Dues", details: "April dues - J. Cruz", amount: 100 },
        { date: "2026-04-14", type: "loan", typeLabel: "Loan", details: "Loan payment - B. Castro", amount: 1000 },
        { date: "2026-04-13", type: "social", typeLabel: "Grant", details: "Relief - N. Villanueva", amount: -1000 },
        { date: "2026-04-12", type: "penalty", typeLabel: "Penalty", details: "Late payment - P. Santos", amount: -50 },
      ];
      this.moduleBalances = {
        savings: 128500, loan: 35500, dues: 2400, social: 18500, penalties: 350,
      };
      this.buildMembersFromRecords();
    },
  },
  mounted() {
    const session = JSON.parse(localStorage.getItem('sjbfwa_session') || 'null');
    if (session) {
      this.role = session.role || 'user';
      this.currentUser.name = session.name || (this.role === 'admin' ? 'Admin Officer' : 'Member User');
      this.currentUser.email = session.email || (this.role === 'admin' ? 'admin@sjbfwa.org' : 'user@sjbfwa.org');
    }
    if (this.role === 'admin') {
      this.loadAdminData();
    } else {
      this.loadUserData();
    }

    // If the page was loaded/refreshed directly on a sub-route
    // (e.g. /members or /financial), make sure the sidebar highlights
    // the correct tab and the module actually shows.
    if (this.$route && this.$route.path.startsWith('/members')) {
      this.activeTab = 'members';
    } else if (this.$route && this.$route.path.startsWith('/financial')) {
      this.activeTab = 'financial';
    }
  },
  watch: {
    // Keep the sidebar highlight in sync if navigation happens some other
    // way (browser back/forward, a link inside Member.vue, etc.)
    '$route'(to) {
      if (to.path.startsWith('/members')) {
        this.activeTab = 'members';
      } else if (to.path.startsWith('/financial')) {
        this.activeTab = 'financial';
      }
    },
  },
};
</script>

<style scoped>
.dash {
  min-height: 100vh;
  background: #f3f6f4;
  font-family: 'Segoe UI', Arial, sans-serif;
  color: var(--ink);
  display: flex;
  flex-direction: column;
}

/* TOPBAR */
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 28px;
  background: linear-gradient(135deg, var(--green-900) 0%, #0e3d24 60%, #0a2e1b 100%);
  color: #fff;
  position: sticky;
  top: 0;
  z-index: 40;
  box-shadow: 0 2px 16px rgba(0, 0, 0, .18);
}
.brand { display: flex; align-items: center; gap: 12px; }
.brand .logo { width: 42px; height: 42px; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; overflow: hidden; box-shadow: 0 0 0 3px rgba(255,255,255,.12); }
.brand .sj-logo { width: 100%; height: 100%; object-fit: cover; }
.brand-txt b { display: block; font-size: 16px; letter-spacing: .3px; }
.brand-txt span { font-size: 12px; color: #c8dccf; }
.top-right { display: flex; align-items: center; gap: 16px; }
.user-chip { display: flex; align-items: center; gap: 10px; }
.avatar { width: 38px; height: 38px; border-radius: 50%; background: rgba(255,255,255,.14); display: flex; align-items: center; justify-content: center; font-size: 18px; }
.u-meta b { display: block; font-size: 13.5px; }
.u-meta span { font-size: 11.5px; color: #c8dccf; }
.logout-btn { background: rgba(255,255,255,.14); border: none; color: #fff; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 13px; transition: background .2s, transform .15s; }
.logout-btn:hover { background: #b3261e; transform: translateY(-1px); }

/* BODY */
.dash-body { display: flex; flex: 1; }

/* MAIN */
.main { flex: 1; padding: 30px 34px; overflow: auto; }
.module-head { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
.module-head h2 { font-size: 26px; color: var(--green-900); letter-spacing: -.2px; }
.module-head p { color: var(--muted); margin-top: 4px; font-size: 14.5px; }
.mh-icon { width: 52px; height: 52px; border-radius: 12px; background: var(--green-100); color: var(--green-700); display: flex; align-items: center; justify-content: center; font-size: 24px; }
.role-admin .mh-icon { background: #fbf1dc; color: var(--gold); }

/* PILL TABS (Financial sub-nav) */
.pill-tabs { display: flex; gap: 8px; margin-bottom: 22px; flex-wrap: wrap; }
.pill {
  border: 1px solid var(--line);
  background: #fff;
  padding: 9px 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  color: var(--muted);
  cursor: pointer;
  transition: all .18s;
}
.pill:hover { border-color: var(--green-700); color: var(--green-700); }
.pill.active { background: var(--green-900); border-color: var(--green-900); color: #fff; }
.role-admin .pill.active { background: var(--gold); border-color: var(--gold); }

/* MEMBERS TOOLBAR */
.members-toolbar { margin-bottom: 16px; }
.search-input {
  width: 100%;
  max-width: 320px;
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: 8px;
  font-size: 13.5px;
  outline: none;
  transition: border-color .15s, box-shadow .15s;
}
.search-input:focus { border-color: var(--green-700); box-shadow: 0 0 0 3px rgba(14,61,36,.08); }
.member-cell { display: flex; align-items: center; gap: 10px; }
.m-avatar {
  width: 30px; height: 30px; border-radius: 50%;
  background: var(--green-100); color: var(--green-800);
  display: flex; align-items: center; justify-content: center;
  font-size: 11.5px; font-weight: 800; flex-shrink: 0;
}

/* STAT CARDS */
.stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 18px; margin-bottom: 28px; }
.stat-card { background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 20px; display: flex; gap: 14px; align-items: center; box-shadow: 0 4px 14px rgba(14,61,36,.05); transition: transform .18s, box-shadow .18s; }
.stat-card:hover { transform: translateY(-3px); box-shadow: 0 10px 22px rgba(14,61,36,.1); }
.stat-ic { width: 46px; height: 46px; border-radius: 10px; background: var(--green-50); color: var(--green-700); display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
.stat-info span { display: block; font-size: 12px; color: var(--muted); }
.stat-info b { font-size: 19px; color: var(--green-900); }
.stat-info small { font-size: 11px; color: var(--muted); }
.stat-info small.up { color: var(--green-600); }
.stat-info small.down { color: #b3261e; }

/* SUB STATS */
.sub-stats { display: flex; gap: 18px; margin-bottom: 22px; flex-wrap: wrap; }
.mini-stat { background: #fff; border: 1px solid var(--line); border-radius: 10px; padding: 16px 22px; min-width: 180px; box-shadow: 0 2px 8px rgba(14,61,36,.04); }
.mini-stat span { display: block; font-size: 12px; color: var(--muted); }
.mini-stat b { font-size: 20px; color: var(--green-900); }

/* OVERVIEW GRID */
.overview-grid { display: grid; grid-template-columns: 1.6fr 1fr; gap: 22px; }
.panel { background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 22px; box-shadow: 0 2px 10px rgba(14,61,36,.04); }
.panel h3 { font-size: 16px; color: var(--green-900); margin-bottom: 16px; }

/* TABLE */
.tbl { width: 100%; border-collapse: collapse; font-size: 13.5px; }
.tbl thead th { text-align: left; font-size: 11.5px; text-transform: uppercase; letter-spacing: .5px; color: var(--muted); padding: 10px 12px; border-bottom: 1px solid var(--line); }
.tbl tbody td { padding: 11px 12px; border-bottom: 1px solid var(--line); color: var(--ink); }
.tbl tbody tr { transition: background .12s; }
.tbl tbody tr:hover { background: var(--green-50); }
.tbl tbody tr:last-child td { border-bottom: none; }
.tbl .num { text-align: right; font-variant-numeric: tabular-nums; }
.tbl .pos { color: var(--green-700); font-weight: 700; }
.tbl .neg { color: #b3261e; font-weight: 700; }

/* BADGE */
.badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: capitalize; }
.badge.savings, .badge.Paid, .badge.Settled { background: var(--green-100); color: var(--green-700); }
.badge.dues { background: #e8eef4; color: #2a5d8a; }
.badge.loan { background: var(--green-100); color: var(--green-800); }
.badge.social { background: #f0ebe4; color: #8a6d2a; }
.badge.penalty, .badge.Pending { background: #fdecec; color: #b3261e; }
.badge.Active { background: var(--green-100); color: var(--green-700); }

/* BALANCE LIST */
.balance-list { list-style: none; margin: 0; padding: 0; }
.balance-list li { display: flex; align-items: center; gap: 12px; padding: 11px 0; border-bottom: 1px solid var(--line); }
.balance-list li:last-child { border-bottom: none; }
.b-ic { width: 36px; height: 36px; border-radius: 8px; background: var(--green-50); display: flex; align-items: center; justify-content: center; }
.b-txt { flex: 1; display: flex; justify-content: space-between; align-items: center; }
.b-txt span { font-size: 13.5px; color: var(--muted); }
.b-txt b { font-size: 14.5px; color: var(--green-900); }

/* MODULE TRANSITION */
.module { animation: fadeIn .3s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }

/* RESPONSIVE */
@media (max-width: 900px) {
  .dash-body { flex-direction: column; }
  .overview-grid { grid-template-columns: 1fr; }
  .topbar { padding: 12px 16px; }
  .main { padding: 20px 16px; }
}
</style>
