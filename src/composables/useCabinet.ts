import { computed, ref } from 'vue'
import { getSupabase } from '../supabase'
import type { Cabinet } from '../types'
import { STORAGE_KEY } from '../types'

const cabinet = ref<Cabinet | null>(null)
const loading = ref(false)
const error = ref('')

type CabinetRow = {
  id: string
  code: string
  name: string
}

function toCabinet(row: CabinetRow): Cabinet {
  return {
    objectId: row.id,
    code: row.code,
    name: row.name,
  }
}

function saveLocal(c: Cabinet) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(c))
}

function clearLocal() {
  localStorage.removeItem(STORAGE_KEY)
}

function generateCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

async function findByCode(code: string): Promise<CabinetRow | null> {
  const { data, error: qError } = await getSupabase()
    .from('cabinets')
    .select('id, code, name')
    .eq('code', code)
    .maybeSingle()

  if (qError) throw qError
  return data
}

export function useCabinet() {
  const hasCabinet = computed(() => Boolean(cabinet.value))

  function restoreFromLocal(): boolean {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    try {
      const parsed = JSON.parse(raw) as Cabinet
      if (parsed?.objectId && parsed?.code) {
        cabinet.value = parsed
        return true
      }
    } catch {
      clearLocal()
    }
    return false
  }

  async function createCabinet(name: string): Promise<Cabinet> {
    loading.value = true
    error.value = ''
    try {
      let code = generateCode()
      for (let i = 0; i < 5; i++) {
        const exists = await findByCode(code)
        if (!exists) break
        code = generateCode()
      }

      const { data, error: insertError } = await getSupabase()
        .from('cabinets')
        .insert({
          code,
          name: name.trim() || '家里药箱',
        })
        .select('id, code, name')
        .single()

      if (insertError) throw insertError

      const created = toCabinet(data)
      cabinet.value = created
      saveLocal(created)
      return created
    } catch (e) {
      error.value = e instanceof Error ? e.message : '创建药箱失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function joinCabinet(code: string): Promise<Cabinet> {
    loading.value = true
    error.value = ''
    try {
      const normalized = code.trim()
      if (!/^\d{6}$/.test(normalized)) {
        throw new Error('请输入 6 位数字口令')
      }
      const row = await findByCode(normalized)
      if (!row) {
        throw new Error('未找到该药箱，请确认口令')
      }
      const joined = toCabinet(row)
      cabinet.value = joined
      saveLocal(joined)
      return joined
    } catch (e) {
      error.value = e instanceof Error ? e.message : '加入药箱失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function renameCabinet(name: string): Promise<void> {
    if (!cabinet.value) return
    loading.value = true
    error.value = ''
    try {
      const nextName = name.trim() || '家里药箱'
      const { error: updateError } = await getSupabase()
        .from('cabinets')
        .update({ name: nextName })
        .eq('id', cabinet.value.objectId)

      if (updateError) throw updateError

      const updated = { ...cabinet.value, name: nextName }
      cabinet.value = updated
      saveLocal(updated)
    } catch (e) {
      error.value = e instanceof Error ? e.message : '重命名失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  function leaveCabinet() {
    cabinet.value = null
    clearLocal()
  }

  return {
    cabinet,
    hasCabinet,
    loading,
    error,
    restoreFromLocal,
    createCabinet,
    joinCabinet,
    renameCabinet,
    leaveCabinet,
  }
}
