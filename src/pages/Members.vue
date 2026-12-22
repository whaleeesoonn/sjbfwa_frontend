<script setup>
import {
  Users,
  UserPlus,
  IdCard,
  UserRound,
  CalendarDays,
  LockKeyhole,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Search,
  SearchX,
  CircleAlert,
  CircleCheck,
  LoaderCircle,
} from 'lucide-vue-next'
import PaginationBar from '../components/PaginationBar.vue'
</script>

<template>
  <div class="members-page">
    <div class="page-head">
      <div class="mh-icon">
        <Users :size="24" aria-hidden="true" />
      </div>
      <div>
        <h2>Members</h2>
        <p>Add new members and manage the association's member list.</p>
      </div>
    </div>

    <!-- ADD MEMBER FORM -->
    <div class="panel form-panel">
      <div class="panel-head">
        <div class="ph-title">
          <span class="p-ic"><UserPlus :size="17" aria-hidden="true" /></span>
          <div>
            <h3>Add Member</h3>
            <p>Register a new member account for the association.</p>
          </div>
        </div>
      </div>

      <form class="member-form" @submit.prevent="addMember">
        <div class="field">
          <label for="idNumber">Member ID</label>
          <div class="input-wrap">
            <IdCard class="field-ic" :size="16" aria-hidden="true" />
            <input
              id="idNumber"
              v-model.trim="form.idNumber"
              type="text"
              placeholder="e.g. SJB-0009"
              maxlength="20"
              autocomplete="off"
              spellcheck="false"
              required
            />
          </div>
        </div>

        <div class="field">
          <label for="name">Full Name</label>
          <div class="input-wrap">
            <UserRound class="field-ic" :size="16" aria-hidden="true" />
            <input
              id="name"
              v-model.trim="form.name"
              type="text"
              placeholder="e.g. Juan Dela Cruz"
              maxlength="120"
              autocomplete="name"
              required
            />
          </div>
        </div>

        <div class="field">
          <label for="dateJoined">Date Joined</label>
          <div class="input-wrap">
            <CalendarDays class="field-ic" :size="16" aria-hidden="true" />
            <input id="dateJoined" v-model="form.dateJoined" type="date" required />
          </div>
        </div>

        <div class="field">
          <label for="password">Set Password</label>
          <div class="input-wrap">
            <LockKeyhole class="field-ic" :size="16" aria-hidden="true" />
            <input
              id="password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Minimum of 6 characters"
              minlength="6"
              maxlength="128"
              autocomplete="new-password"
              required
            />
            <button
              type="button"
              class="pw-toggle"
              @click="showPassword = !showPassword"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :aria-pressed="showPassword"
            >
              <EyeOff v-if="showPassword" :size="17" />
              <Eye v-else :size="17" />
            </button>
          </div>
        </div>

        <div class="field">
          <label for="confirmPassword">Confirm Password</label>
          <div class="input-wrap">
            <LockKeyhole class="field-ic" :size="16" aria-hidden="true" />
            <input
              id="confirmPassword"
              v-model="form.confirmPassword"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Re-enter password"
              minlength="6"
              maxlength="128"
              autocomplete="new-password"
              required
            />
          </div>
        </div>

        <div class="form-actions">
          <div class="form-messages">
            <span v-if="formError" class="alert alert-error" role="alert">
              <CircleAlert :size="15" aria-hidden="true" />
              {{ formError }}
            </span>
            <span v-if="formSuccess" class="alert alert-success" role="status">
              <CircleCheck :size="15" aria-hidden="true" />
              {{ formSuccess }}
            </span>
          </div>

          <button type="submit" class="btn btn-primary submit-btn" :disabled="saving">
            <LoaderCircle v-if="saving" :size="16" class="spin" aria-hidden="true" />
            <Plus v-else :size="16" aria-hidden="true" />
            {{ saving ? 'Adding…' : 'Add Member' }}
          </button>
        </div>
      </form>
    </div>

    <!-- MEMBER LIST -->
    <div class="panel list-panel">
      <div class="list-head">
        <h3>
          All Members
          <span class="count-chip">{{ memberTotal }}</span>
        </h3>

        <div class="search-wrap">
          <Search class="search-ic" :size="16" aria-hidden="true" />
          <input
            v-model="search"
            class="search-input"
            type="search"
            maxlength="120"
            placeholder="Search by name or ID number…"
            aria-label="Search members"
            @input="queueMemberSearch"
            @keyup.enter="runMemberSearchNow"
          />
        </div>
      </div>

      <div v-if="listError" class="alert alert-error list-alert" role="alert">
        <CircleAlert :size="15" aria-hidden="true" />
        {{ listError }}
      </div>

      <div v-if="loadingMembers" class="loading-row">
        <LoaderCircle :size="18" class="spin" aria-hidden="true" />
        Loading members…
      </div>

      <div v-else-if="members.length" class="table-wrap">
        <table class="tbl">
          <thead>
            <tr>
              <th scope="col">ID Number</th>
              <th scope="col">Member</th>
              <th scope="col">Date Joined</th>
              <th scope="col">Status</th>
              <th scope="col" class="num">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="member in members" :key="member.idNumber">
              <td class="mono">{{ member.idNumber }}</td>
              <td>
                <div class="member-cell">
                  <span class="m-avatar">{{ initials(member.name) }}</span>
                  <span>{{ member.name }}</span>
                </div>
              </td>
              <td>{{ formatDate(member.dateJoined) }}</td>
              <td><span class="badge Active">Active</span></td>
              <td class="num">
                <button
                  class="remove-btn"
                  @click="removeMember(member.idNumber)"
                  :disabled="removingId === member.idNumber"
                >
                  <LoaderCircle
                    v-if="removingId === member.idNumber"
                    :size="14"
                    class="spin"
                    aria-hidden="true"
                  />
                  <Trash2 v-else :size="14" aria-hidden="true" />
                  Remove
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="empty-state" v-else-if="!loadingMembers">
        <SearchX :size="34" :stroke-width="1.6" aria-hidden="true" />
        <p v-if="search.trim()">No members match "{{ search.trim() }}".</p>
        <p v-else>No members yet. Add the first one above.</p>
      </div>

      <PaginationBar
        :page="memberPage"
        :limit="memberLimit"
        :total="memberTotal"
        :total-pages="memberTotalPages"
        :disabled="loadingMembers"
        item-label="members"
        @update:page="changeMemberPage"
        @update:limit="changeMemberLimit"
      />
    </div>
  </div>
