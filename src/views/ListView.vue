<script setup lang="ts">
import type { Medicine } from '../types'
import { expiryStatus } from '../composables/useMedicines'

defineProps<{
  cabinetName: string
  medicines: Medicine[]
  search: string
  loading: boolean
  error: string
  syncHint: string
}>()

const emit = defineEmits<{
  'update:search': [value: string]
  refresh: []
  add: []
  edit: [medicine: Medicine]
  settings: []
}>()

function statusLabel(dateStr: string) {
  const s = expiryStatus(dateStr)
  if (s === 'expired') return '已过期'
  if (s === 'warn') return '临期'
  return ''
}
</script>

<template>
  <section class="list-page">
    <header class="topbar">
      <div>
        <p class="eyebrow">{{ cabinetName }}</p>
        <h1>药品清单</h1>
      </div>
      <button type="button" class="icon-btn" aria-label="设置" @click="emit('settings')">
        设置
      </button>
    </header>

    <div class="toolbar">
      <input
        class="search"
        type="search"
        :value="search"
        placeholder="搜索药品名 / 分类 / 位置"
        @input="emit('update:search', ($event.target as HTMLInputElement).value)"
      />
      <button type="button" class="ghost-btn" :disabled="loading" @click="emit('refresh')">
        刷新
      </button>
    </div>

    <p v-if="syncHint" class="sync-hint">{{ syncHint }}</p>
    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="loading && !medicines.length" class="muted">加载中…</p>

    <ul v-if="medicines.length" class="medicine-list">
      <li
        v-for="item in medicines"
        :key="item.objectId"
        :class="['medicine-item', `status-${expiryStatus(item.expiryDate)}`]"
        @click="emit('edit', item)"
      >
        <div class="row">
          <strong>{{ item.name }}</strong>
          <span v-if="statusLabel(item.expiryDate)" class="badge">
            {{ statusLabel(item.expiryDate) }}
          </span>
        </div>
        <div class="meta">
          <span>{{ item.quantity }}{{ item.unit }}</span>
          <span v-if="item.spec">· {{ item.spec }}</span>
          <span>· {{ item.category }}</span>
        </div>
        <div class="meta muted">
          <span v-if="item.expiryDate">有效期 {{ item.expiryDate }}</span>
          <span v-if="item.location"> · {{ item.location }}</span>
        </div>
      </li>
    </ul>

    <p v-else-if="!loading" class="empty">还没有药品，点击下方添加</p>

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

