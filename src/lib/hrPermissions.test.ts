import { describe, expect, it } from 'vitest'
import {
  hrFunctionModules,
  permissionLevelLabels,
  permissionLevels,
  summarizeHrPermissionSystem,
} from './hrPermissions'

describe('HR permission system', () => {
  it('defines detailed permission levels from owner authority to related department access', () => {
    expect(permissionLevels.map((level) => level.id)).toEqual([
      'owner',
      'system-admin',
      'hr-president',
      'hr-director',
      'hr-manager',
      'module-manager',
      'module-supervisor',
      'specialist',
      'related-department-head',
    ])
    expect(permissionLevelLabels.owner).toBe('老板最高权限')
    expect(permissionLevels[0].roles).toEqual(expect.arrayContaining(['老板', '董事长', '实际控制人']))
    expect(permissionLevels[1].roles).toEqual(expect.arrayContaining(['系统管理员', '平台管理员']))
    expect(permissionLevels[7].roles).toEqual(expect.arrayContaining(['招聘专员', '规划专员', '培训专员', '绩效专员', '薪酬专员']))
    expect(permissionLevels.map((level) => level.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
  })

  it('fills the HR module map beyond the six common modules', () => {
    expect(hrFunctionModules.map((module) => module.name)).toEqual(
      expect.arrayContaining([
        '人力资源战略',
        '人力资源规划',
        '招聘配置',
        '绩效管理',
        '培训发展',
        '薪酬福利',
        '员工关系',
        '企业文化',
        '组织发展',
        '干部/人才梯队',
        'HR数据与合规',
      ]),
    )
    expect(hrFunctionModules.every((module) => module.managerRole && module.executorRole)).toBe(true)
  })

  it('summarizes levels and modules for the admin console', () => {
    const summary = summarizeHrPermissionSystem()

    expect(summary).toContain('9级权限')
    expect(summary).toContain('11个HR模块')
  })
})
