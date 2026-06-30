import { describe, expect, it } from 'vitest'
import {
  buildBossAutomationServiceDashboard,
  buildBossRpaAssistPlan,
  defaultBossMailboxResumeSamples,
  defaultBossRpaAlertTargets,
  defaultBossRpaGuardrails,
  defaultBossServiceCadenceRules,
  rateBossMailboxResume,
  validateBossCadenceRule,
  type BossResumeRatingInput,
} from './bossAutomationServices'

describe('BOSS automation services for legal standalone launch', () => {
  it('keeps greeting and job refresh services bounded by cadence and human confirmation rules', () => {
    expect(defaultBossServiceCadenceRules.map((rule) => rule.action)).toEqual([
      'greeting',
      'greeting',
      'jobRefresh',
    ])
    expect(defaultBossServiceCadenceRules.every((rule) => rule.dailyLimit > 0)).toBe(true)
    expect(defaultBossServiceCadenceRules.every((rule) => rule.minIntervalMinutes >= 8)).toBe(true)
    expect(defaultBossServiceCadenceRules.every((rule) => rule.manualOverrideEnabled)).toBe(true)
    expect(defaultBossServiceCadenceRules.filter((rule) => rule.action === 'greeting').every((rule) => rule.requiresHumanConfirmation)).toBe(true)
    expect(defaultBossServiceCadenceRules.every((rule) => rule.safetyStops.includes('平台风险提示'))).toBe(true)
  })

  it('warns when a custom cadence is too aggressive for launch', () => {
    const validation = validateBossCadenceRule({
      ...defaultBossServiceCadenceRules[0],
      dailyLimit: 120,
      minIntervalMinutes: 2,
      requiresHumanConfirmation: false,
    })

    expect(validation.ok).toBe(false)
    expect(validation.warnings).toEqual([
      '日触达上限过高，需要降频或拆分人工确认批次。',
      '间隔过短，容易超出平台限频或形成异常操作。',
      '打招呼必须进入人工确认队列，不能直接自动外发。',
    ])
  })

  it('rates deep matched mailbox resumes as A9 and routes clean records to invitation queue', () => {
    const rating = rateBossMailboxResume({
      candidateName: '深度匹配财务候选人',
      commuteAlignment: 'aligned',
      educationLevel: '硕士',
      hasStableCustomerResources: false,
      jobTenuresMonths: [48, 62],
      majorRelevance: 'deep',
      patentsOrIpCount: 0,
      performanceEvidence: 'exceptional',
      salaryAlignment: 'aligned',
      sameIndustryYears: 7,
      talentLayer: '管理层',
      targetRole: '财务经理',
      workRelevance: 'deep',
      yearsExperience: 9,
    })

    expect(rating.gradeBand).toBe('A')
    expect(rating.level).toBe(9)
    expect(rating.gradeCode).toBe('A9')
    expect(rating.autoFlow).toBe('inviteQueue')
    expect(rating.manualReviewFlags).toHaveLength(0)
  })

  it('routes sensitive observations to manual review without changing score', () => {
    const cleanInput: BossResumeRatingInput = {
      candidateName: '候选人A',
      commuteAlignment: 'aligned',
      educationLevel: '本科',
      hasStableCustomerResources: true,
      jobTenuresMonths: [38, 42],
      majorRelevance: 'direct',
      patentsOrIpCount: 1,
      performanceEvidence: 'documented',
      salaryAlignment: 'aligned',
      sameIndustryYears: 4,
      talentLayer: '业务层',
      targetRole: '业务经理',
      workRelevance: 'direct',
      yearsExperience: 6,
    }
    const clean = rateBossMailboxResume(cleanInput)
    const flagged = rateBossMailboxResume({
      ...cleanInput,
      resumeText: '候选人提到广州本地、婚育、疾病史、残疾、军人身份和征信信息。',
      sensitiveObservations: ['birthplaceOrLocalIdentity', 'maritalOrFertility'],
    })

    expect(flagged.totalScore).toBe(clean.totalScore)
    expect(flagged.gradeCode).toBe(clean.gradeCode)
    expect(flagged.autoFlow).toBe('manualReviewQueue')
    expect(flagged.manualReviewFlags.map((flag) => flag.kind)).toContain('sensitiveManualReview')
    expect(flagged.manualReviewFlags.every((flag) => flag.scoreImpact === 0)).toBe(true)
  })

  it('penalizes repeated annual job hopping and queues it for human review', () => {
    const rating = rateBossMailboxResume({
      candidateName: '频繁跳槽候选人',
      commuteAlignment: 'aligned',
      educationLevel: '本科',
      hasStableCustomerResources: false,
      jobTenuresMonths: [10, 12, 11, 13],
      majorRelevance: 'direct',
      patentsOrIpCount: 0,
      performanceEvidence: 'claimed',
      salaryAlignment: 'aligned',
      sameIndustryYears: 2,
      talentLayer: '执行层',
      targetRole: '运营主管',
      workRelevance: 'direct',
      yearsExperience: 5,
    })

    expect(rating.componentScores.stability).toBeLessThanOrEqual(2)
    expect(rating.manualReviewFlags.some((flag) => flag.id === 'regular-annual-job-hop')).toBe(true)
    expect(rating.autoFlow).toBe('manualReviewQueue')
  })

  it('summarizes mailbox rating and legal service queues for the dashboard', () => {
    const dashboard = buildBossAutomationServiceDashboard({
      cadenceRules: defaultBossServiceCadenceRules,
      resumeRatings: defaultBossMailboxResumeSamples.map(rateBossMailboxResume),
    })

    expect(dashboard.serviceCount).toBe(3)
    expect(dashboard.inviteReadyCount).toBeGreaterThan(0)
    expect(dashboard.manualReviewCount).toBeGreaterThan(0)
    expect(dashboard.complianceBoundary).toContain('只做授权接口')
  })

  it('plans RPA assist actions for authorized page reading, clicks and text input only after confirmation', () => {
    const plan = buildBossRpaAssistPlan([
      { id: 'read-candidate-card', kind: 'pageText', text: '候选人投递业务经理，简历已发送邮箱。' },
      { id: 'open-chat', kind: 'button', label: '沟通', selectorHint: 'button:沟通' },
      { id: 'reply-draft', kind: 'input', label: '聊天输入框', text: '您好，我们看到了您的简历，方便补充最新简历和可面试时间吗？' },
    ])

    expect(plan.requiresHumanConfirmation).toBe(true)
    expect(plan.actions.map((action) => action.type)).toEqual([
      'readScreen',
      'queueHumanConfirmation',
      'queueHumanConfirmation',
    ])
    expect(plan.disallowedAutomation).toEqual(expect.arrayContaining(['验证码/滑块/数学题自动破解', '拟人化规避平台风控']))
  })

  it('pauses and alerts administrators instead of solving captcha or slider challenges', () => {
    const plan = buildBossRpaAssistPlan([
      { id: 'captcha', kind: 'captcha', text: '请完成验证码' },
      { id: 'slider', kind: 'sliderChallenge', text: '请拖动滑块验证' },
      { id: 'risk-popup', kind: 'riskPopup', text: '平台风险提示' },
    ])

    expect(plan.actions.every((action) => action.type === 'pauseAndAlert')).toBe(true)
    expect(plan.alertTargets).toEqual(defaultBossRpaAlertTargets)
    expect(plan.guardrails).toEqual(defaultBossRpaGuardrails)
  })
})
