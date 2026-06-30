import { describe, expect, it } from 'vitest'
import {
  buildCustomAgentConnector,
  hotBackupApprovalPrinciple,
  hotBackupApprovalReady,
  hotBackupPolicies,
  mergeAgentConnectors,
  recommendedAgentConnectors,
  summarizeHotBackupPolicies,
} from './systemContinuity'

describe('system continuity and agent connectors', () => {
  it('keeps hot backup actions under top-level three-person approval', () => {
    expect(hotBackupPolicies.map((policy) => policy.name)).toEqual([
      '时间胶囊备份',
      '完整数据库备份',
      '组织架构备份',
      '节点协议端口备份',
      '完整克隆机备份',
    ])
    expect(hotBackupPolicies.every((policy) => policy.permissionLevel === '最高权限')).toBe(true)
    expect(hotBackupPolicies.every((policy) => policy.minimumTopApprovals === 3)).toBe(true)
    expect(hotBackupApprovalPrinciple.rule).toContain('三个最高审批人')
    expect(hotBackupApprovalReady(2)).toBe(false)
    expect(hotBackupApprovalReady(3)).toBe(true)
  })

  it('summarizes extreme-risk hot backup policies', () => {
    const summary = summarizeHotBackupPolicies(hotBackupPolicies)

    expect(summary.policyCount).toBe(5)
    expect(summary.minimumTopApprovals).toBe(3)
    expect(summary.extremeRiskCount).toBeGreaterThanOrEqual(3)
  })

  it('recommends Open Cloud Agent and Hermes Agent before custom agents', () => {
    const connectors = mergeAgentConnectors([buildCustomAgentConnector('Local Ops Agent')])

    expect(recommendedAgentConnectors.map((connector) => connector.name)).toEqual([
      'Open Cloud Agent',
      'Hermes Agent',
    ])
    expect(connectors.map((connector) => connector.name)).toEqual([
      'Open Cloud Agent',
      'Hermes Agent',
      'Local Ops Agent',
    ])
  })
})
