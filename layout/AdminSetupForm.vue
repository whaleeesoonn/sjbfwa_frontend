<script setup>
import {
  User,
  Mail,
  AtSign,
  LockKeyhole,
  Eye,
  EyeOff,
  LoaderCircle,
  X,
  ShieldCheck,
  UserPlus,
} from 'lucide-vue-next'
</script>

<template>
  <transition name="modal" appear>
    <div class="setup-modal" @click.self="$emit('close')">
      <div class="setup-card">
        <header class="card-head">
          <button class="close-btn" type="button" @click="$emit('close')" aria-label="Close setup">
            <X :size="18" />
          </button>

          <div class="login-logo">
            <img
              src="../src/assets/logonew-removebg-preview.png"
              class="sj-logo"
              alt="SJBFWA logo"
            />
          </div>

          <h2>Administrator Setup</h2>
          <p>Create the first administrator account for SJBFWA</p>
        </header>

        <form class="card-body" novalidate @submit.prevent="submit">
          <div class="field">
            <label for="setup-name">Admin Name</label>
            <div class="input-wrap" :class="{ 'has-error': errors.name }">
              <span class="ic" aria-hidden="true"><User :size="17" /></span>
              <input
                id="setup-name"
                v-model="form.name"
                type="text"
                name="name"
                placeholder="Enter the administrator's full name"
                autocomplete="name"
                maxlength="150"
                required
                autofocus
              />
            </div>
            <span v-if="errors.name" class="field-error">{{ errors.name }}</span>
          </div>

          <div class="field">
            <label for="setup-email">Email Address</label>
            <div class="input-wrap" :class="{ 'has-error': errors.email }">
              <span class="ic" aria-hidden="true"><Mail :size="17" /></span>
              <input
                id="setup-email"
                v-model="form.email"
                type="email"
                name="email"
                placeholder="Enter the administrator's email"
                autocomplete="email"
                autocapitalize="none"
                spellcheck="false"
                maxlength="254"
                required
              />
            </div>
            <span v-if="errors.email" class="field-error">{{ errors.email }}</span>
          </div>

          <div class="field">
            <label for="setup-username">Username</label>
            <div class="input-wrap" :class="{ 'has-error': errors.username }">
              <span class="ic" aria-hidden="true"><AtSign :size="17" /></span>
              <input
                id="setup-username"
                v-model="form.username"
                type="text"
                name="username"
                placeholder="Choose a username for signing in"
                autocomplete="username"
                autocapitalize="none"
                spellcheck="false"
                maxlength="50"
                required
              />
            </div>
            <span v-if="errors.username" class="field-error">{{ errors.username }}</span>
          </div>

          <div class="field">
            <label for="setup-password">Password</label>
            <div class="input-wrap" :class="{ 'has-error': errors.password }">
              <span class="ic" aria-hidden="true"><LockKeyhole :size="17" /></span>
              <input
                id="setup-password"
                v-model="form.password"
                :type="showPass ? 'text' : 'password'"
                name="new-password"
                placeholder="Create a password (at least 8 characters)"
                autocomplete="new-password"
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
            <span v-if="errors.password" class="field-error">{{ errors.password }}</span>
          </div>

          <div class="field">
            <label for="setup-confirm-password">Confirm Password</label>
            <div class="input-wrap" :class="{ 'has-error': errors.confirmPassword }">
              <span class="ic" aria-hidden="true"><LockKeyhole :size="17" /></span>
              <input
                id="setup-confirm-password"
                v-model="form.confirmPassword"
                :type="showConfirm ? 'text' : 'password'"
                name="confirm-password"
                placeholder="Re-enter the password"
                autocomplete="new-password"
                maxlength="128"
                required
              />
              <button
                type="button"
                class="toggle-pass"
                @click="showConfirm = !showConfirm"
                :aria-label="showConfirm ? 'Hide password' : 'Show password'"
                :aria-pressed="showConfirm"
              >
                <EyeOff v-if="showConfirm" :size="18" />
                <Eye v-else :size="18" />
              </button>
            </div>
            <span v-if="errors.confirmPassword" class="field-error">
              {{ errors.confirmPassword }}
            </span>
          </div>

          <p v-if="error" class="alert alert-error form-error" role="alert" aria-live="polite">
            {{ error }}
          </p>

          <button type="submit" class="submit-btn" :disabled="loading">
            <LoaderCircle v-if="loading" :size="17" class="spin" aria-hidden="true" />
            <UserPlus v-else :size="17" aria-hidden="true" />
            {{ loading ? 'Creating account…' : 'Create administrator account' }}
          </button>
        </form>

        <footer class="card-foot">
          <ShieldCheck :size="14" aria-hidden="true" />
          <span>This setup is available only before the first administrator exists</span>
        </footer>
      </div>
    </div>
  </transition>