</template>

<script>
import api from '../services/api'
import { createIdempotencyKey } from '../services/idempotency'

export default {
  name: 'Members',
  data() {
    return {
      members: [],
      memberTotal: 0,
      memberPage: 1,
      memberLimit: 10,
      memberTotalPages: 1,
      membersRequestId: 0,
      search: '',
      searchTimer: null,
      showPassword: false,
      saving: false,
      loadingMembers: false,
      removingId: '',
      pendingMemberSubmission: null,
      formError: '',
      formSuccess: '',
      listError: '',
      form: {
        idNumber: '',
        name: '',
        dateJoined: '',
        password: '',
        confirmPassword: '',
      },
    }
  },
  mounted() {
    this.loadMembers()
  },
  beforeUnmount() {
    if (this.searchTimer) {
      clearTimeout(this.searchTimer)
    }
  },
  methods: {
    initials(name) {
      if (!name) return ''
      return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase()
    },
    formatDate(date) {
      if (!date) return ''
      return new Date(date).toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    },
    async loadMembers() {
      const requestId = ++this.membersRequestId
      this.loadingMembers = true
      this.listError = ''

      try {
        const response = await api.get('/member/', {
          params: {
            page: this.memberPage,
            limit: this.memberLimit,
            search: this.search.trim(),
          },
        })

        if (requestId !== this.membersRequestId) return

        const data = response.data
        let rows = []

        if (Array.isArray(data)) {
          rows = data
          this.memberTotal = rows.length
          this.memberTotalPages = 1
        } else {
          rows = Array.isArray(data?.items) ? data.items : []
          const total = Number(data?.total) || 0
          const totalPages = Math.max(1, Number(data?.total_pages) || 1)

          if (this.memberPage > totalPages) {
            this.memberPage = totalPages
            await this.loadMembers()
            return
          }

          this.memberTotal = total
          this.memberTotalPages = totalPages
        }

        this.members = rows.map((member) => ({
          idNumber: String(member?.MemberID ?? ''),
          name: String(member?.fullname ?? ''),
          dateJoined: member?.date_joined ?? '',
        }))
      } catch {
        if (requestId !== this.membersRequestId) return
        this.members = []
        this.memberTotal = 0
        this.memberTotalPages = 1
        this.listError = 'Unable to load members. Please check your connection and try again.'
      } finally {
        if (requestId === this.membersRequestId) {
          this.loadingMembers = false
        }
      }
    },
    queueMemberSearch() {
      this.memberPage = 1

      if (this.searchTimer) {
        clearTimeout(this.searchTimer)
      }

      this.searchTimer = setTimeout(() => {
        this.searchTimer = null
        this.loadMembers()
      }, 300)
    },
    runMemberSearchNow() {
      if (this.searchTimer) {
        clearTimeout(this.searchTimer)
        this.searchTimer = null
      }

      this.memberPage = 1
      this.loadMembers()
    },
    changeMemberPage(page) {
      if (page === this.memberPage) return
      this.memberPage = page
      this.loadMembers()
    },
    changeMemberLimit(limit) {
      if (limit === this.memberLimit) return
      this.memberLimit = limit
      this.memberPage = 1
      this.loadMembers()
    },
    async addMember() {
      if (this.saving) return

      this.formError = ''
      this.formSuccess = ''

      const { idNumber, name, dateJoined, password, confirmPassword } = this.form

      if (!/^[A-Za-z0-9][A-Za-z0-9-]{2,19}$/.test(idNumber)) {
        this.formError = 'Member ID must be 3-20 characters using letters, numbers, or hyphens.'
        return
      }

      if (name.length > 120) {
        this.formError = 'Full name must not exceed 120 characters.'
        return
      }

      if (password.length < 6) {
        this.formError = 'Password must be at least 6 characters.'
        return
      }

      if (password !== confirmPassword) {
        this.formError = 'Passwords do not match.'
        return
      }

      const payload = {
        MemberID: idNumber.toUpperCase(),
        fullname: name,
        date_joined: dateJoined,
        password,
      }
      const signature = JSON.stringify(payload)

      if (
        !this.pendingMemberSubmission ||
        this.pendingMemberSubmission.signature !== signature
      ) {
        this.pendingMemberSubmission = {
          key: createIdempotencyKey(),
          signature,
        }
      }

      const idempotencyKey = this.pendingMemberSubmission.key
      this.saving = true

      try {
        const response = await api.post('/member/', payload, {
          headers: { 'Idempotency-Key': idempotencyKey },
        })

        this.pendingMemberSubmission = null

        const created = response.data || {}
        this.formSuccess = `${created.fullname || name} was added successfully.${
          created.MemberID ? ` Member ID: ${created.MemberID}` : ''
        }`

        this.form = {
          idNumber: '',
          name: '',
          dateJoined: '',
          password: '',
          confirmPassword: '',
        }
        this.showPassword = false

        await this.loadMembers()

        setTimeout(() => {
          this.formSuccess = ''
        }, 3500)
      } catch (error) {
        const detail = error?.response?.data?.detail
        this.formError =
          typeof detail === 'string' ? detail : 'Failed to add member. Please try again.'

        if (
          error?.response?.status === 409 &&
          typeof detail === 'string' &&
          detail.toLowerCase().includes('different request payload')
        ) {
          this.pendingMemberSubmission = null
        }
      } finally {
        this.saving = false
      }
    },
    async removeMember(memberId) {
      if (!memberId || this.removingId) return

      if (
        !window.confirm(
          'Are you sure you want to delete this member? Their account and financial records will be moved to the Archive for 10 days before permanent deletion.',
        )
      ) {
        return
      }

      this.formError = ''
      this.formSuccess = ''
      this.removingId = memberId

      try {
        await api.delete(`/member/${encodeURIComponent(memberId)}`)
        await this.loadMembers()

        this.formSuccess = `${memberId} was moved to the Archive. The record will be permanently deleted after 10 days.`

        setTimeout(() => {
          this.formSuccess = ''
        }, 5000)
      } catch (error) {
        const detail = error?.response?.data?.detail
        this.formError =
          typeof detail === 'string' ? detail : 'Failed to remove member. Please try again.'
      } finally {
        this.removingId = ''
      }
    },
  },
}
</script>

