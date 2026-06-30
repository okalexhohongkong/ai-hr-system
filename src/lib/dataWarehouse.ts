export type WarehouseJobStatus = 'blocked' | 'done' | 'running' | 'waiting'
export type WarehouseEncryptionLayer = 'backup' | 'field' | 'inTransit' | 'repository' | 'storage'

export type WarehouseUpstreamJob = {
  id: string
  name: string
  status: WarehouseJobStatus
}

export type WarehouseSchedule = {
  afterUpstreamComplete: boolean
  fallbackTime: string
  preferredTime: string
  windowEnd: string
  windowStart: string
}

export type WarehouseBuildPlan = {
  canRunNow: boolean
  nextRunText: string
  pendingJobs: WarehouseUpstreamJob[]
  schedule: WarehouseSchedule
  statusText: string
}

export type WarehouseEncryptionControl = {
  description: string
  id: string
  layer: WarehouseEncryptionLayer
  name: string
  required: boolean
}

export const defaultWarehouseSchedule: WarehouseSchedule = {
  afterUpstreamComplete: true,
  fallbackTime: '02:00',
  preferredTime: '02:00',
  windowEnd: '02:00',
  windowStart: '00:00',
}

export const defaultWarehouseUpstreamJobs: WarehouseUpstreamJob[] = [
  { id: 'mail-sync', name: '邮件简历同步', status: 'done' },
  { id: 'resume-rating', name: '简历评分归档', status: 'done' },
  { id: 'interview-queue', name: '面试邀约队列沉淀', status: 'running' },
  { id: 'audit-log', name: '权限审计日志封存', status: 'waiting' },
]

export const warehouseEncryptionControls: WarehouseEncryptionControl[] = [
  {
    description: '候选人、简历、邮箱附件、面试记录和组织架构进入仓库前必须加密保存。',
    id: 'storage-encryption',
    layer: 'storage',
    name: '数据静态加密',
    required: true,
  },
  {
    description: '身份证、联系方式、邮箱、附件索引等敏感字段单独加密，并按角色解密。',
    id: 'field-encryption',
    layer: 'field',
    name: '敏感字段加密',
    required: true,
  },
  {
    description: '导入、同步、Agent推送和备份恢复过程必须使用加密通道。',
    id: 'transport-encryption',
    layer: 'inTransit',
    name: '传输加密',
    required: true,
  },
  {
    description: '夜间建仓产物和时间胶囊备份独立加密，密钥不进入前端代码。',
    id: 'backup-encryption',
    layer: 'backup',
    name: '备份加密',
    required: true,
  },
  {
    description: '代码仓库使用私有权限、签名、访问审计和加密备份；源码不靠前端硬编码密钥保护。',
    id: 'repository-protection',
    layer: 'repository',
    name: '代码仓保护',
    required: true,
  },
]

function minutesFromClock(clock: string) {
  const [hour = '0', minute = '0'] = clock.split(':')
  return Number(hour) * 60 + Number(minute)
}

function timeText(date: Date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

export function isInsideWarehouseWindow(now: Date, schedule = defaultWarehouseSchedule) {
  const current = now.getHours() * 60 + now.getMinutes()
  return current >= minutesFromClock(schedule.windowStart) && current <= minutesFromClock(schedule.windowEnd)
}

export function pendingWarehouseJobs(jobs: WarehouseUpstreamJob[]) {
  return jobs.filter((job) => job.status !== 'done')
}

export function buildWarehousePlan(
  jobs: WarehouseUpstreamJob[] = defaultWarehouseUpstreamJobs,
  now = new Date('2026-06-29T01:10:00+08:00'),
  schedule = defaultWarehouseSchedule,
): WarehouseBuildPlan {
  const pendingJobs = pendingWarehouseJobs(jobs)
  const insideWindow = isInsideWarehouseWindow(now, schedule)
  const canRunNow = insideWindow && pendingJobs.length === 0
  const allDone = pendingJobs.length === 0

  if (canRunNow) {
    return {
      canRunNow,
      nextRunText: `今晚 ${schedule.preferredTime} 已满足执行条件`,
      pendingJobs,
      schedule,
      statusText: '可立即建仓',
    }
  }

  if (!insideWindow) {
    return {
      canRunNow,
      nextRunText: `每日 ${schedule.windowStart}-${schedule.windowEnd}，优先 ${schedule.preferredTime} 执行`,
      pendingJobs,
      schedule,
      statusText: allDone ? '等待夜间窗口' : '等待上游任务',
    }
  }

  return {
    canRunNow,
    nextRunText: `${pendingJobs.length} 个上游程序完成后自动建仓，最迟 ${schedule.fallbackTime} 触发人工提醒`,
    pendingJobs,
    schedule,
    statusText: '窗口内等待完成',
  }
}

export function summarizeWarehouseEncryption(controls = warehouseEncryptionControls) {
  const requiredCount = controls.filter((control) => control.required).length
  const layers = Array.from(new Set(controls.map((control) => control.layer)))
  return {
    layers,
    requiredCount,
    summary: `支持数据仓加密、备份加密和代码仓保护，${requiredCount} 项为必须开启。`,
  }
}

export function describeWarehouseSchedule(schedule = defaultWarehouseSchedule) {
  return `每日 ${schedule.windowStart}-${schedule.windowEnd} 建仓；上游程序跑完后执行，默认 ${schedule.preferredTime} 汇总。`
}

export function formatWarehouseRunClock(now = new Date()) {
  return timeText(now)
}
