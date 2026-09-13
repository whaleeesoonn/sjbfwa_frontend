<template>
  <aside class="sidebar">
    <p class="side-label">Menu</p>
    <a
      v-for="item in navItems"
      :key="item.key"
      class="side-item"
      :class="{ active: activeTab === item.key }"
      @click="$emit('select', item)"
    >
      <span class="s-ic">
        <component :is="item.icon" :size="16" />
      </span>
      {{ item.label }}
    </a>
  </aside>
</template>

<script>
export default {
  name: "Sidebar",
  props: {
    navItems: {
      type: Array,
      required: true,
    },
    activeTab: {
      type: String,
      required: true,
    },
  },
  emits: ["select"],
};
</script>

<style scoped>
.sidebar {
  width: 230px;
  background: #fff;
  border-right: 1px solid var(--line);
  padding: 22px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.side-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--muted);
  margin: 0 10px 10px;
  font-weight: 700;
}
.side-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  transition: background .2s, color .2s, transform .15s;
}
.side-item:hover { background: var(--green-50); color: var(--green-700); transform: translateX(2px); }
.side-item.active { background: var(--green-900); color: #fff; box-shadow: 0 4px 12px rgba(14,61,36,.25); }
.side-item .s-ic { font-size: 16px; }

/* Admin gold theme — parent applies `role-admin` higher up in the tree.
   :global() is needed here because that class lives outside this
   component's scoped style boundary. */
:global(.role-admin) .side-item.active { background: var(--gold); box-shadow: 0 4px 12px rgba(180,140,30,.25); }

@media (max-width: 900px) {
  .sidebar { width: 100%; flex-direction: row; flex-wrap: wrap; border-right: none; border-bottom: 1px solid var(--line); }
  .side-label { display: none; }
}
</style>