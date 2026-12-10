<template>
  <div class="admin-login-page">
    <div class="admin-backdrop" aria-hidden="true">
      <span class="ring ring-one"></span>
      <span class="ring ring-two"></span>
    </div>

    <LoginForm role="admin" @close="goHome" @success="onLoginSuccess" />
  </div>
</template>

<script>
import LoginForm from '../../layout/LoginForm.vue'
import { saveSession } from '../services/session'

export default {
  name: 'AdminLogin',
  components: { LoginForm },
  mounted() {
    this._robots = document.createElement('meta')
    this._robots.setAttribute('name', 'robots')
    this._robots.setAttribute('content', 'noindex, nofollow')
    document.head.appendChild(this._robots)
  },
  beforeUnmount() {
    if (this._robots) this._robots.remove()
  },
  methods: {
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
</style>
