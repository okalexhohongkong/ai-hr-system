export type PopupNoticeLevel = 'attention' | 'excellent' | 'normal' | 'urgent'
export type PopupNoticeTone = 'blue' | 'green' | 'orange' | 'red'
export type PopupNoticeChannel = 'Hermes Agent' | 'Open Cloud Agent' | '微信' | '短信'

export type PopupNoticeOwnerRule = {
  fallbackChannels: PopupNoticeChannel[]
  owner: string
  scope: string
}

export type PopupNotificationConfig = {
  channels: PopupNoticeChannel[]
  escalateAfterMinutes: number
  ownerRules: PopupNoticeOwnerRule[]
}

export function formatPopupNoticeCount(count: number, max = 99) {
  if (!Number.isFinite(count)) return ''
  const safeCount = Math.max(0, Math.floor(count))
  const safeMax = Math.max(1, Math.floor(max))

  if (safeCount === 0) return ''
  if (safeCount > safeMax) return `${safeMax}+`
  return String(safeCount).padStart(2, '0')
}

export function popupNoticeTone(level: PopupNoticeLevel): PopupNoticeTone {
  if (level === 'urgent') return 'red'
  if (level === 'attention') return 'orange'
  if (level === 'excellent') return 'green'
  return 'blue'
}

export function shouldEscalatePopupNotice(createdAt: string, now: string, thresholdMinutes = 5) {
  const createdAtMs = Date.parse(createdAt)
  const nowMs = Date.parse(now)
  if (!Number.isFinite(createdAtMs) || !Number.isFinite(nowMs)) return false

  return nowMs - createdAtMs >= thresholdMinutes * 60 * 1000
}

export function buildPopupNotificationConfig(): PopupNotificationConfig {
  return {
    channels: ['短信', '微信', 'Hermes Agent', 'Open Cloud Agent'],
    escalateAfterMinutes: 5,
    ownerRules: [
      {
        fallbackChannels: ['微信', 'Hermes Agent'],
        owner: '招聘负责人',
        scope: '候选人、简历、面试和邀约弹窗',
      },
      {
        fallbackChannels: ['短信', 'Open Cloud Agent'],
        owner: '系统管理员',
        scope: '高权限、接口、容灾、Agent和安全合规弹窗',
      },
    ],
  }
}
