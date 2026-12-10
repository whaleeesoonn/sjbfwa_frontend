import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '../pages/LandingPage.vue'
import AdminLogin from '../pages/AdminLogin.vue'
import Dashboard from '../pages/Dashboard.vue'
import Members from '@/pages/Members.vue'
import Finance from '@/pages/Finance.vue'
import { loadSession, clearSession } from '@/services/session'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'LandingPage',
      component: LandingPage,
      meta: { title: 'San Juan Baybay Fisherfolks & Workers Association' },
    },
    {
      path: '/admin/login',
      name: 'AdminLogin',
      component: AdminLogin,
      meta: { guestOnly: true, title: 'Administrator Login' },
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: Dashboard,
      meta: { requiresAuth: true, title: 'Dashboard' },
    },
    {
      path: '/members',
      component: Dashboard,
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'Members',
          component: Members,
          meta: { requiresAuth: true, roles: ['admin'], title: 'Members' },
        },
      ],
    },
    {
      path: '/financial',
      component: Dashboard,
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'Financial',
          component: Finance,
          meta: { requiresAuth: true, roles: ['admin'], title: 'Financial' },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

router.beforeEach((to) => {
  const session = loadSession()
  const isAuthenticated = Boolean(session)
  const allowedRoles = to.meta.roles

  if (to.meta.requiresAuth && !isAuthenticated) {
    clearSession()
    return { name: 'LandingPage', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && isAuthenticated) {
    return { name: 'Dashboard' }
  }

  if (isAuthenticated && Array.isArray(allowedRoles) && !allowedRoles.includes(session.role)) {
    return { name: 'Dashboard' }
  }

  if (to.name === 'LandingPage' && isAuthenticated) {
    return { name: 'Dashboard' }
  }

  return true
})

router.afterEach((to) => {
  document.title = to.meta.title
    ? `${to.meta.title} | SJBFWA`
    : 'San Juan Baybay Fisherfolks & Workers Association'
})

export default router