<style scoped>
.members-page {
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

.page-head {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 24px;
}

.page-head h2 {
  color: var(--color-primary-900);
  font-size: clamp(21px, 2.4vw, 25px);
  letter-spacing: -0.025em;
}

.page-head p {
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

.panel {
  padding: 22px;
  margin-bottom: 22px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}

.ph-title {
  display: flex;
  align-items: center;
  gap: 11px;
}

.ph-title h3 {
  color: var(--color-primary-900);
  font-size: 15.5px;
}

.ph-title p {
  margin-top: 2px;
  color: var(--color-text-muted);
  font-size: 12.5px;
}

.p-ic {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  background: var(--color-primary-50);
  border-radius: var(--radius-sm);
  color: var(--color-primary-700);
}

/* FORM */
.member-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 17px 20px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.field label {
  color: var(--color-text-muted);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.field-ic {
  position: absolute;
  left: 12px;
  color: var(--color-text-subtle);
  pointer-events: none;
}

.input-wrap input {
  width: 100%;
  height: 42px;
  padding: 0 14px 0 38px;
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  outline: none;
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast),
    background var(--transition-fast);
}

.input-wrap input:hover {
  border-color: var(--color-border-strong);
}

.input-wrap input:focus {
  background: var(--color-surface);
  border-color: var(--color-primary-600);
  box-shadow: var(--focus-ring);
}

.input-wrap input::placeholder {
  color: var(--color-text-subtle);
}

.input-wrap:has(.pw-toggle) input {
  padding-right: 42px;
}

.pw-toggle {
  position: absolute;
  right: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
}

.pw-toggle:hover {
  background: var(--color-primary-50);
  color: var(--color-primary-700);
}

.form-actions {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 14px;
  margin-top: 2px;
}

.form-messages {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-right: auto;
}

.submit-btn {
  min-height: 42px;
  padding: 10px 20px;
}

/* LIST */
.list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.list-head h3 {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--color-primary-900);
  font-size: 15.5px;
}

.count-chip {
  padding: 2px 9px;
  background: var(--color-primary-100);
  border-radius: var(--radius-full);
  color: var(--color-primary-800);
  font-size: 11px;
  font-weight: 800;
}

.search-wrap {
  position: relative;
  display: flex;
  align-items: center;
  width: 290px;
  max-width: 100%;
}

.search-ic {
  position: absolute;
  left: 12px;
  color: var(--color-text-subtle);
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 40px;
  padding: 0 13px 0 37px;
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  outline: none;
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}

.search-input:focus {
  background: var(--color-surface);
  border-color: var(--color-primary-600);
  box-shadow: var(--focus-ring);
}

.list-alert {
  margin-bottom: 14px;
}

.loading-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 10px;
  color: var(--color-text-muted);
  font-size: 13px;
}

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
  text-align: right;
}

.mono {
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.member-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.m-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  background: var(--color-primary-100);
  border-radius: 50%;
  color: var(--color-primary-800);
  font-size: 10.5px;
  font-weight: 800;
}

.badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: var(--radius-full);
  font-size: 10.5px;
  font-weight: 800;
}

.badge.Active {
  background: var(--color-success-bg);
  color: var(--color-success-700);
}

.remove-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  background: var(--color-danger-bg);
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  color: var(--color-danger-700);
  font-size: 11.5px;
  font-weight: 700;
  transition: background var(--transition-fast);
}

.remove-btn:hover:not(:disabled) {
  background: #f9d3d1;
}

.remove-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* EMPTY STATE */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 46px 20px;
  color: var(--color-text-subtle);
  text-align: center;
}

.empty-state p {
  color: var(--color-text-muted);
  font-size: 13.5px;
  font-weight: 600;
}

/* RESPONSIVE */
@media (max-width: 720px) {
  .member-form {
    grid-template-columns: 1fr;
  }

  .form-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .submit-btn {
    width: 100%;
  }

  .search-wrap {
    width: 100%;
  }

  .page-head {
    align-items: flex-start;
  }
}
</style>
