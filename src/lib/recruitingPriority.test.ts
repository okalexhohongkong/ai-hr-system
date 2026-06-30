import { describe, expect, it } from 'vitest'
import { defaultBossServiceCadenceRules, rateBossMailboxResume } from './bossAutomationServices'
import { buildBossRecruitingPipeline } from './bossRecruitingFlow'
import { defaultResumeMailBatch, parseResumeMailToRatingInput } from './mailServerServices'
import { buildRecruitingPriorityDashboard } from './recruitingPriority'

describe('recruiting priority dashboard', () => {
  it('builds a focused recruiting and touch dashboard', () => {
    const pipeline = buildBossRecruitingPipeline({
      candidates: [
        {
          id: 'candidate-1',
          interview: { confirmedByHumanAt: '2026-06-30T09:10:00+08:00' },
          name: '候选人一',
          source: 'bossApplicant',
          targetRole: '业务经理',
        },
        {
          id: 'candidate-2',
          interview: { confirmationDeadlineAt: '2026-06-30T09:30:00+08:00' },
          name: '候选人二',
          source: 'bossSearch',
          targetRole: 'AI系统开发',
        },
      ],
      now: '2026-06-30T10:00:00+08:00',
    })
    const ratings = defaultResumeMailBatch.map(parseResumeMailToRatingInput).map(rateBossMailboxResume)
    const dashboard = buildRecruitingPriorityDashboard({
      cadenceRules: defaultBossServiceCadenceRules,
      mails: defaultResumeMailBatch,
      pipeline,
      ratings,
    })

    expect(dashboard.summary.totalCandidates).toBe(5)
    expect(dashboard.summary.manualReview).toBeGreaterThan(0)
    expect(dashboard.summary.touchQueueSize).toBeGreaterThan(0)
    expect(dashboard.touchAccounts).toHaveLength(defaultBossServiceCadenceRules.length)
    expect(dashboard.complianceNote).toContain('不做绕过平台规则')
  })

  it('prioritizes manual review and invite draft tasks before normal greeting', () => {
    const pipeline = buildBossRecruitingPipeline({
      candidates: [
        { id: 'normal', name: '普通候选人', source: 'bossSearch', targetRole: '内容运营' },
      ],
      now: '2026-06-30T10:00:00+08:00',
    })
    const ratings = defaultResumeMailBatch.map(parseResumeMailToRatingInput).map(rateBossMailboxResume)
    const dashboard = buildRecruitingPriorityDashboard({
      cadenceRules: defaultBossServiceCadenceRules,
      mails: defaultResumeMailBatch,
      pipeline,
      ratings,
    })

    expect(['manualReview', 'urgent', 'high']).toContain(dashboard.touchQueue[0].priority)
    expect(dashboard.candidates[0].status).toBe('manualReview')
  })
})
