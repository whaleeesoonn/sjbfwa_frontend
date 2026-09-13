import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '../pages/LandingPage.vue'
import Dashboard from '../pages/Dashboard.vue'
import Members from '@/pages/Members.vue'
import Finance from '@/pages/Finance.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'LandingPage',
      component: LandingPage,
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: Dashboard,
      meta: {
        requiresAuth: true
      }
    },
    {
      path: '/members',
      component: Dashboard,
      meta: {
        requiresAuth: true
      },
      children: [
        {
          path: '',
          name: 'Members',
          component: Members,
        }
      ]
    },
    {
      path: '/financial',
      component: Dashboard,
      meta: {
        requiresAuth: true
      },
      children: [
        {
          path: '',
          name: 'Financial',
          component: Finance,
        }
      ]
    },
  ],
})

// Simple auth guard: only allow /dashboard when a session exists
// (admin sessions must include a JWT access token)
router.beforeEach((to, from, next) => {
  const raw = localStorage.getItem('sjbfwa_session')
  const session = raw ? JSON.parse(raw) : null
  const hasSession = session && session.role
  const adminTokenValid = !(session && session.role === 'admin' && !session.access_token)

  if (to.meta.requiresAuth && !(hasSession && adminTokenValid)) {
    localStorage.removeItem('sjbfwa_session')
    next('/')
  } else if (to.path === '/' && hasSession && adminTokenValid) {
    // Already logged in -> straight to dashboard
    next('/dashboard')
  } else {
    next()
  }
})

export default router