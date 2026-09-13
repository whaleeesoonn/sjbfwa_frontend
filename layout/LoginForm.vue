<script setup>
import {Mail, Lock, Eye, EyeOff} from 'lucide-vue-next';
</script>



<template>
  <transition name="modal">
    <div class="login-modal" @click.self="$emit('close')">
      <div class="login-card" :class="`role-${role}`">
        <!-- Header -->
        <div class="card-head">
          <div class="login-logo">
            <img src="../src/assets/logonew-removebg-preview.png" class="sj-logo" alt="Logo">
          </div>
          <h2>{{ role === 'admin' ? 'Admin Login' : 'User Login' }}</h2>
          <p>{{ role === 'admin' ? 'For officers &amp; staff' : 'For registered members' }}</p>
          <button class="close-btn" @click="$emit('close')" aria-label="Close">✕</button>
        </div>

        <!-- Body -->
        <form class="card-body" @submit.prevent="submit">
          <div class="field">
            <label for="login-email">Email / Username</label>
            <div class="input-wrap">
              <span class="ic"><Mail/></span>
              <input
                id="login-email"
                v-model="form.email"
                type="text"
                placeholder="Enter your email or username"
                autocomplete="username"
                required
              >
            </div>
          </div>

          <div class="field">
            <label for="login-password">Password</label>
            <div class="input-wrap">
              <span class="ic"><Lock/></span>
              <input
                id="login-password"
                v-model="form.password"
                :type="showPass ? 'text' : 'password'"
                placeholder="Enter your password"
                autocomplete="current-password"
                required
              >
              <button
                type="button"
                class="toggle-pass"
                @click="showPass = !showPass"
                :aria-label="showPass ? 'Hide password' : 'Show password'"
              >
                <EyeOff v-if="showPass" />
                <Eye v-else />
                </button>
            </div>
          </div>

          <div class="row-between">
            <label class="remember">
              <input type="checkbox" v-model="form.remember">
              <span>Remember me</span>
            </label>
            <a href="#" class="forgot" @click.prevent>Forgot password?</a>
          </div>

          <p v-if="error" class="form-error">{{ error }}</p>

          <button type="submit" class="submit-btn" :disabled="loading">
            {{ loading ? 'Signing in…' : 'Sign In' }}
          </button>
        </form>

        <!-- Footer -->
        <div class="card-foot">
          <span>Protected area for registered members &amp; officers</span>
        </div>
      </div>
    </div>
  </transition>
</template>

<script>
import api from '../src/services/api';


export default {
  name: 'LoginForm',
  props: {
    role: {
      type: String,
      default: 'user',
      validator: (v) => ['user', 'admin'].includes(v),
    },
  },
  emits: ['close', 'success'],
  data() {
    return {
      // Built-in credentials for the frontend-only user role
      credentials: {
        user: { email: 'user@sjbfwa.org', password: 'user123' },
      },
      form: {
        email: '',
        password: '',
        remember: false,
      },
      showPass: false,
      loading: false,
      error: '',
    };
  },
  methods: {
    async submit() {
      this.error = '';
      this.loading = true;

      try {
        if (this.role === 'admin') {
          // Admin login -> validate against the FastAPI backend (JWT)
          const res = await api.post('/admin/login', {
            username: this.form.email.trim(),
            password: this.form.password,
          });

          const data = res.data;
          this.$emit('success', {
            role: 'admin',
            email: data.email,
            name: data.name,
            access_token: data.access_token,
            remember: this.form.remember,
          });
        } else {
          // User login -> frontend-only (no backend user auth yet)
          const cred = this.credentials.user;
          const emailMatch =
            this.form.email.trim().toLowerCase() === cred.email.toLowerCase() ||
            this.form.email.trim().toLowerCase() === cred.email.split('@')[0].toLowerCase();

          if (emailMatch && this.form.password === cred.password) {
            this.$emit('success', {
              role: 'user',
              email: this.form.email,
              name: 'Member User',
              remember: this.form.remember,
            });
          } else {
            this.error = 'Invalid username/email or password. Please try again.';
          }
        }

        if (!this.error) this.$emit('close');
      } catch (e) {
        const detail =
          e.response && e.response.data && e.response.data.detail
            ? e.response.data.detail
            : 'Unable to sign in. Please try again.';
        this.error = detail;
      } finally {
        this.loading = false;
      }
    },
  },
  mounted() {
    this._onKey = (e) => {
      if (e.key === 'Escape') this.$emit('close');
    };
    window.addEventListener('keydown', this._onKey);
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this._onKey);
  },
};
</script>

