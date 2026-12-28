import { computed, onUnmounted, ref } from 'vue'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { getSupabase } from '../supabase'
import type { Medicine, MedicineInput } from '../types'
import { EXPIRY_WARN_DAYS } from '../types'

type MedicineRow = {
  id: string
  cabinet_id: string
  name: string
  spec: string | null
  quantity: number
  unit: string
  expiry_date: string | null
  category: string
  location: string | null
  note: string | null
  updated_at: string | null
}

function toMedicine(row: MedicineRow): Medicine {
  return {
    objectId: row.id,
    cabinetId: row.cabinet_id,
    name: row.name || '',
    spec: row.spec || '',
    quantity: Number(row.quantity ?? 0),
    unit: row.unit || '盒',
    expiryDate: row.expiry_date ? row.expiry_date.slice(0, 10) : '',
    category: row.category === '儿童' || row.category === '成人' ? row.category : '成人',
    location: row.location || '',
    note: row.note || '',
    updatedAt: row.updated_at || undefined,
  }
}

function todayYmd(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const year = parts.find((p) => p.type === 'year')?.value
  const month = parts.find((p) => p.type === 'month')?.value
  const day = parts.find((p) => p.type === 'day')?.value
  return `${year}-${month}-${day}`
}

/** 按北京日历日计算：今天相对有效期还剩几天（到期日当天为 0） */
function daysUntil(dateStr: string): number | null {
  const expiry = dateStr.slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expiry)) return null
  const today = todayYmd()
  const expiryUtc = Date.UTC(
    Number(expiry.slice(0, 4)),
    Number(expiry.slice(5, 7)) - 1,
    Number(expiry.slice(8, 10)),
  )
  const todayUtc = Date.UTC(
    Number(today.slice(0, 4)),
    Number(today.slice(5, 7)) - 1,
    Number(today.slice(8, 10)),
  )
  return Math.round((expiryUtc - todayUtc) / (1000 * 60 * 60 * 24))
}

export function expiryStatus(dateStr: string): 'ok' | 'warn' | 'expired' | 'none' {
  const days = daysUntil(dateStr)
  if (days === null) return 'none'
  // 到期日当天及更早 → 已过期；1～30 天 → 临期
  if (days <= 0) return 'expired'
  if (days <= EXPIRY_WARN_DAYS) return 'warn'
  return 'ok'
}

export function useMedicines(cabinetId: () => string | undefined) {
  const medicines = ref<Medicine[]>([])
  const loading = ref(false)
  const error = ref('')
  const search = ref('')
  const syncHint = ref('')

  let channel: RealtimeChannel | null = null

  const filtered = computed(() => {
    const q = search.value.trim().toLowerCase()
    const list = [...medicines.value]
    list.sort((a, b) => {
      const da = daysUntil(a.expiryDate) ?? 99999
      const db = daysUntil(b.expiryDate) ?? 99999
      return da - db
    })
    if (!q) return list
    return list.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.category.includes(q) ||
        m.location.toLowerCase().includes(q),
    )
  })

  async function fetchMedicines() {
    const id = cabinetId()
    if (!id) return
    loading.value = true
    error.value = ''
    try {
      const { data, error: qError } = await getSupabase()
        .from('medicines')
        .select(
          'id, cabinet_id, name, spec, quantity, unit, expiry_date, category, location, note, updated_at',
        )
        .eq('cabinet_id', id)
        .limit(1000)

      if (qError) throw qError
      medicines.value = (data || []).map(toMedicine)
    } catch (e) {
      error.value = e instanceof Error ? e.message : '加载药品失败'
    } finally {
      loading.value = false
    }
  }

  async function startLiveQuery() {
    await stopLiveQuery()
    const id = cabinetId()
    if (!id) return

    try {
      channel = getSupabase()
        .channel(`medicines-${id}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'medicines',
            filter: `cabinet_id=eq.${id}`,
          },
          () => {
            void fetchMedicines()
          },
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            syncHint.value = '实时同步已开启'
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            syncHint.value = '实时同步不可用，可点刷新'
          }
        })
    } catch {
      syncHint.value = '实时同步不可用，可点刷新'
      channel = null
    }
  }

  async function stopLiveQuery() {
    if (channel) {
      await getSupabase().removeChannel(channel)
      channel = null
    }
  }

  async function saveMedicine(input: MedicineInput, objectId?: string): Promise<Medicine> {
    error.value = ''
    const payload = {
      cabinet_id: input.cabinetId,
      name: input.name.trim(),
      spec: input.spec.trim(),
      quantity: Number(input.quantity) || 0,
      unit: input.unit,
      expiry_date: input.expiryDate || null,
      category: input.category,
      location: input.location.trim(),
      note: input.note.trim(),
      updated_at: new Date().toISOString(),
    }

    const query = objectId
      ? getSupabase().from('medicines').update(payload).eq('id', objectId)
      : getSupabase().from('medicines').insert(payload)

    const { data, error: saveError } = await query
      .select(
        'id, cabinet_id, name, spec, quantity, unit, expiry_date, category, location, note, updated_at',
      )
      .single()

    if (saveError) throw saveError

    const saved = toMedicine(data)
    const idx = medicines.value.findIndex((m) => m.objectId === saved.objectId)
    if (idx >= 0) {
      medicines.value[idx] = saved
    } else {
      medicines.value = [saved, ...medicines.value]
    }
    return saved
  }

  async function deleteMedicine(objectId: string) {
    error.value = ''
    const { error: delError } = await getSupabase().from('medicines').delete().eq('id', objectId)
    if (delError) throw delError
    medicines.value = medicines.value.filter((m) => m.objectId !== objectId)
  }

  onUnmounted(() => {
    void stopLiveQuery()
  })

  return {
    medicines,
    filtered,
    loading,
    error,
    search,
    syncHint,
    fetchMedicines,
    startLiveQuery,
    stopLiveQuery,
    saveMedicine,
    deleteMedicine,
  }
}
