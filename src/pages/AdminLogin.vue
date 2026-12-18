<template>
  <div class="admin-login-page">
    <div class="admin-backdrop" aria-hidden="true">
      <span class="ring ring-one"></span>
      <span class="ring ring-two"></span>
    </div>

    <div v-if="statusLoading" class="status-shell" role="status" aria-live="polite">
      <div class="status-card">
        <LoaderCircle :size="24" class="spin" aria-hidden="true" />
        <p>Checking administrator setup…</p>
      </div>
    </div>

    <div v-else-if="statusError" class="status-shell">
      <div class="status-card">
        <p class="alert alert-error" role="alert">{{ statusError }}</p>
        <button type="button" class="retry-btn" @click="loadStatus">Try again</button>
        <button type="button" class="link-btn" @click="goHome">Back to home</button>
      </div>
    </div>

    <template v-else>
      <AdminSetupForm
        v-if="!adminExists"
        @close="goHome"
        @success="onSetupSuccess"
        @exists="onAdminExists"
      />

      <LoginForm
        v-else
        role="admin"
        :notice="loginNotice"
        @close="goHome"
        @success="onLoginSuccess"
      />
    </template>
  </div>
</template>

<script>
import { LoaderCircle } from 'lucide-vue-next'
import LoginForm from '../../layout/LoginForm.vue'
import AdminSetupForm from '../../layout/AdminSetupForm.vue'
import api from '../services/api'
import { saveSession } from '../services/session'

export default {
  name: 'AdminLogin',
  components: { LoginForm, AdminSetupForm, LoaderCircle },
  data() {
    return {
      statusLoading: true,
      statusError: '',
      adminExists: false,
      loginNotice: '',
    }
  },
  mounted() {
    this._robots = document.createElement('meta')
    this._robots.setAttribute('name', 'robots')
    this._robots.setAttribute('content', 'noindex, nofollow')
    document.head.appendChild(this._robots)

    this.loadStatus()
  },
  beforeUnmount() {
    if (this._robots) this._robots.remove()
  },
  methods: {
    async loadStatus() {
      this.statusLoading = true
      this.statusError = ''

      try {
        const response = await api.get('/admin/setup-status')
        const data = response.data || {}

        if (typeof data.admin_exists !== 'boolean') {
          throw new Error('Invalid administrator setup status response')
        }

        this.adminExists = data.admin_exists
      } catch (error) {
        const detail = error?.response?.data?.detail
        this.statusError =
          typeof detail === 'string'
            ? detail
            : 'Unable to check the administrator setup status. Please try again.'
      } finally {
        this.statusLoading = false
      }
    },
    onSetupSuccess() {
      this.adminExists = true
      this.loginNotice =
        'Administrator account created successfully. Please sign in with your new credentials.'
    },
    onAdminExists(detail) {
      this.adminExists = true
      this.loginNotice =
        typeof detail === 'string' && detail
          ? detail
          : 'An administrator account already exists. Please sign in.'
    },
    goHome() {
      this.$router.push('/')
    },
    onLoginSuccess(data) {
      if (!saveSession(data)) {
        this.$router.push('/')
        return
      }
      this.$router.push('/dashboard')
    },
  },
}
</script>

<style scoped>
.admin-login-page {
  position: relative;
  min-height: 100vh;
  background:
    radial-gradient(900px 480px at 80% -10%, rgba(201, 162, 39, 0.18), transparent 60%),
    linear-gradient(160deg, #0a2416, #061a0f 70%);
}

.admin-backdrop {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.ring {
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 50%;
}

.ring-one {
  top: -180px;
  left: -120px;
  width: 520px;
  height: 520px;
}

.ring-two {
  right: -140px;
  bottom: -200px;
  width: 620px;
  height: 620px;
}

.status-shell {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 20px;
}

.status-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: 100%;
  max-width: 430px;
  padding: 28px;
  text-align: center;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  color: var(--color-text-muted);
}

.status-card p {
  margin: 0;
}

.status-card .alert {
  width: 100%;
  text-align: left;
}

.retry-btn {
  min-height: 42px;
  padding: 10px 20px;
  background: var(--color-accent-700);
  border: none;
  border-radius: var(--radius-sm);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  transition: background var(--transition-fast);
}

.retry-btn:hover {
  background: var(--color-accent-600);
}

.link-btn {
  padding: 4px 8px;
  background: transparent;
  border: none;
  color: var(--color-primary-700);
  font-size: 13px;
  font-weight: 700;
}

.link-btn:hover {
  text-decoration: underline;
}
</style>
