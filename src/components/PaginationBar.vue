<script setup>
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = defineProps({
  page: {
    type: Number,
    required: true,
  },
  limit: {
    type: Number,
    required: true,
  },
  total: {
    type: Number,
    required: true,
  },
  totalPages: {
    type: Number,
    required: true,
  },
  pageSizeOptions: {
    type: Array,
    default: () => [10, 20, 50],
  },
  itemLabel: {
    type: String,
    default: 'records',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:page', 'update:limit'])

const safeTotalPages = computed(() => Math.max(1, Number(props.totalPages) || 1))
const safePage = computed(() =>
  Math.min(Math.max(1, Number(props.page) || 1), safeTotalPages.value),
)
const rangeStart = computed(() =>
  props.total === 0 ? 0 : (safePage.value - 1) * props.limit + 1,
)
const rangeEnd = computed(() =>
  props.total === 0 ? 0 : Math.min(safePage.value * props.limit, props.total),
)

const pageItems = computed(() => {
  const total = safeTotalPages.value
  const current = safePage.value

  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const items = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) items.push('ellipsis')
  for (let value = start; value <= end; value += 1) items.push(value)
  if (end < total - 1) items.push('ellipsis')
  items.push(total)

  return items
})

function goTo(target) {
  if (props.disabled) return
  const nextPage = Math.min(Math.max(1, target), safeTotalPages.value)
  if (nextPage === safePage.value) return
  emit('update:page', nextPage)
}

function onLimitChange(event) {
  if (props.disabled) return
  const nextLimit = Number(event.target.value)
  if (!Number.isFinite(nextLimit) || nextLimit === props.limit) return
  emit('update:limit', nextLimit)
}
</script>

<template>
  <div class="pagination-bar">
    <p class="pagination-summary">
      <template v-if="total === 0">
        Showing <b>0</b> of <b>0</b> {{ itemLabel }}
      </template>
      <template v-else>
        Showing <b>{{ rangeStart }}–{{ rangeEnd }}</b> of <b>{{ total }}</b> {{ itemLabel }}
      </template>
    </p>

    <div class="pagination-controls">
      <label class="pagination-size">
        <span>Rows per page</span>
        <select
          :value="limit"
          :disabled="disabled"
          aria-label="Rows per page"
          @change="onLimitChange"
        >
          <option v-for="size in pageSizeOptions" :key="size" :value="size">
            {{ size }}
          </option>
        </select>
      </label>

      <nav class="pagination-pages" aria-label="Pagination">
        <button
          type="button"
          class="pager-btn"
          :disabled="disabled || safePage <= 1"
          aria-label="Previous page"
          @click="goTo(safePage - 1)"
        >
          <ChevronLeft :size="16" aria-hidden="true" />
          <span class="pager-label">Previous</span>
        </button>

        <template v-for="(item, index) in pageItems" :key="`${item}-${index}`">
          <span v-if="item === 'ellipsis'" class="pager-ellipsis" aria-hidden="true">…</span>
          <button
            v-else
            type="button"
            class="pager-btn pager-number"
            :class="{ active: item === safePage }"
            :aria-current="item === safePage ? 'page' : undefined"
            :disabled="disabled"
            @click="goTo(item)"
          >
            {{ item }}
          </button>
        </template>

        <button
          type="button"
          class="pager-btn"
          :disabled="disabled || safePage >= safeTotalPages"
          aria-label="Next page"
          @click="goTo(safePage + 1)"
        >
          <span class="pager-label">Next</span>
          <ChevronRight :size="16" aria-hidden="true" />
        </button>
      </nav>
    </div>
  </div>
</template>

<style scoped>
.pagination-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--color-border);
}

.pagination-summary {
  color: var(--color-text-muted);
  font-size: 12.5px;
}

.pagination-summary b {
  color: var(--color-primary-900);
  font-weight: 800;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.pagination-size {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-muted);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.pagination-size select {
  height: 34px;
  padding: 0 28px 0 10px;
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text);
  font-size: 12.5px;
  font-weight: 700;
  outline: none;
  cursor: pointer;
}

.pagination-size select:focus {
  border-color: var(--color-primary-600);
  box-shadow: var(--focus-ring);
}

.pagination-size select:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.pagination-pages {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}

.pager-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 34px;
  height: 34px;
  padding: 0 10px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  font-size: 12px;
  font-weight: 700;
  transition:
    background var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast);
}

.pager-btn:hover:not(:disabled) {
  background: var(--color-primary-50);
  border-color: var(--color-primary-200);
  color: var(--color-primary-800);
}

.pager-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.pager-number {
  padding: 0 8px;
}

.pager-number.active {
  background: var(--color-primary-900);
  border-color: var(--color-primary-900);
  color: #fff;
}

.pager-number.active:hover:not(:disabled) {
  background: var(--color-primary-900);
  border-color: var(--color-primary-900);
  color: #fff;
}

.pager-ellipsis {
  padding: 0 2px;
  color: var(--color-text-subtle);
  font-size: 12px;
  font-weight: 700;
}

@media (max-width: 640px) {
  .pagination-bar {
    align-items: stretch;
  }

  .pagination-controls {
    justify-content: space-between;
    width: 100%;
  }

  .pager-label {
    display: none;
  }

  .pager-btn {
    padding: 0 8px;
  }
}
</style>
