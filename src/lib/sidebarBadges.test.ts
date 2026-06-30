import { describe, expect, it } from 'vitest'
import { buildSidebarBadge, buildSidebarModuleBadge, formatSidebarBadgeCount, sidebarBadgeTone } from './sidebarBadges'

describe('sidebar badge helpers', () => {
  it('hides zero or invalid counts', () => {
    expect(formatSidebarBadgeCount(0)).toBe('')
    expect(formatSidebarBadgeCount(-5)).toBe('')
    expect(sidebarBadgeTone(Number.NaN)).toBe('none')
    expect(buildSidebarBadge(0, '三轮作业').visible).toBe(false)
  })

  it('formats menu counts with two digits and the 99+ cap', () => {
    expect(formatSidebarBadgeCount(1)).toBe('01')
    expect(formatSidebarBadgeCount(4)).toBe('04')
    expect(formatSidebarBadgeCount(11)).toBe('11')
    expect(formatSidebarBadgeCount(88)).toBe('88')
    expect(formatSidebarBadgeCount(99)).toBe('99')
    expect(formatSidebarBadgeCount(100)).toBe('99+')
  })

  it('uses blue for normal counts within ten', () => {
    expect(sidebarBadgeTone(1)).toBe('blue')
    expect(sidebarBadgeTone(10)).toBe('blue')
  })

  it('uses orange for counts above ten before the red threshold', () => {
    expect(sidebarBadgeTone(11)).toBe('orange')
    expect(sidebarBadgeTone(99)).toBe('orange')
  })

  it('uses red for counts over one hundred or urgent menu items', () => {
    expect(sidebarBadgeTone(100)).toBe('red')
    expect(sidebarBadgeTone(30, true)).toBe('red')
    expect(buildSidebarBadge(30, '三轮作业', true).isCritical).toBe(true)
  })

  it('uses green for excellent menu signals', () => {
    expect(sidebarBadgeTone(4, false, true)).toBe('green')
    expect(buildSidebarBadge(4, '候选看板', false, true).tone).toBe('green')
  })

  it('formats first-level menu module totals as second-level module counts', () => {
    const badge = buildSidebarModuleBadge('招聘触达', 5)

    expect(badge.visible).toBe(true)
    expect(badge.text).toBe('05')
    expect(badge.ariaLabel).toBe('招聘触达包含05个二级模块')
    expect(buildSidebarModuleBadge('面试邀约', 11).text).toBe('11')
    expect(buildSidebarModuleBadge('平台底座', 101).text).toBe('101')
    expect(buildSidebarModuleBadge('空模块', 0).visible).toBe(false)
  })
})
