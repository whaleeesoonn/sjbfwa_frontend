<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Chart } from 'chart.js/auto'
import { ChartNoAxesCombined } from 'lucide-vue-next'

const props = defineProps({
  title: { type: String, required: true },
  kind: { type: String, default: 'savings' },
  records: { type: Array, default: () => [] },
})

const chartRef = ref(null)
let chart = null

const series = computed(() => {
  const buckets = new Map()

  for (const record of props.records) {
    const rawDate = String(record?.date ?? '').slice(0, 10)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) continue

    const amount = Math.abs(Number(record?.amount) || 0)
    if (!amount) continue

    const type = String(record?.type ?? '')
    const bucket = buckets.get(rawDate) || { first: 0, second: 0 }

    if (props.kind === 'savings') {
      if (type === 'Deposit') bucket.first += amount
      else if (type === 'Withdrawal') bucket.second += amount
    } else {
      if (type === 'New Loan') bucket.first += amount
      else if (type === 'Payment') bucket.second += amount
    }

    buckets.set(rawDate, bucket)
  }

  const dates = [...buckets.keys()].sort()
  const labels = dates.map((iso) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
  )

  return {
    labels,
    first: dates.map((iso) => buckets.get(iso).first),
    second: dates.map((iso) => buckets.get(iso).second),
  }
})

const totals = computed(() => ({
  first: series.value.first.reduce((sum, value) => sum + value, 0),
  second: series.value.second.reduce((sum, value) => sum + value, 0),
}))

const labels = computed(() =>
  props.kind === 'savings'
    ? { first: 'Deposits', second: 'Withdrawals', firstColor: '#17673c', secondColor: '#b42318' }
    : { first: 'New Loans', second: 'Loan Payments', firstColor: '#17673c', secondColor: '#c9a227' },
)

const hasData = computed(() => series.value.labels.length > 0)

function fmt(value) {
  return (
    '₱' +
    (Number(value) || 0).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  )
}

function destroyChart() {
  if (chart) {
    chart.destroy()
    chart = null
  }
}

function renderChart() {
  destroyChart()
  if (!hasData.value || !chartRef.value) return

  const context = chartRef.value.getContext('2d')
  if (!context) return

  chart = new Chart(context, {
    type: 'bar',
    data: {
      labels: series.value.labels,
      datasets: [
        {
          label: labels.value.first,
          data: series.value.first,
          backgroundColor: labels.value.firstColor,
          borderRadius: 4,
          maxBarThickness: 34,
        },
        {
          label: labels.value.second,
          data: series.value.second,
          backgroundColor: labels.value.secondColor,
          borderRadius: 4,
          maxBarThickness: 34,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: '#56685c',
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 9,
            padding: 16,
            font: { size: 12, weight: '600' },
          },
        },
        tooltip: {
          callbacks: {
            label: (item) => `${item.dataset.label}: ${fmt(item.parsed.y)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: '#7c8c82',
            font: { size: 11 },
            maxRotation: 45,
            minRotation: 0,
            autoSkip: true,
            maxTicksLimit: 8,
          },
          border: { color: '#e3e9e5' },
        },
        y: {
          beginAtZero: true,
          grid: { color: '#eef2ef' },
          border: { display: false },
          ticks: {
            color: '#7c8c82',
            font: { size: 11 },
            callback: (value) => `₱${Number(value).toLocaleString('en-PH')}`,
          },
        },
      },
    },
  })
}

watch(
  () => props.records,
  async () => {
    await nextTick()
    renderChart()
  },
  { deep: true },
)

watch(
  () => props.kind,
  async () => {
    await nextTick()
    renderChart()
  },
)

onMounted(() => {
  nextTick(renderChart)
})

onBeforeUnmount(destroyChart)
</script>

<template>
  <div class="chart-card">
    <div class="chart-head">
      <div>
        <h3>{{ title }}</h3>
        <p>Transaction dates and amounts from the database</p>
      </div>

      <div v-if="hasData" class="chart-totals">
        <span class="chart-total">
          <i :style="{ background: labels.firstColor }"></i>
          {{ labels.first }}: <b>{{ fmt(totals.first) }}</b>
        </span>
        <span class="chart-total">
          <i :style="{ background: labels.secondColor }"></i>
          {{ labels.second }}: <b>{{ fmt(totals.second) }}</b>
        </span>
      </div>
    </div>

    <div v-if="hasData" class="chart-canvas">
      <canvas ref="chartRef" role="img" :aria-label="`${title} chart`"></canvas>
    </div>

    <div v-else class="chart-empty">
      <ChartNoAxesCombined :size="34" :stroke-width="1.6" aria-hidden="true" />
      <p>No {{ kind === 'savings' ? 'savings' : 'loan' }} transactions yet.</p>
      <span>Transactions posted in the Financial module will appear here.</span>
    </div>
  </div>
</template>

<style scoped>
.chart-card {
  padding: 20px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
  min-width: 0;
}

.chart-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.chart-head h3 {
  color: var(--color-primary-900);
  font-size: 15px;
}

.chart-head p {
  margin-top: 3px;
  color: var(--color-text-muted);
  font-size: 12px;
}

.chart-totals {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
}

.chart-total {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--color-text-muted);
  font-size: 11.5px;
  font-weight: 600;
}

.chart-total i {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.chart-total b {
  color: var(--color-primary-950);
  font-variant-numeric: tabular-nums;
}

.chart-canvas {
  position: relative;
  height: 300px;
}

.chart-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 260px;
  padding: 24px;
  color: var(--color-text-subtle);
  text-align: center;
  background: var(--color-surface-subtle);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-sm);
}

.chart-empty p {
  color: var(--color-text-muted);
  font-size: 13px;
  font-weight: 700;
}

.chart-empty span {
  font-size: 12px;
}

@media (max-width: 640px) {
  .chart-canvas {
    height: 260px;
  }
}
</style>
