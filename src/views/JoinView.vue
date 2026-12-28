<script setup lang="ts">
import { ref } from 'vue'
import AppLogo from '../components/AppLogo.vue'
import { APP_NAME } from '../constants'
import { APP_VERSION } from '../version'

const props = defineProps<{
  loading: boolean
  error: string
  configured: boolean
}>()

const emit = defineEmits<{
  create: [name: string]
  join: [code: string]
}>()

const mode = ref<'create' | 'join'>('create')
const name = ref('家里药箱')
const code = ref('')
const localError = ref('')

function submit() {
  localError.value = ''
  if (!props.configured) {
    localError.value = '尚未配置 Supabase，请先按 README 填写 .env'
    return
  }
  if (mode.value === 'create') {
    emit('create', name.value)
  } else {
    if (!/^\d{6}$/.test(code.value.trim())) {
      localError.value = '请输入 6 位数字口令'
      return
    }
    emit('join', code.value.trim())
  }
}
</script>

<template>
  <section class="join">
    <header class="join-hero">
      <div class="app-mark app-mark-lg">
        <AppLogo :size="52" />
        <h1 class="app-name">{{ APP_NAME }}</h1>
      </div>
      <p class="sub">家庭药品一起管 · 创建或加入药箱，家人共用一份清单</p>
    </header>

    <div class="tabs">
      <button
        type="button"
        :class="{ active: mode === 'create' }"
        @click="mode = 'create'"
      >
        创建药箱
      </button>
      <button
        type="button"
        :class="{ active: mode === 'join' }"
        @click="mode = 'join'"
      >
        加入药箱
      </button>
    </div>

    <form class="card-form" @submit.prevent="submit">
      <label v-if="mode === 'create'">
        <span>药箱名称</span>
        <input v-model="name" type="text" maxlength="20" placeholder="家里药箱" />
      </label>
      <label v-else>
        <span>6 位口令</span>
        <input
          v-model="code"
          type="text"
          inputmode="numeric"
          maxlength="6"
          placeholder="家人分享的口令"
        />
      </label>

      <p v-if="localError || error" class="error">{{ localError || error }}</p>
      <p v-if="!configured" class="hint">配置完成后刷新页面即可使用</p>

      <button class="btn-primary" type="submit" :disabled="loading || !configured">
        {{ loading ? '处理中…' : mode === 'create' ? '创建并进入' : '加入药箱' }}
      </button>
    </form>

    <p class="app-version">版本 {{ APP_VERSION }}</p>
  </section>
</template>
