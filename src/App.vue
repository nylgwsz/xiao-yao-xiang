<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { isSupabaseConfigured } from './supabase'
import { useCabinet } from './composables/useCabinet'
import { useLastAction } from './composables/useLastAction'
import { useMedicines } from './composables/useMedicines'
import type { AppView, Medicine, MedicineInput } from './types'
import JoinView from './views/JoinView.vue'
import ListView from './views/ListView.vue'
import FormView from './views/FormView.vue'
import SettingsView from './views/SettingsView.vue'

const configured = isSupabaseConfigured()
const view = ref<AppView>('join')
const editing = ref<Medicine | null>(null)
const saving = ref(false)
const bootError = ref('')

const {
  cabinet,
  loading: cabinetLoading,
  error: cabinetError,
  restoreFromLocal,
  createCabinet,
  joinCabinet,
  renameCabinet,
  leaveCabinet,
} = useCabinet()

const {
  medicines,
  filtered,
  loading: medicineLoading,
  error: medicineError,
  search,
  fetchMedicines,
  startLiveQuery,
  stopLiveQuery,
  saveMedicine,
  deleteMedicine,
} = useMedicines(() => cabinet.value?.objectId)

const { displayText: lastActionText, restore: restoreLastAction, record: recordLastAction } = useLastAction()

async function enterCabinet() {
  if (cabinet.value) {
    restoreLastAction(cabinet.value.objectId)
  }
  view.value = 'list'
  await fetchMedicines()
  await startLiveQuery()
}

onMounted(async () => {
  try {
    if (restoreFromLocal() && configured) {
      await enterCabinet()
    }
  } catch (e) {
    bootError.value = e instanceof Error ? e.message : '初始化失败'
  }
})

async function onCreate(name: string) {
  await createCabinet(name)
  await enterCabinet()
}

async function onJoin(code: string) {
  await joinCabinet(code)
  await enterCabinet()
}

function openAdd() {
  editing.value = null
  view.value = 'form'
}

function openEdit(medicine: Medicine) {
  editing.value = medicine
  view.value = 'form'
}

async function onSave(input: MedicineInput, objectId?: string) {
  saving.value = true
  try {
    await saveMedicine(input, objectId)
    if (!objectId && cabinet.value) {
      recordLastAction(cabinet.value.objectId, '新增', input.name)
    }
    view.value = 'list'
    editing.value = null
  } finally {
    saving.value = false
  }
}

async function onRemove(objectId: string) {
  saving.value = true
  try {
    const name = editing.value?.name || '未命名药品'
    await deleteMedicine(objectId)
    if (cabinet.value) {
      recordLastAction(cabinet.value.objectId, '删除', name)
    }
    view.value = 'list'
    editing.value = null
  } finally {
    saving.value = false
  }
}

async function onRemoveFromList(medicine: Medicine) {
  try {
    await deleteMedicine(medicine.objectId)
    if (cabinet.value) {
      recordLastAction(cabinet.value.objectId, '删除', medicine.name)
    }
  } catch (e) {
    medicineError.value = e instanceof Error ? e.message : '删除失败'
  }
}

async function onRename(name: string) {
  await renameCabinet(name)
}

async function onLeave() {
  await stopLiveQuery()
  leaveCabinet()
  search.value = ''
  view.value = 'join'
}
</script>

<template>
  <div class="app-shell">
    <p v-if="bootError" class="banner-error">{{ bootError }}</p>

    <JoinView
      v-if="view === 'join'"
      :loading="cabinetLoading"
      :error="cabinetError"
      :configured="configured"
      @create="onCreate"
      @join="onJoin"
    />

    <ListView
      v-else-if="view === 'list' && cabinet"
      :cabinet-name="cabinet.name"
      :medicines="filtered"
      :all-medicines="medicines"
      :search="search"
      :loading="medicineLoading"
      :error="medicineError"
      :last-action-text="lastActionText"
      @update:search="search = $event"
      @refresh="fetchMedicines"
      @add="openAdd"
      @edit="openEdit"
      @remove="onRemoveFromList"
      @settings="view = 'settings'"
    />

    <FormView
      v-else-if="view === 'form' && cabinet"
      :cabinet-id="cabinet.objectId"
      :medicine="editing"
      :saving="saving"
      @cancel="view = 'list'"
      @save="onSave"
      @remove="onRemove"
    />

    <SettingsView
      v-else-if="view === 'settings' && cabinet"
      :cabinet-name="cabinet.name"
      :cabinet-code="cabinet.code"
      :saving="cabinetLoading"
      @back="view = 'list'"
      @rename="onRename"
      @leave="onLeave"
    />
  </div>
</template>