<style scoped>
.login-modal {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(10, 38, 23, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  backdrop-filter: blur(3px);
}

.login-card {
  width: 100%;
  max-width: 420px;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(14, 61, 36, 0.3);
  border: 1px solid var(--line);
}

/* Header */
.card-head {
  position: relative;
  text-align: center;
  padding: 34px 28px 22px;
  background: linear-gradient(160deg, var(--green-900), var(--green-700));
  color: #fff;
}
.role-admin .card-head {
  background: linear-gradient(160deg, var(--green-900), #6b4d0a);
}
.login-logo {
  width: 64px;
  height: 64px;
  margin: 0 auto 14px;
  border-radius: 50%;
  background: #fff;
  padding: 4px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}
.login-logo .sj-logo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}
.card-head h2 {
  font-size: 24px;
  margin: 0 0 4px;
  color: #fff;
}
.card-head p {
  margin: 0;
  font-size: 13.5px;
  color: #c8dccf;
}
.close-btn {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}
.close-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Body */
.card-body {
  padding: 26px 28px 10px;
}
.field {
  margin-bottom: 18px;
}
.field label {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 7px;
}
.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.input-wrap .ic {
  position: absolute;
  left: 13px;
  font-size: 15px;
  color: var(--green-700);
}
.input-wrap input {
  width: 100%;
  padding: 12px 40px 12px 40px;
  font-size: 14.5px;
  color: var(--ink);
  background: var(--green-50);
  border: 1px solid var(--line);
  border-radius: 8px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
}
.role-admin .input-wrap input:focus {
  border-color: var(--gold);
  box-shadow: 0 0 0 3px rgba(216, 169, 52, 0.18);
}
.input-wrap input:focus {
  border-color: var(--green-600);
  background: #fff;
  box-shadow: 0 0 0 3px rgba(31, 122, 69, 0.14);
}
.input-wrap input::placeholder {
  color: var(--muted);
}
.toggle-pass {
  position: absolute;
  right: 10px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 15px;
  padding: 4px;
}

.row-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}
.remember {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13.5px;
  color: var(--muted);
  cursor: pointer;
}
.remember input {
  accent-color: var(--green-700);
}
.forgot {
  font-size: 13.5px;
  color: var(--green-700);
  font-weight: 600;
}
.role-admin .forgot {
  color: var(--gold);
}
.forgot:hover {
  text-decoration: underline;
}

.form-error {
  background: #fdecec;
  color: #b3261e;
  border: 1px solid #f5c6c6;
  border-radius: 8px;
  padding: 9px 12px;
  font-size: 13px;
  margin: 10px 0 0;
}

.submit-btn {
  width: 100%;
  margin-top: 18px;
  padding: 13px;
  border: none;
  border-radius: 8px;
  background: var(--green-900);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s, transform 0.15s;
}
.submit-btn:hover {
  background: var(--green-700);
}
.submit-btn:active {
  transform: translateY(1px);
}
.submit-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}
.role-admin .submit-btn {
  background: var(--gold);
  color: #fff;
}
.role-admin .submit-btn:hover {
  background: #c5962b;
}

/* Footer */
.card-foot {
  text-align: center;
  padding: 14px 28px 22px;
  font-size: 13.5px;
  color: var(--muted);
  border-top: 1px solid var(--line);
  margin-top: 8px;
}

/* Transition */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease;
}
.modal-enter-active .login-card,
.modal-leave-active .login-card {
  transition: transform 0.25s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .login-card,
.modal-leave-to .login-card {
  transform: translateY(18px) scale(0.97);
}
</style>
