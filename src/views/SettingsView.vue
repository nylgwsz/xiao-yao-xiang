<script setup lang="ts">
import { ref, watch } from 'vue'
import { APP_VERSION } from '../version'

const props = defineProps<{
  cabinetName: string
  cabinetCode: string
  saving: boolean
}>()

const emit = defineEmits<{
  back: []
  rename: [name: string]
  leave: []
}>()

const name = ref(props.cabinetName)
const copied = ref(false)

watch(
  () => props.cabinetName,
  (v) => {
    name.value = v
  },
)

async function copyCode() {
  try {
    await navigator.clipboard.writeText(props.cabinetCode)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch {
    prompt('复制口令', props.cabinetCode)
  }
}

function saveName() {
  emit('rename', name.value)
}

function leave() {
  if (confirm('退出后本机将忘记该药箱，可用口令重新加入。确定退出？')) {
    emit('leave')
  }
}
</script>

<template>
  <section class="settings-page">
    <header class="topbar">
      <button type="button" class="ghost-btn" @click="emit('back')">返回</button>
      <h1>设置</h1>
      <span class="spacer" />
    </header>

    <div class="card-form stacked">
      <label>
        <span>药箱名称</span>
        <div class="inline">
          <input v-model="name" type="text" maxlength="20" />
          <button type="button" class="ghost-btn" :disabled="saving" @click="saveName">
            保存
          </button>
        </div>
      </label>

      <div class="code-box">
        <span class="label">家庭口令</span>
        <p class="code">{{ cabinetCode }}</p>
        <p class="muted">把口令发给家人，对方选择「加入药箱」即可同步</p>
        <button type="button" class="btn-primary" @click="copyCode">
          {{ copied ? '已复制' : '复制口令' }}
        </button>
      </div>

      <button type="button" class="btn-danger" @click="leave">退出药箱</button>

      <p class="app-version">版本 {{ APP_VERSION }}</p>
    </div>
  </section>
</template>
