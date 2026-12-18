<script setup>
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  LogIn,
  LoaderCircle,
  X,
  ShieldCheck,
} from 'lucide-vue-next'
</script>

<template>
  <transition name="modal" appear>
    <div class="login-modal" @click.self="$emit('close')">
      <div class="login-card" :class="`role-${role}`">
        <header class="card-head">
          <button class="close-btn" type="button" @click="$emit('close')" aria-label="Close login">
            <X :size="18" />
          </button>

          <div class="login-logo">
            <img
              src="../src/assets/logonew-removebg-preview.png"
              class="sj-logo"
              alt="SJBFWA logo"
            />
          </div>

          <h2>{{ isAdmin ? 'Administrator Login' : 'Member Login' }}</h2>
          <p>
            {{
              isAdmin ? 'Authorized officers and staff only' : 'Welcome back to the SJBFWA portal'
            }}
          </p>
        </header>

        <form class="card-body" @submit.prevent="submit">
          <p v-if="notice" class="alert alert-success form-notice" role="status" aria-live="polite">
            {{ notice }}
          </p>

          <div class="field">
            <label for="login-email">{{ isAdmin ? 'Username or email' : 'Member ID' }}</label>
            <div class="input-wrap">
              <span class="ic" aria-hidden="true"><Mail :size="17" /></span>
              <input
                id="login-email"
                v-model="form.email"
                type="text"
                name="username"
                :placeholder="
                  isAdmin ? 'Enter your email or username' : 'Enter your Member ID (e.g. SJB-001)'
                "
                autocomplete="username"
                autocapitalize="none"
                spellcheck="false"
                :maxlength="isAdmin ? 120 : 20"
                required
                autofocus
              />
            </div>
          </div>

          <div class="field">
            <label for="login-password">Password</label>
            <div class="input-wrap">
              <span class="ic" aria-hidden="true"><LockKeyhole :size="17" /></span>
              <input
                id="login-password"
                v-model="form.password"
                :type="showPass ? 'text' : 'password'"
                name="password"
                placeholder="Enter your password"
                autocomplete="current-password"
                maxlength="128"
                required
              />
              <button
                type="button"
                class="toggle-pass"
                @click="showPass = !showPass"
                :aria-label="showPass ? 'Hide password' : 'Show password'"
                :aria-pressed="showPass"
              >
                <EyeOff v-if="showPass" :size="18" />
                <Eye v-else :size="18" />
              </button>
            </div>
          </div>

          <div class="row-between">
            <label class="remember">
              <input type="checkbox" v-model="form.remember" />
              <span>Remember me</span>
            </label>
            <a href="#" class="forgot" @click.prevent>Forgot password?</a>
          </div>

          <p v-if="error" class="alert alert-error form-error" role="alert" aria-live="polite">
            {{ error }}
          </p>

          <button type="submit" class="submit-btn" :disabled="loading">
            <LoaderCircle v-if="loading" :size="17" class="spin" aria-hidden="true" />
            <LogIn v-else :size="17" aria-hidden="true" />
            {{ loading ? 'Signing in…' : 'Sign in' }}
          </button>
        </form>

        <footer class="card-foot">
          <ShieldCheck :size="14" aria-hidden="true" />
          <span>{{
            isAdmin
              ? 'Restricted area for administrators'
              : 'Use the Member ID and password provided by the administrator'
          }}</span>
        </footer>
      </div>
    </div>
  </transition>
</template>

<script>
import api from '../src/services/api'

export default {
  name: 'LoginForm',
  props: {
    role: {
      type: String,
      default: 'user',
      validator: (value) => ['user', 'admin'].includes(value),
    },
    notice: {
      type: String,
      default: '',
    },
  },
  emits: ['close', 'success'],
  data() {
    return {
      form: {
        email: '',
        password: '',
        remember: false,
      },
      showPass: false,
      loading: false,
      error: '',
    }
  },
  computed: {
    isAdmin() {
      return this.role === 'admin'
    },
  },
  methods: {
    async submit() {
      this.error = ''

      const identifier = this.form.email.trim()
      const password = this.form.password

      if (!identifier || !password) {
        this.error = 'Please enter both your username/email and password.'
        return
      }

      this.loading = true

      try {
        if (this.isAdmin) {
          const response = await api.post('/admin/login', {
            username: identifier,
            password,
          })

          const data = response.data || {}
          this.$emit('success', {
            role: 'admin',
            email: data.email,
            name: data.name,
            access_token: data.access_token,
            remember: this.form.remember,
          })
        } else {
          const response = await api.post('/member/login', {
            MemberID: identifier.toUpperCase(),
            password,
          })

          const data = response.data || {}

          if (!data.access_token) {
            throw new Error('Member login response did not include an access token')
          }

          this.$emit('success', {
            role: 'user',
            memberId: data.MemberID,
            name: data.name,
            email: data.email,
            access_token: data.access_token,
            remember: this.form.remember,
          })
        }
      } catch (error) {
        const detail = error?.response?.data?.detail
        this.error =
          typeof detail === 'string'
            ? detail
            : 'Unable to sign in. Please check your credentials and try again.'
      } finally {
        this.loading = false
      }
    },
  },
  mounted() {
    this._onKey = (event) => {
      if (event.key === 'Escape') this.$emit('close')
    }
    window.addEventListener('keydown', this._onKey)
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this._onKey)
  },
}
</script>

