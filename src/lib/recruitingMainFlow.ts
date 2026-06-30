import type { BossRecruitingPipeline } from './bossRecruitingFlow'
import type { BossResumeRating } from './bossAutomationServices'
import type { MailServerDashboard } from './mailServerServices'

export type RecruitingMainFlowStageId =
  | 'source-intake'
  | 'resume-rating'
  | 'manual-review'
  | 'invitation-queue'
  | 'interview-confirmation'

export type RecruitingMainFlowTone = 'blue' | 'green' | 'orange' | 'red'

export type RecruitingMainFlowStage = {
  done: number
  id: RecruitingMainFlowStageId
  label: string
  nextAction: string
  percent: number
  target: number
  tone: RecruitingMainFlowTone
}

export type RecruitingMainFlowAcceleration = {
  actionPlan: string[]
  accelerationScore: number
  bottleneck: string
  stages: RecruitingMainFlowStage[]
  summary: {
    emailResumes: number
    humanConfirmed: number
    manualReview: number
    readyToInvite: number
    totalCandidates: number
  }
}

export function buildRecruitingMainFlowAcceleration(input: {
  mailDashboard: MailServerDashboard
  pipeline: BossRecruitingPipeline
  resumeRatings: BossResumeRating[]
}): RecruitingMainFlowAcceleration {
  const totalCandidates = Math.max(input.pipeline.candidates.length, input.mailDashboard.receivedResumeCount, 1)
  const readyToInvite = input.resumeRatings.filter((rating) => rating.autoFlow === 'inviteQueue').length
  const manualReview = input.mailDashboard.manualReviewCount + input.pipeline.candidates.filter((candidate) =>
    candidate.invitationDraft?.manualStatus === 'timedOutAiDraftNeedsReview',
  ).length
  const humanConfirmed = input.pipeline.candidates.filter((candidate) =>
    candidate.invitationDraft?.manualStatus === 'confirmed',
  ).length
  const ratedCount = input.resumeRatings.length

  const stages: RecruitingMainFlowStage[] = [
    stage({
      done: input.pipeline.candidates.length,
      id: 'source-intake',
      label: '来源进入',
      nextAction: '继续导入BOSS、邮箱和人工候选人',
      target: Math.max(totalCandidates, 5),
    }),
    stage({
      done: ratedCount,
      id: 'resume-rating',
      label: '简历评分',
      nextAction: '把邮件简历批量结构化并生成A/B/C等级',
      target: Math.max(input.mailDashboard.receivedResumeCount, 3),
    }),
    stage({
      done: Math.max(0, ratedCount - manualReview),
      id: 'manual-review',
      label: '自动放行',
      nextAction: '敏感项和异常项进入人工确认，其余自动下一位',
      target: Math.max(ratedCount, 3),
    }),
    stage({
      done: readyToInvite,
      id: 'invitation-queue',
      label: '邀约队列',
      nextAction: '把可邀约候选人转成邮件/短信/平台消息草稿',
      target: Math.max(ratedCount, 3),
    }),
    stage({
      done: humanConfirmed,
      id: 'interview-confirmation',
      label: '人工确认',
      nextAction: 'HR确认后再发送邀约，不做自动外发',
      target: Math.max(readyToInvite, 1),
    }),
  ]
  const bottleneck = stages.reduce((current, item) => (item.percent < current.percent ? item : current), stages[0])
  const accelerationScore = Math.round(stages.reduce((sum, item) => sum + item.percent, 0) / stages.length)

  return {
    accelerationScore,
    actionPlan: [
      '先把入口集中到招聘主流程加速台，减少跨菜单跳转。',
      '邮件简历先自动结构化评分，再按人工复核和邀约队列分流。',
      '高分且无敏感预警的候选人优先生成邀约草稿。',
      '涉及敏感信息、平台限制或超时草稿的任务只进入人工确认队列。',
    ],
    bottleneck: `${bottleneck.label}：${bottleneck.nextAction}`,
    stages,
    summary: {
      emailResumes: input.mailDashboard.receivedResumeCount,
      humanConfirmed,
      manualReview,
      readyToInvite,
      totalCandidates: input.pipeline.candidates.length,
    },
  }
}

function stage(input: Omit<RecruitingMainFlowStage, 'percent' | 'tone'>): RecruitingMainFlowStage {
  const percent = input.target <= 0 ? 100 : Math.min(100, Math.round((input.done / input.target) * 100))

  return {
    ...input,
    percent,
    tone: percent >= 100 ? 'green' : percent >= 70 ? 'blue' : percent >= 40 ? 'orange' : 'red',
  }
}
