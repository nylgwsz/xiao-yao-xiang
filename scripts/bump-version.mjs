import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const versionFile = join(root, 'src/version.ts')

function todayYmd() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const year = parts.find((p) => p.type === 'year')?.value
  const month = parts.find((p) => p.type === 'month')?.value
  const day = parts.find((p) => p.type === 'day')?.value
  return `${year}${month}${day}`
}

function nextVersion(current, ymd) {
  const match = /^V(\d{8})(\d{3})$/.exec(current.trim())
  if (match && match[1] === ymd) {
    const seq = Number(match[2]) + 1
    return `V${ymd}${String(seq).padStart(3, '0')}`
  }
  return `V${ymd}001`
}

const source = readFileSync(versionFile, 'utf8')
const currentMatch = /export const APP_VERSION = '([^']+)'/.exec(source)
const current = currentMatch?.[1] || ''
const ymd = todayYmd()
const version = nextVersion(current, ymd)

const nextSource = `/** 发版版本号：V + YYYYMMDD + 当日序号，由 scripts/bump-version.mjs 自动更新 */
export const APP_VERSION = '${version}'
`

writeFileSync(versionFile, nextSource)
console.log(`version -> ${version}`)
