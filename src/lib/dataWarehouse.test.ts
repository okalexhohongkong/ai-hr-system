import { describe, expect, it } from 'vitest'
import {
  buildWarehousePlan,
  defaultWarehouseSchedule,
  describeWarehouseSchedule,
  isInsideWarehouseWindow,
  pendingWarehouseJobs,
  summarizeWarehouseEncryption,
  warehouseEncryptionControls,
  type WarehouseUpstreamJob,
} from './dataWarehouse'

describe('data warehouse schedule and encryption', () => {
  it('keeps the warehouse build inside the midnight to 02:00 window', () => {
    expect(isInsideWarehouseWindow(new Date('2026-06-29T00:30:00+08:00'))).toBe(true)
    expect(isInsideWarehouseWindow(new Date('2026-06-29T02:00:00+08:00'))).toBe(true)
    expect(isInsideWarehouseWindow(new Date('2026-06-29T03:00:00+08:00'))).toBe(false)
    expect(describeWarehouseSchedule(defaultWarehouseSchedule)).toContain('00:00-02:00')
  })

  it('waits for upstream jobs before building the warehouse', () => {
    const jobs: WarehouseUpstreamJob[] = [
      { id: 'mail', name: '邮件同步', status: 'done' },
      { id: 'rating', name: '评分归档', status: 'running' },
    ]
    const plan = buildWarehousePlan(jobs, new Date('2026-06-29T01:10:00+08:00'))

    expect(plan.canRunNow).toBe(false)
    expect(plan.statusText).toBe('窗口内等待完成')
    expect(pendingWarehouseJobs(jobs).map((job) => job.name)).toEqual(['评分归档'])
  })

  it('allows a build only after all upstream jobs are done in the window', () => {
    const jobs: WarehouseUpstreamJob[] = [
      { id: 'mail', name: '邮件同步', status: 'done' },
      { id: 'rating', name: '评分归档', status: 'done' },
    ]
    const plan = buildWarehousePlan(jobs, new Date('2026-06-29T01:40:00+08:00'))

    expect(plan.canRunNow).toBe(true)
    expect(plan.statusText).toBe('可立即建仓')
  })

  it('requires encryption controls without hardcoded secrets', () => {
    const summary = summarizeWarehouseEncryption()

    expect(summary.requiredCount).toBe(warehouseEncryptionControls.length)
    expect(summary.layers).toEqual(expect.arrayContaining(['storage', 'field', 'backup', 'repository']))
    expect(warehouseEncryptionControls.map((control) => control.name)).toContain('代码仓保护')
    expect(warehouseEncryptionControls.map((control) => control.description).join(' ')).not.toContain('sk-')
  })
})