</template>

<script>
import api from '../src/services/api'

const NAME_PATTERN = /^[\p{L} .'-]+$/u
const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{2,49}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function detailToMessage(detail) {
  if (typeof detail === 'string' && detail.trim()) return detail
  if (Array.isArray(detail) && detail.length) {
    const first = detail[0]
    const message = typeof first?.msg === 'string' ? first.msg : ''
    return (
      message.replace(/^Value error,\s*/i, '') ||
      'Please check the highlighted fields and try again.'
    )
  }
  return 'Unable to create the administrator account. Please try again.'
}

export default {
  name: 'AdminSetupForm',
  emits: ['close', 'success', 'exists'],
  data() {
    return {
      form: {
        name: '',
        email: '',
        username: '',
        password: '',
        confirmPassword: '',
      },
      errors: {},
      showPass: false,
      showConfirm: false,
      loading: false,
      error: '',
    }
  },
  methods: {
    validate() {
      const errors = {}
      const name = this.form.name.trim().replace(/\s+/g, ' ')
      const email = this.form.email.trim().toLowerCase()
      const username = this.form.username.trim().toLowerCase()
      const password = this.form.password
      const confirmPassword = this.form.confirmPassword

      if (name.length < 2) {
        errors.name = 'Admin name must be at least 2 characters.'
      } else if (!NAME_PATTERN.test(name)) {
        errors.name =
          'Admin name may only contain letters, spaces, periods, apostrophes, and hyphens.'
      }

      if (!email) {
        errors.email = 'Email address is required.'
      } else if (!EMAIL_PATTERN.test(email)) {
        errors.email = 'Enter a valid email address.'
      }

      if (!username) {
        errors.username = 'Username is required.'
      } else if (!USERNAME_PATTERN.test(username)) {
        errors.username =
          'Username must be 3-50 characters using letters, numbers, periods, underscores, or hyphens.'
      }

      if (password.length < 8) {
        errors.password = 'Password must be at least 8 characters.'
      } else if (!/[A-Za-z]/.test(password)) {
        errors.password = 'Password must contain at least one letter.'
      } else if (!/\d/.test(password)) {
        errors.password = 'Password must contain at least one number.'
      }

      if (!confirmPassword) {
        errors.confirmPassword = 'Please confirm the password.'
      } else if (password !== confirmPassword) {
        errors.confirmPassword = 'Passwords do not match.'
      }

      this.errors = errors
      return Object.keys(errors).length === 0
    },
    async submit() {
      this.error = ''
      if (!this.validate()) return

      this.loading = true

      try {
        await api.post('/admin/setup', {
          name: this.form.name.trim(),
          email: this.form.email.trim().toLowerCase(),
          username: this.form.username.trim().toLowerCase(),
          password: this.form.password,
          confirm_password: this.form.confirmPassword,
        })

        this.$emit('success')
      } catch (error) {
        const status = error?.response?.status
        const detail = error?.response?.data?.detail

        if (status === 409 || status === 403) {
          this.$emit(
            'exists',
            typeof detail === 'string' ? detail : '',
          )
          return
        }

        this.error = detailToMessage(detail)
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
.setup-modal {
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

.setup-card {
  width: 100%;
  max-width: 470px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}

.card-head {
  position: relative;
  padding: 30px 28px 22px;
  text-align: center;
  color: #fff;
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

.card-body {
  padding: 24px 28px 12px;
}

.field {
  margin-bottom: 15px;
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
  color: var(--color-accent-600);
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
  border-color: var(--color-accent-600);
  box-shadow: 0 0 0 3px rgba(201, 162, 39, 0.2);
}

.input-wrap.has-error input {
  border-color: var(--color-danger-600);
}

.field-error {
  display: block;
  margin-top: 6px;
  color: var(--color-danger-700);
  font-size: 12.5px;
  font-weight: 600;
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

.form-error {
  margin-top: 12px;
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
  background: var(--color-accent-700);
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
  background: var(--color-accent-600);
}

.submit-btn:active:not(:disabled) {
  transform: translateY(1px);
}

.submit-btn:disabled {
  opacity: 0.68;
  cursor: not-allowed;
}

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
  text-align: center;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.22s ease;
}

.modal-enter-active .setup-card,
.modal-leave-active .setup-card {
  transition: transform 0.22s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .setup-card,
.modal-leave-to .setup-card {
  transform: translateY(16px) scale(0.97);
}

@media (max-width: 480px) {
  .setup-modal {
    padding: 12px;
    align-items: flex-end;
  }

  .setup-card {
    max-height: calc(100vh - 24px);
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  }

  .card-head {
    padding: 26px 20px 20px;
  }

  .card-body {
    padding: 20px 20px 10px;
  }

  .card-foot {
    padding: 14px 20px 18px;
  }
}
</style>