<style scoped>
.login-modal {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(8, 37, 23, 0.58);
  backdrop-filter: blur(4px);
}

.login-card {
  width: 100%;
  max-width: 430px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}

/* Header */
.card-head {
  position: relative;
  padding: 32px 28px 24px;
  text-align: center;
  color: #fff;
  background:
    radial-gradient(240px 140px at 90% 0%, rgba(255, 255, 255, 0.12), transparent 70%),
    linear-gradient(160deg, var(--color-primary-900), var(--color-primary-800));
}

.role-admin .card-head {
  background:
    radial-gradient(240px 140px at 90% 0%, rgba(201, 162, 39, 0.28), transparent 70%),
    linear-gradient(160deg, #0b2f1d, #3c2f0b);
}

.login-logo {
  width: 62px;
  height: 62px;
  margin: 0 auto 14px;
  padding: 3px;
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
}

.card-head h2 {
  margin: 0 0 4px;
  color: #fff;
  font-size: 23px;
}

.card-head p {
  margin: 0;
  color: #c6dccd;
  font-size: 13.5px;
}

.close-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-full);
  color: #fff;
  transition: background var(--transition-fast);
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.22);
}

/* Body */
.card-body {
  padding: 26px 28px 12px;
}

.field {
  margin-bottom: 18px;
}

.field label {
  display: block;
  margin-bottom: 7px;
  color: var(--color-text);
  font-size: 12.5px;
  font-weight: 700;
}

.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.input-wrap .ic {
  position: absolute;
  left: 13px;
  display: inline-flex;
  color: var(--color-text-subtle);
  pointer-events: none;
  transition: color var(--transition-fast);
}

.input-wrap:focus-within .ic {
  color: var(--color-primary-600);
}

.input-wrap input {
  width: 100%;
  height: 44px;
  padding: 0 44px;
  color: var(--color-text);
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  outline: none;
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast),
    background var(--transition-fast);
}

.input-wrap input::placeholder {
  color: var(--color-text-subtle);
}

.input-wrap input:hover {
  border-color: var(--color-border-strong);
}

.input-wrap input:focus {
  background: var(--color-surface);
  border-color: var(--color-primary-600);
  box-shadow: var(--focus-ring);
}

.role-admin .input-wrap input:focus {
  border-color: var(--color-accent-600);
  box-shadow: 0 0 0 3px rgba(201, 162, 39, 0.2);
}

.toggle-pass {
  position: absolute;
  right: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
}

.toggle-pass:hover {
  background: var(--color-primary-50);
  color: var(--color-primary-700);
}

.row-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 4px;
}

.remember {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-muted);
  font-size: 13px;
  cursor: pointer;
}

.remember input {
  width: 16px;
  height: 16px;
  accent-color: var(--color-primary-700);
}

.forgot {
  color: var(--color-primary-700);
  font-size: 13px;
  font-weight: 700;
}

.role-admin .forgot {
  color: var(--color-accent-700);
}

.forgot:hover {
  text-decoration: underline;
}

.form-error {
  margin-top: 12px;
}

.form-notice {
  margin-bottom: 16px;
}

.submit-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 46px;
  margin-top: 18px;
  padding: 12px;
  background: var(--color-primary-800);
  border: none;
  border-radius: var(--radius-sm);
  color: #fff;
  font-size: 14.5px;
  font-weight: 700;
  transition:
    background var(--transition-fast),
    transform var(--transition-fast);
}

.submit-btn:hover:not(:disabled) {
  background: var(--color-primary-700);
}

.submit-btn:active:not(:disabled) {
  transform: translateY(1px);
}

.submit-btn:disabled {
  opacity: 0.68;
  cursor: not-allowed;
}

.role-admin .submit-btn {
  background: var(--color-accent-700);
}

.role-admin .submit-btn:hover:not(:disabled) {
  background: var(--color-accent-600);
}

/* Footer */
.card-foot {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 14px 28px 20px;
  margin-top: 8px;
  border-top: 1px solid var(--color-border);
  color: var(--color-text-subtle);
  font-size: 12.5px;
}

/* Transition */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.22s ease;
}

.modal-enter-active .login-card,
.modal-leave-active .login-card {
  transition: transform 0.22s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .login-card,
.modal-leave-to .login-card {
  transform: translateY(16px) scale(0.97);
}

@media (max-width: 480px) {
  .login-modal {
    padding: 12px;
    align-items: flex-end;
  }

  .login-card {
    max-height: calc(100vh - 24px);
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  }

  .card-head {
    padding: 28px 20px 22px;
  }

  .card-body {
    padding: 22px 20px 10px;
  }
}
</style>
