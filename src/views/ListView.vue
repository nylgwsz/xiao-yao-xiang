<script setup lang="ts">
import { computed } from 'vue'
import ActionMarquee from '../components/ActionMarquee.vue'
import AppLogo from '../components/AppLogo.vue'
import { APP_NAME } from '../constants'
import type { Medicine } from '../types'
import { daysUntil, expiryStatus } from '../composables/useMedicines'

const props = defineProps<{
  cabinetName: string
  medicines: Medicine[]
  allMedicines: Medicine[]
  search: string
  loading: boolean
  error: string
  lastActionText: string
}>()

const emit = defineEmits<{
  'update:search': [value: string]
  refresh: []
  add: []
  edit: [medicine: Medicine]
  remove: [medicine: Medicine]
  settings: []
}>()

const totalCount = computed(() => props.allMedicines.length)
const adultCount = computed(() => props.allMedicines.filter((m) => m.category === '成人').length)
const childCount = computed(() => props.allMedicines.filter((m) => m.category === '儿童').length)
const expiredCount = computed(
  () => props.allMedicines.filter((m) => expiryStatus(m.expiryDate) === 'expired').length,
)

const expiredTickerParts = computed(() =>
  props.allMedicines
    .filter((m) => expiryStatus(m.expiryDate) === 'expired')
    .map((m) => {
      const days = daysUntil(m.expiryDate)
      const overdue = days === null ? 0 : Math.max(0, -days)
      return `「${m.name}」已过期${overdue}天，请尽快清理过期药品。`
    }),
)

const tickerText = computed(() => {
  const parts = [...expiredTickerParts.value]
  if (props.lastActionText) {
    parts.push(props.lastActionText)
  }
  return parts.join('　　')
})

/** 列表或操作记录变化时强制重建滚动，避免仍播旧内容 */
const tickerKey = computed(() => {
  const medSig = props.allMedicines
    .map((m) => `${m.objectId}:${m.name}:${m.expiryDate}`)
    .join('|')
  return `${medSig}::${props.lastActionText}`
})

function statusLabel(dateStr: string) {
  const s = expiryStatus(dateStr)
  if (s === 'expired') return '过期'
  if (s === 'warn') return '临期'
  if (s === 'ok') return '正常'
  return ''
}

function expiryTag(dateStr: string) {
  if (!dateStr) return '未填有效期'
  const label = statusLabel(dateStr)
  return label ? `${label} ${dateStr}` : dateStr
}

function onDelete(item: Medicine, event: Event) {
  event.stopPropagation()
  if (confirm(`确定删除「${item.name}」？`)) {
    emit('remove', item)
  }
}
</script>

<template>
  <section class="list-page">
    <header class="list-hero">
      <div class="list-hero-top">
        <div class="app-mark">
          <AppLogo :size="40" />
          <h1 class="app-name">{{ APP_NAME }}</h1>
        </div>
        <button type="button" class="settings-btn" aria-label="设置" @click="emit('settings')">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
            />
            <path
              d="M19.4 13a7.8 7.8 0 0 0 .1-2l2-1.2-2-3.4-2.3.7a7.6 7.6 0 0 0-1.7-1L15 4h-4l-.5 2.1a7.6 7.6 0 0 0-1.7 1L6.5 6.4l-2 3.4 2 1.2a7.8 7.8 0 0 0 0 2l-2 1.2 2 3.4 2.3-.7a7.6 7.6 0 0 0 1.7 1L11 20h4l.5-2.1a7.6 7.6 0 0 0 1.7-1l2.3.7 2-3.4-2-1.2Z"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>
      <div class="cabinet-chip">
        <div class="cabinet-chip-head">
          <span class="cabinet-chip-label">当前药箱</span>
          <span class="cabinet-chip-name">{{ cabinetName }}</span>
        </div>
        <p class="cabinet-chip-stats">
          共 {{ totalCount }} 种 · 成人 {{ adultCount }} · 儿童 {{ childCount }}
          <template v-if="expiredCount"> · 过期 {{ expiredCount }}</template>
        </p>
      </div>
    </header>

    <section class="list-panel">
      <div class="search-bar">
        <svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8" />
          <path d="M16.5 16.5 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
        <input
          class="search-input"
          type="search"
          :value="search"
          placeholder="搜索药品名、分类或位置"
          @input="emit('update:search', ($event.target as HTMLInputElement).value)"
        />
        <button
          type="button"
          class="refresh-btn"
          :disabled="loading"
          :aria-busy="loading"
          aria-label="刷新列表"
          @click="emit('refresh')"
        >
          <svg :class="{ spinning: loading }" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M20 12a8 8 0 1 1-2.3-5.7"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
            <path
              d="M20 4v5h-5"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>

      <div v-if="tickerText" class="action-ticker" aria-label="药箱提醒">
        <svg class="action-horn" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M4 9.5v5h2.8L12 18.2V5.8L6.8 9.5H4Z"
            fill="currentColor"
          />
          <path
            d="M15.2 8.2a3.6 3.6 0 0 1 0 7.6"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
          />
          <path
            d="M17.4 6a6.2 6.2 0 0 1 0 12"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
          />
        </svg>
        <ActionMarquee :key="tickerKey" :text="tickerText" />
      </div>
      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="loading && !medicines.length" class="muted panel-status">加载中…</p>

      <ul v-if="medicines.length" class="medicine-list">
        <li
          v-for="item in medicines"
          :key="item.objectId"
          :class="['medicine-item', `status-${expiryStatus(item.expiryDate)}`]"
          @click="emit('edit', item)"
        >
          <div class="item-main">
            <strong class="item-name">{{ item.name }}</strong>
            <div class="tag-row">
              <span class="tag">{{ item.quantity }}{{ item.unit }}</span>
              <span class="tag">{{ item.category }}</span>
              <span v-if="item.spec" class="tag">{{ item.spec }}</span>
              <span v-if="item.location" class="tag">{{ item.location }}</span>
              <span
                :class="[
                  'tag',
                  'tag-expiry',
                  'tag-status',
                  expiryStatus(item.expiryDate) === 'expired'
                    ? 'tag-expired'
                    : expiryStatus(item.expiryDate) === 'warn'
                      ? 'tag-warn'
                      : 'tag-expiry-ok',
                ]"
              >
                {{ expiryTag(item.expiryDate) }}
              </span>
            </div>
          </div>
          <button
            type="button"
            class="item-delete"
            aria-label="删除药品"
            @click="onDelete(item, $event)"
          >
            删除
          </button>
        </li>
      </ul>

      <p v-else-if="!loading" class="empty">还没有药品，点击下方添加</p>
    </section>

    <button type="button" class="fab" aria-label="添加药品" @click="emit('add')">
      <svg class="fab-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 5v14M5 12h14"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
        />
      </svg>
      <span class="fab-label">添加</span>
    </button>
  </section>
</template>
