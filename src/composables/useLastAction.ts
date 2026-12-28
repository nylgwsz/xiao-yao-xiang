import { computed, ref } from 'vue'

export type ActionKind = '新增' | '删除'

export interface ActionLog {
  cabinetId: string
  kind: ActionKind
  medicineName: string
  at: string
  text: string
}

const STORAGE_KEY = 'xiao-yao-xiang-action-logs'
const MAX_LOGS = 2

const actionLogs = ref<ActionLog[]>([])

function nowStamp(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(new Date())

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value || '00'

  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')}`
}

function buildText(at: string, kind: ActionKind, medicineName: string) {
  return `${at} ${kind}了${medicineName}`
}

function persist(cabinetId: string, logs: ActionLog[]) {
  const raw = localStorage.getItem(STORAGE_KEY)
  let all: Record<string, ActionLog[]> = {}
  if (raw) {
    try {
      all = JSON.parse(raw) as Record<string, ActionLog[]>
    } catch {
      all = {}
    }
  }
  all[cabinetId] = logs
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
}

function readAll(): Record<string, ActionLog[]> {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return {}
  try {
    return JSON.parse(raw) as Record<string, ActionLog[]>
  } catch {
    return {}
  }
}

export function useLastAction() {
  const displayText = computed(() =>
    actionLogs.value.map((item) => item.text).join('　　'),
  )

  function restore(cabinetId: string) {
    const logs = readAll()[cabinetId] || []
    actionLogs.value = logs.slice(0, MAX_LOGS)
  }

  function record(cabinetId: string, kind: ActionKind, medicineName: string) {
    const name = medicineName.trim() || '未命名药品'
    const at = nowStamp()
    const next: ActionLog = {
      cabinetId,
      kind,
      medicineName: name,
      at,
      text: buildText(at, kind, name),
    }
    const logs = [next, ...actionLogs.value.filter((item) => item.cabinetId === cabinetId)].slice(
      0,
      MAX_LOGS,
    )
    actionLogs.value = logs
    persist(cabinetId, logs)
  }

  function clear() {
    actionLogs.value = []
  }

  return {
    actionLogs,
    displayText,
    restore,
    record,
    clear,
  }
}
