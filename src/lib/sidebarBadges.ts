export type SidebarBadgeTone = 'none' | 'blue' | 'green' | 'orange' | 'red'

export type SidebarBadgeView = {
  ariaLabel: string
  isCritical: boolean
  text: string
  tone: SidebarBadgeTone
  visible: boolean
}

const DEFAULT_BADGE_MAX = 99

function normalizedCount(count: number) {
  if (!Number.isFinite(count)) return 0
  return Math.max(0, Math.floor(count))
}

export function formatSidebarBadgeCount(count: number, max = DEFAULT_BADGE_MAX) {
  const safeCount = normalizedCount(count)
  const safeMax = Math.max(1, Math.floor(max))

  if (safeCount === 0) return ''
  if (safeCount > safeMax) return `${safeMax}+`
  return String(safeCount).padStart(2, '0')
}

export function sidebarBadgeTone(count: number, isUrgent = false, isExcellent = false): SidebarBadgeTone {
  const safeCount = normalizedCount(count)

  if (safeCount === 0) return 'none'
  if (isExcellent) return 'green'
  if (isUrgent || safeCount > 99) return 'red'
  if (safeCount > 10) return 'orange'
  return 'blue'
}

export function buildSidebarBadge(count: number, label: string, isUrgent = false, isExcellent = false): SidebarBadgeView {
  const tone = sidebarBadgeTone(count, isUrgent, isExcellent)
  const text = formatSidebarBadgeCount(count)

  return {
    ariaLabel: tone === 'none' ? `${label}暂无未处理事项` : `${label}有${text}项未处理事项`,
    isCritical: tone === 'red',
    text,
    tone,
    visible: tone !== 'none',
  }
}

export function buildSidebarModuleBadge(label: string, moduleCount: number): SidebarBadgeView {
  const safeCount = normalizedCount(moduleCount)
  const text = safeCount > 0 && safeCount < 10 ? `0${safeCount}` : safeCount > 0 ? String(safeCount) : ''

  return {
    ariaLabel: safeCount > 0 ? `${label}包含${text}个二级模块` : `${label}暂无二级模块`,
    isCritical: false,
    text,
    tone: safeCount > 0 ? 'blue' : 'none',
    visible: safeCount > 0,
  }
}
