import { describe, expect, it } from 'vitest'
import { rateBossMailboxResume } from './bossAutomationServices'
import { buildBossRecruitingPipeline } from './bossRecruitingFlow'
import { buildMailServerDashboard, defaultMailServerAccounts, defaultResumeMailBatch, parseResumeMailToRatingInput } from './mailServerServices'
import { buildRecruitingMainFlowAcceleration } from './recruitingMainFlow'

describe('recruiting main flow acceleration', () => {
  it('builds one accelerated view from source intake to human confirmation', () => {
    const pipeline = buildBossRecruitingPipeline({
      candidates: [
        {
          id: 'candidate-001',
          name: '高分候选人',
          source: 'emailHostedInbox',
          targetRole: '财务经理',
          interview: {
            confirmedByHumanAt: '2026-06-28T09:00:00+08:00',
          },
          scoreSignals: {
            evidence: 90,
            experience: 88,
            resumeMatch: 92,
          },
        },
        {
          id: 'candidate-002',
          name: '待复核候选人',
          source: 'bossSearch',
          targetRole: '业务经理',
          interview: {
            confirmationDeadlineAt: '2026-06-27T09:00:00+08:00',
          },
          scoreSignals: {
            experience: 78,
            resumeMatch: 82,
          },
        },
      ],
      now: '2026-06-28T12:00:00+08:00',
    })
    const mailDashboard = buildMailServerDashboard({
      accounts: defaultMailServerAccounts,
      mails: defaultResumeMailBatch,
    })
    const resumeRatings = defaultResumeMailBatch.map((mail) => rateBossMailboxResume(parseResumeMailToRatingInput(mail)))

    const acceleration = buildRecruitingMainFlowAcceleration({
      mailDashboard,
      pipeline,
      resumeRatings,
    })

    expect(acceleration.stages.map((stage) => stage.id)).toEqual([
      'source-intake',
      'resume-rating',
      'manual-review',
      'invitation-queue',
      'interview-confirmation',
    ])
    expect(acceleration.summary.totalCandidates).toBe(2)
    expect(acceleration.summary.emailResumes).toBe(defaultResumeMailBatch.length)
    expect(acceleration.summary.manualReview).toBeGreaterThan(0)
    expect(acceleration.actionPlan).toEqual(expect.arrayContaining([
      expect.stringContaining('招聘主流程加速台'),
      expect.stringContaining('人工确认队列'),
    ]))
    expect(acceleration.accelerationScore).toBeGreaterThan(0)
    expect(acceleration.bottleneck).toContain('：')
  })
})
