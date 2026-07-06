import { describe, expect, it } from 'vitest'
import { defaultBossServiceCadenceRules, rateBossMailboxResume } from './bossAutomationServices'
import { buildBossRecruitingPipeline } from './bossRecruitingFlow'
import { defaultResumeMailBatch, parseResumeMailToRatingInput } from './mailServerServices'
import {
  applyRecruitingPriorityWorkflowState,
  buildRecruitingPriorityDashboard,
  defaultRecruitingPriorityWorkflowState,
  resetRecruitingPriorityWorkflowState,
  updateCandidateWorkflowState,
  updateTouchWorkflowState,
} from './recruitingPriority'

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

  it('applies candidate and touch workflow actions to the dashboard view', () => {
    const pipeline = buildBossRecruitingPipeline({
      candidates: [
        { id: 'candidate-1', name: '候选人一', source: 'bossApplicant', targetRole: '业务经理' },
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
    const candidateId = dashboard.candidates[0].id
    const touchId = dashboard.touchQueue[0].id
    const stateAfterCandidate = updateCandidateWorkflowState(
      defaultRecruitingPriorityWorkflowState,
      candidateId,
      'confirmed',
      'HR确认邀约',
      '2026-06-30T10:10:00+08:00',
    )
    const stateAfterTouch = updateTouchWorkflowState(
      stateAfterCandidate,
      touchId,
      'done',
      '触达任务完成',
      '2026-06-30T10:11:00+08:00',
    )
    const view = applyRecruitingPriorityWorkflowState(dashboard, stateAfterTouch)

    expect(view.candidates.find((candidate) => candidate.id === candidateId)?.status).toBe('confirmed')
    expect(view.touchQueue.find((item) => item.id === touchId)?.status).toBe('done')
    expect(view.summary.touchQueueSize).toBe(dashboard.summary.touchQueueSize - 1)
    expect(view.summary.confirmed).toBeGreaterThan(0)
    expect(stateAfterTouch.operationLog).toHaveLength(2)
  })

  it('creates a fresh empty workflow state when resetting local actions', () => {
    const first = resetRecruitingPriorityWorkflowState()
    const second = resetRecruitingPriorityWorkflowState()

    expect(first).toEqual(defaultRecruitingPriorityWorkflowState)
    expect(first).not.toBe(second)
  })
})
