import { describe, expect, it } from 'vitest'
import {
  buildPopupNotificationConfig,
  formatPopupNoticeCount,
  popupNoticeTone,
  shouldEscalatePopupNotice,
} from './popupNotificationAgent'

describe('popup notification agent', () => {
  it('formats compact menu popup counts with two digits and the 99+ cap', () => {
    expect(formatPopupNoticeCount(0)).toBe('')
    expect(formatPopupNoticeCount(1)).toBe('01')
    expect(formatPopupNoticeCount(9)).toBe('09')
    expect(formatPopupNoticeCount(18)).toBe('18')
    expect(formatPopupNoticeCount(99)).toBe('99')
    expect(formatPopupNoticeCount(100)).toBe('99+')
  })

  it('maps popup notice colors to urgency semantics', () => {
    expect(popupNoticeTone('normal')).toBe('blue')
    expect(popupNoticeTone('excellent')).toBe('green')
    expect(popupNoticeTone('attention')).toBe('orange')
    expect(popupNoticeTone('urgent')).toBe('red')
  })

  it('escalates unhandled popups after five minutes', () => {
    expect(shouldEscalatePopupNotice('2026-06-28T23:00:00+08:00', '2026-06-28T23:04:59+08:00')).toBe(false)
    expect(shouldEscalatePopupNotice('2026-06-28T23:00:00+08:00', '2026-06-28T23:05:00+08:00')).toBe(true)
  })

  it('builds owner notification settings for mobile and agent channels', () => {
    const config = buildPopupNotificationConfig()

    expect(config.escalateAfterMinutes).toBe(5)
    expect(config.channels).toEqual(['短信', '微信', 'Hermes Agent', 'Open Cloud Agent'])
    expect(config.ownerRules[0].fallbackChannels).toContain('微信')
  })
})
