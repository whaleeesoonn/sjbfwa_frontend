<template>
  <div class="members-page">
    <div class="page-head">
      <div>
        <h2>Members</h2>
        <p>Add new members and manage the association's member list</p>
      </div>
    </div>

    <!-- ADD MEMBER FORM -->
    <div class="panel form-panel">
      <h3>Add Member</h3>
      <form class="member-form" @submit.prevent="addMember">
        <div class="field">
          <label for="idNumber">ID Number</label>
          <input
            id="idNumber"
            v-model.trim="form.idNumber"
            type="text"
            placeholder="e.g. SJB-0009"
            required
          />
        </div>

        <div class="field">
          <label for="name">Full Name</label>
          <input
            id="name"
            v-model.trim="form.name"
            type="text"
            placeholder="e.g. Juan Dela Cruz"
            required
          />
        </div>

        <div class="field">
          <label for="dateJoined">Date Joined</label>
          <input
            id="dateJoined"
            v-model="form.dateJoined"
            type="date"
            required
          />
        </div>

        <div class="field">
          <label for="password">Set Password</label>
          <div class="password-wrap">
            <input
              id="password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Min. 6 characters"
              minlength="6"
              required
            />
            <button type="button" class="pw-toggle" @click="showPassword = !showPassword">
              {{ showPassword ? 'Hide' : 'Show' }}
            </button>
          </div>
        </div>

        <div class="field">
          <label for="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            v-model="form.confirmPassword"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Re-enter password"
            minlength="6"
            required
          />
        </div>

        <div class="form-actions">
          <span class="form-error" v-if="formError">{{ formError }}</span>
          <span class="form-success" v-if="formSuccess">{{ formSuccess }}</span>
          <button type="submit" class="submit-btn">+ Add Member</button>
        </div>
      </form>
    </div>

    <!-- MEMBER LIST -->
    <div class="panel list-panel">
      <div class="list-head">
        <h3>All Members <span class="count-chip">{{ filteredMembers.length }}</span></h3>
        <input
          v-model="search"
          class="search-input"
          type="text"
          placeholder="Search by name or ID number..."
        />
      </div>

      <table class="tbl" v-if="filteredMembers.length">
        <thead>
          <tr>
            <th>ID Number</th>
            <th>Member</th>
            <th>Date Joined</th>
            <th>Status</th>
            <th class="num">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="m in filteredMembers" :key="m.idNumber">
            <td class="mono">{{ m.idNumber }}</td>
            <td>
              <div class="member-cell">
                <span class="m-avatar">{{ initials(m.name) }}</span>
                <span>{{ m.name }}</span>
              </div>
            </td>
            <td>{{ formatDate(m.dateJoined) }}</td>
            <td><span class="badge Active">Active</span></td>
            <td class="num">
              <button class="remove-btn" @click="removeMember(m.idNumber)">Remove</button>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="empty-state" v-else>
        <span class="empty-ic">🔍</span>
        <p v-if="search">No members match "{{ search }}".</p>
        <p v-else>No members yet. Add the first one above.</p>
      </div>
    </div>
  </div>
</template>

<script>
const STORAGE_KEY = "sjbfwa_members";
import api from "../services/api";
import { User } from "lucide-vue-next";

export default {
  name: "Members",
  data() {
    return {
      currentUser: { name: "Admin Officer", email: "admin@sjbfwa.org" },
      members: [],
      search: "",
      showPassword: false,
      formError: "",
      formSuccess: "",
      form: {
        idNumber: "",
        name: "",
        dateJoined: "",
        password: "",
        confirmPassword: "",
      },
    };
  },
  mounted() {
    this.loadMembers();
  },
  computed: {
    filteredMembers() {
      const q = this.search.trim().toLowerCase();
      if (!q) return this.members;
      return this.members.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.idNumber.toLowerCase().includes(q)
      );
    },
  },

  methods: {
    logout() {
      localStorage.removeItem("sjbfwa_session");
      this.$router.push("/");
    },

    initials(name) {
      if (!name) return "";

      return name
        .split(" ")
        .map(word => word[0])
        .join("")
        .substring(0, 2)
        .toUpperCase();
    },

    formatDate(date) {
      if (!date) return "";

      return new Date(date).toLocaleDateString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });
    },

    async loadMembers() {
      try {
        const response = await api.get("/member/");

        this.members = response.data.map((member) => ({
          idNumber: member.MemberID,
          name: member.fullname,
          dateJoined: member.date_joined,
        }));

        console.log("Members loaded:", this.members);

      } catch (error) {
        console.error("LOAD MEMBERS ERROR:", error);
        console.error("STATUS:", error.response?.status);
        console.error("DATA:", error.response?.data);

        this.formError = "Cannot connect to the server.";
      }
    },

    async addMember() {
      this.formError = "";
      this.formSuccess = "";

      const {
        name,
        dateJoined,
        password,
        confirmPassword
      } = this.form;

      if (password.length < 6) {
        this.formError = "Password must be at least 6 characters.";
        return;
      }

      if (password !== confirmPassword) {
        this.formError = "Passwords do not match.";
        return;
      }

      try {
        const response = await api.post("/member/", {
          fullname: name,
          date_joined: dateJoined,
          password: password
        });

        this.formSuccess =
          `${response.data.fullname} was added successfully. Member ID: ${response.data.MemberID}`;

        this.form = {
          idNumber: "",
          name: "",
          dateJoined: "",
          password: "",
          confirmPassword: ""
        };

        this.showPassword = false;

        // Reload members from PostgreSQL
        await this.loadMembers();

        setTimeout(() => {
          this.formSuccess = "";
        }, 3000);

      } catch (error) {
        console.error("FULL ERROR:", error);
        console.error("STATUS:", error.response?.status);
        console.error("DATA:", error.response?.data);

        if (error.response) {
          this.formError =
            error.response.data.detail || "Failed to add member.";
        } else {
          this.formError = "Cannot connect to the server.";
        }
      }
    },
    async removeMember(memberId) {
      if (!confirm(`Are you sure you want to remove member ${memberId}?`)) {
        return;
      }

      try {
        await api.delete(`/member/${memberId}`);

        // Reload the list from PostgreSQL
        await this.loadMembers();

        this.formSuccess = "Member removed successfully.";

        setTimeout(() => {
          this.formSuccess = "";
        }, 3000);

      } catch (error) {
        console.error("REMOVE MEMBER ERROR:", error);
        console.error("STATUS:", error.response?.status);
        console.error("DATA:", error.response?.data);

        if (error.response) {
          this.formError =
            error.response.data.detail || "Failed to remove member.";
        } else {
          this.formError = "Cannot connect to the server.";
        }
      }
    }
  }
}
</script>

