<script setup>
import { X } from 'lucide-vue-next'

defineProps({
  navItems: {
    type: Array,
    required: true,
  },
  activeTab: {
    type: String,
    required: true,
  },
  open: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['select', 'close'])
</script>

<template>
  <aside class="sidebar" :class="{ open }">
    <div class="side-head">
      <span>Navigation</span>
      <button
        class="side-close"
        type="button"
        @click="$emit('close')"
        aria-label="Close navigation"
      >
        <X :size="18" aria-hidden="true" />
      </button>
    </div>

    <p class="side-label">Menu</p>

    <button
      v-for="item in navItems"
      :key="item.key"
      type="button"
      class="side-item"
      :class="{ active: activeTab === item.key }"
      :aria-current="activeTab === item.key ? 'page' : undefined"
      @click="$emit('select', item)"
    >
      <span class="s-ic" aria-hidden="true">
        <component :is="item.icon" :size="18" :stroke-width="1.9" />
      </span>
      <span class="side-label-text">{{ item.label }}</span>
    </button>
  </aside>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex-shrink: 0;
  width: 244px;
  padding: 22px 14px;
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
}

.side-head {
  display: none;
}

.side-label {
  margin: 0 10px 10px;
  color: var(--color-text-subtle);
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.side-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 11px 12px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  font-size: 13.5px;
  font-weight: 600;
  text-align: left;
  transition:
    background var(--transition-fast),
    color var(--transition-fast),
    border-color var(--transition-fast);
}

.side-item:hover {
  background: var(--color-primary-50);
  color: var(--color-primary-800);
}

.side-item.active {
  background: var(--color-primary-50);
  border-color: var(--color-primary-100);
  color: var(--color-primary-800);
  font-weight: 700;
}

.side-item.active::before {
  content: '';
  position: absolute;
  top: 50%;
  left: -15px;
  width: 3px;
  height: 22px;
  background: var(--color-primary-700);
  border-radius: 0 3px 3px 0;
  transform: translateY(-50%);
}

.s-ic {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  background: var(--color-surface-subtle);
  border-radius: 7px;
  color: var(--color-text-muted);
  transition:
    background var(--transition-fast),
    color var(--transition-fast);
}

.side-item:hover .s-ic {
  background: var(--color-primary-100);
  color: var(--color-primary-700);
}

.side-item.active .s-ic {
  background: var(--color-primary-700);
  color: #fff;
}

.side-label-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Admin theme */
:global(.role-admin) .side-item.active {
  background: var(--color-accent-100);
  border-color: #f0e1b0;
  color: var(--color-accent-700);
}

:global(.role-admin) .side-item.active::before {
  background: var(--color-accent-600);
}

:global(.role-admin) .side-item.active .s-ic {
  background: var(--color-accent-600);
  color: #fff;
}

@media (max-width: 900px) {
  .sidebar {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    z-index: 90;
    width: min(84%, 300px);
    padding: 16px;
    border-right: 1px solid var(--color-border);
    box-shadow: var(--shadow-lg);
    overflow-y: auto;
    transform: translateX(-104%);
    transition: transform 0.26s ease;
  }

  .sidebar.open {
    transform: translateX(0);
  }

  .side-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 2px 4px 14px;
    margin-bottom: 10px;
    border-bottom: 1px solid var(--color-border);
    color: var(--color-primary-900);
    font-size: 14px;
    font-weight: 800;
  }

  .side-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    background: var(--color-surface-subtle);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    color: var(--color-text-muted);
  }

  .side-close:hover {
    background: var(--color-primary-50);
    color: var(--color-primary-800);
  }

  .side-label {
    display: block;
  }

  .side-item {
    padding: 12px;
    font-size: 14px;
  }
}
</style>
