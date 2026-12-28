<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { isSupabaseConfigured } from './supabase'
import { useCabinet } from './composables/useCabinet'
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
  filtered,
  loading: medicineLoading,
  error: medicineError,
  search,
  syncHint,
  fetchMedicines,
  startLiveQuery,
  stopLiveQuery,
  saveMedicine,
  deleteMedicine,
} = useMedicines(() => cabinet.value?.objectId)

async function enterCabinet() {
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
    view.value = 'list'
    editing.value = null
  } finally {
    saving.value = false
  }
}

async function onRemove(objectId: string) {
  saving.value = true
  try {
    await deleteMedicine(objectId)
    view.value = 'list'
    editing.value = null
  } finally {
    saving.value = false
  }
}

async function onRemoveFromList(medicine: Medicine) {
  try {
    await deleteMedicine(medicine.objectId)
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
      :search="search"
      :loading="medicineLoading"
      :error="medicineError"
      :sync-hint="syncHint"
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