<style scoped>
.members-page { animation: fadeIn .3s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }

.page-head { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
.page-head h2 { font-size: 26px; color: var(--green-900); letter-spacing: -.2px; }
.page-head p { color: var(--muted); margin-top: 4px; font-size: 14.5px; }
.mh-icon { width: 52px; height: 52px; border-radius: 12px; background: #fbf1dc; color: var(--gold); display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0; }

.panel { background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 24px; box-shadow: 0 2px 10px rgba(14,61,36,.04); margin-bottom: 24px; }
.panel h3 { font-size: 16px; color: var(--green-900); margin-bottom: 18px; }

/* FORM */
.member-form { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px 20px; }
.field { display: flex; flex-direction: column; gap: 6px; }
.field label { font-size: 12.5px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: .4px; }
.field input {
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 10px 13px;
  font-size: 14px;
  outline: none;
  transition: border-color .15s, box-shadow .15s;
  font-family: inherit;
}
.field input:focus { border-color: var(--green-700); box-shadow: 0 0 0 3px rgba(14,61,36,.08); }
.password-wrap { position: relative; display: flex; align-items: center; }
.password-wrap input { flex: 1; padding-right: 58px; }
.pw-toggle {
  position: absolute;
  right: 8px;
  background: var(--green-50);
  border: none;
  color: var(--green-700);
  font-size: 11.5px;
  font-weight: 700;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
}
.pw-toggle:hover { background: var(--green-100); }

.form-actions {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 14px;
  margin-top: 4px;
}
.form-error { color: #b3261e; font-size: 13px; font-weight: 600; margin-right: auto; }
.form-success { color: var(--green-700); font-size: 13px; font-weight: 600; margin-right: auto; }
.submit-btn {
  background: var(--green-900);
  color: #fff;
  border: none;
  padding: 11px 22px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 13.5px;
  cursor: pointer;
  transition: background .18s, transform .15s;
}
.submit-btn:hover { background: #0e3d24; transform: translateY(-1px); }

/* LIST */
.list-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 18px; flex-wrap: wrap; }
.list-head h3 { display: flex; align-items: center; gap: 10px; margin-bottom: 0; }
.count-chip {
  background: var(--green-100);
  color: var(--green-800);
  font-size: 11.5px;
  font-weight: 800;
  padding: 2px 9px;
  border-radius: 999px;
}
.search-input {
  width: 280px;
  max-width: 100%;
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: 8px;
  font-size: 13.5px;
  outline: none;
  transition: border-color .15s, box-shadow .15s;
}
.search-input:focus { border-color: var(--green-700); box-shadow: 0 0 0 3px rgba(14,61,36,.08); }

.tbl { width: 100%; border-collapse: collapse; font-size: 13.5px; }
.tbl thead th { text-align: left; font-size: 11.5px; text-transform: uppercase; letter-spacing: .5px; color: var(--muted); padding: 10px 12px; border-bottom: 1px solid var(--line); }
.tbl tbody td { padding: 12px; border-bottom: 1px solid var(--line); color: var(--ink); }
.tbl tbody tr { transition: background .12s; }
.tbl tbody tr:hover { background: var(--green-50); }
.tbl tbody tr:last-child td { border-bottom: none; }
.tbl .num { text-align: right; }
.mono { font-variant-numeric: tabular-nums; font-family: 'Consolas', monospace; color: var(--muted); }

.member-cell { display: flex; align-items: center; gap: 10px; }
.m-avatar {
  width: 30px; height: 30px; border-radius: 50%;
  background: var(--green-100); color: var(--green-800);
  display: flex; align-items: center; justify-content: center;
  font-size: 11.5px; font-weight: 800; flex-shrink: 0;
}

.badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; }
.badge.Active { background: var(--green-100); color: var(--green-700); }

.remove-btn {
  background: #fdecec;
  color: #b3261e;
  border: none;
  padding: 7px 13px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: background .15s;
}
.remove-btn:hover { background: #f9d3d1; }

/* EMPTY STATE */
.empty-state { text-align: center; padding: 40px 20px; color: var(--muted); }
.empty-ic { font-size: 32px; display: block; margin-bottom: 10px; }

/* RESPONSIVE */
@media (max-width: 720px) {
  .member-form { grid-template-columns: 1fr; }
}
</style>