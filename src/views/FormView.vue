<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { Medicine, MedicineCategory, MedicineInput } from '../types'
import { MEDICINE_CATEGORIES, MEDICINE_UNITS } from '../types'

const props = defineProps<{
  cabinetId: string
  medicine: Medicine | null
  saving: boolean
}>()

const emit = defineEmits<{
  cancel: []
  save: [input: MedicineInput, objectId?: string]
  remove: [objectId: string]
}>()

const form = reactive({
  name: '',
  spec: '',
  quantity: 1,
  unit: '盒',
  expiryDate: '',
  category: '其他' as MedicineCategory,
  location: '',
  note: '',
})

watch(
  () => props.medicine,
  (m) => {
    if (m) {
      form.name = m.name
      form.spec = m.spec
      form.quantity = m.quantity
      form.unit = m.unit
      form.expiryDate = m.expiryDate
      form.category = m.category
      form.location = m.location
      form.note = m.note
    } else {
      form.name = ''
      form.spec = ''
      form.quantity = 1
      form.unit = '盒'
      form.expiryDate = ''
      form.category = '其他'
      form.location = ''
      form.note = ''
    }
  },
  { immediate: true },
)

function submit() {
  if (!form.name.trim()) return
  const input: MedicineInput = {
    cabinetId: props.cabinetId,
    name: form.name,
    spec: form.spec,
    quantity: Number(form.quantity) || 0,
    unit: form.unit,
    expiryDate: form.expiryDate,
    category: form.category,
    location: form.location,
    note: form.note,
  }
  emit('save', input, props.medicine?.objectId)
}

function onDelete() {
  if (!props.medicine) return
  if (confirm(`确定删除「${props.medicine.name}」？`)) {
    emit('remove', props.medicine.objectId)
  }
}
</script>

<template>
  <section class="form-page">
    <header class="topbar">
      <button type="button" class="ghost-btn" @click="emit('cancel')">返回</button>
      <h1>{{ medicine ? '编辑药品' : '新增药品' }}</h1>
      <span class="spacer" />
    </header>

    <form class="card-form stacked" @submit.prevent="submit">
      <label>
        <span>药品名称 *</span>
        <input v-model="form.name" type="text" required maxlength="40" placeholder="如 布洛芬" />
      </label>
      <label>
        <span>规格</span>
        <input v-model="form.spec" type="text" maxlength="40" placeholder="如 0.5g×24" />
      </label>
      <div class="row-fields">
        <label>
          <span>数量</span>
          <input v-model.number="form.quantity" type="number" min="0" step="1" />
        </label>
        <label>
          <span>单位</span>
          <select v-model="form.unit">
            <option v-for="u in MEDICINE_UNITS" :key="u" :value="u">{{ u }}</option>
          </select>
        </label>
      </div>
      <label>
        <span>有效期</span>
        <input v-model="form.expiryDate" type="date" />
      </label>
      <label>
        <span>分类</span>
        <select v-model="form.category">
          <option v-for="c in MEDICINE_CATEGORIES" :key="c" :value="c">{{ c }}</option>
        </select>
      </label>
      <label>
        <span>存放位置</span>
        <input v-model="form.location" type="text" maxlength="40" placeholder="如 药柜上层" />
      </label>
      <label>
        <span>备注</span>
        <textarea v-model="form.note" rows="3" maxlength="200" placeholder="用法用量等" />
      </label>

      <button class="btn-primary" type="submit" :disabled="saving || !form.name.trim()">
        {{ saving ? '保存中…' : '保存' }}
      </button>
      <button
        v-if="medicine"
        type="button"
        class="btn-danger"
        :disabled="saving"
        @click="onDelete"
      >
        删除药品
      </button>
    </form>
  </section>
</template>
