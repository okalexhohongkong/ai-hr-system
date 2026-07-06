import type { BossResumeRating } from './bossAutomationServices'
import type { BossRecruitingPipeline } from './bossRecruitingFlow'
import type { BossServiceCadenceRule } from './bossAutomationServices'
import type { ResumeMailRecord } from './mailServerServices'

export type RecruitingWorkStatus = 'confirmed' | 'inviteDraft' | 'manualReview' | 'new' | 'scheduled'
export type RecruitingTouchAction = 'greeting' | 'invite' | 'jobRefresh'
export type RecruitingTouchPriority = 'high' | 'manualReview' | 'normal' | 'urgent'
export type RecruitingTouchStatus = 'confirmed' | 'done' | 'needsHuman' | 'paused' | 'queued'

export type RecruitingWorkCandidate = {
  autoFlow: string
  channel: 'BOSS' | '邮箱' | '人工'
  gradeCode: string
  id: string
  name: string
  nextAction: string
  role: string
  score: number
  status: RecruitingWorkStatus
  warnings: string[]
}

export type RecruitingTouchAccount = {
  activeWindow: string
  id: string
  limit: number
  remaining: number
  ruleTitle: string
  status: '可执行' | '需人工确认' | '已满额'
  used: number
}

export type RecruitingTouchQueueItem = {
  action: RecruitingTouchAction
  candidateId?: string
  candidateName: string
  id: string
  priority: RecruitingTouchPriority
  reason: string
  status: RecruitingTouchStatus
}

export type RecruitingPriorityDashboard = {
  actionPlan: string[]
  candidates: RecruitingWorkCandidate[]
  complianceNote: string
  summary: {
    averageTouchUsage: number
    confirmed: number
    manualReview: number
    readyToInvite: number
    touchQueueSize: number
    totalCandidates: number
  }
  touchAccounts: RecruitingTouchAccount[]
  touchQueue: RecruitingTouchQueueItem[]
}

export type RecruitingPriorityOperation = {
  action: string
  at: string
  id: string
  note: string
  targetId: string
  targetType: 'candidate' | 'touch'
}

export type RecruitingPriorityWorkflowState = {
  candidateStatusOverrides: Record<string, RecruitingWorkStatus>
  operationLog: RecruitingPriorityOperation[]
  touchStatusOverrides: Record<string, RecruitingTouchStatus>
}

export const defaultRecruitingPriorityWorkflowState: RecruitingPriorityWorkflowState = {
  candidateStatusOverrides: {},
  operationLog: [],
  touchStatusOverrides: {},
}

export function buildRecruitingPriorityDashboard(input: {
  cadenceRules: BossServiceCadenceRule[]
  mails: ResumeMailRecord[]
  pipeline: BossRecruitingPipeline
  ratings: BossResumeRating[]
}): RecruitingPriorityDashboard {
  const mailCandidates = input.ratings.map((rating, index): RecruitingWorkCandidate => {
    const mail = input.mails[index]
    const hasManualFlag = rating.manualReviewFlags.length > 0 || rating.autoFlow === 'manualReviewQueue'
    const ready = rating.autoFlow === 'inviteQueue'

    return {
      autoFlow: rating.autoFlow,
      channel: '邮箱',
      gradeCode: rating.gradeCode,
      id: mail?.id ?? `mail-rating-${index + 1}`,
      name: rating.candidateName,
      nextAction: hasManualFlag ? '进入人工复核，确认合规边界' : ready ? '生成邀约草稿，等待HR确认' : '归档或继续观察',
      role: rating.targetRole,
      score: rating.totalScore,
      status: hasManualFlag ? 'manualReview' : ready ? 'inviteDraft' : 'new',
      warnings: rating.manualReviewFlags.map((flag) => flag.label),
    }
  })

  const pipelineCandidates = input.pipeline.candidates.map((candidate): RecruitingWorkCandidate => {
    const manualStatus = candidate.invitationDraft?.manualStatus
    const status: RecruitingWorkStatus =
      manualStatus === 'confirmed'
        ? 'confirmed'
        : manualStatus === 'timedOutAiDraftNeedsReview'
          ? 'manualReview'
          : candidate.invitationDraft
            ? 'inviteDraft'
            : 'new'

    return {
      autoFlow: manualStatus ?? 'pipeline',
      channel: 'BOSS',
      gradeCode: bossGradeCode(candidate.grade),
      id: candidate.candidateId,
      name: candidate.name,
      nextAction: nextCandidateAction(status),
      role: candidate.targetRole,
      score: candidate.resumeScore.total,
      status,
      warnings: candidate.reasons.filter((reason) => /人工|薪酬|确认|复核|风险/.test(reason)),
    }
  })

  const candidates = [...pipelineCandidates, ...mailCandidates].sort((left, right) => statusWeight(right.status) - statusWeight(left.status) || right.score - left.score)
  const touchQueue = buildTouchQueue(candidates, input.cadenceRules)
  const touchAccounts = input.cadenceRules.map((rule) => buildTouchAccount(rule, touchQueue))
  const averageTouchUsage = touchAccounts.length
    ? Math.round(touchAccounts.reduce((sum, account) => sum + usagePercent(account), 0) / touchAccounts.length)
    : 0

  return {
    actionPlan: [
      '先处理人工复核，再确认高分邀约草稿。',
      'BOSS触达和岗位刷新只进授权接口或人工确认队列。',
      '邮件简历优先结构化评分，A档候选人优先邀约。',
      '低风险任务自动流转到下一位，高风险任务暂停并提醒值班人。',
    ],
    candidates,
    complianceNote: '当前模块只生成草稿、队列和人工确认任务；不做绕过平台规则的自动外发。',
    summary: {
      averageTouchUsage,
      confirmed: candidates.filter((candidate) => candidate.status === 'confirmed' || candidate.status === 'scheduled').length,
      manualReview: candidates.filter((candidate) => candidate.status === 'manualReview').length,
      readyToInvite: candidates.filter((candidate) => candidate.status === 'inviteDraft').length,
      touchQueueSize: touchQueue.filter((item) => isActiveTouchStatus(item.status)).length,
      totalCandidates: candidates.length,
    },
    touchAccounts,
    touchQueue,
  }
}

export function applyRecruitingPriorityWorkflowState(
  dashboard: RecruitingPriorityDashboard,
  state: RecruitingPriorityWorkflowState,
): RecruitingPriorityDashboard {
  const candidates = dashboard.candidates
    .map((candidate) => {
      const status = state.candidateStatusOverrides[candidate.id] ?? candidate.status

      return {
        ...candidate,
        nextAction: nextCandidateAction(status),
        status,
      }
    })
    .sort((left, right) => statusWeight(right.status) - statusWeight(left.status) || right.score - left.score)
  const touchQueue = dashboard.touchQueue.map((item) => ({
    ...item,
    status: state.touchStatusOverrides[item.id] ?? item.status,
  }))
  const activeTouchQueueSize = touchQueue.filter((item) => isActiveTouchStatus(item.status)).length

  return {
    ...dashboard,
    candidates,
    summary: {
      ...dashboard.summary,
      confirmed: candidates.filter((candidate) => candidate.status === 'confirmed' || candidate.status === 'scheduled').length,
      manualReview: candidates.filter((candidate) => candidate.status === 'manualReview').length,
      readyToInvite: candidates.filter((candidate) => candidate.status === 'inviteDraft').length,
      touchQueueSize: activeTouchQueueSize,
    },
    touchQueue,
  }
}

export function updateCandidateWorkflowState(
  state: RecruitingPriorityWorkflowState,
  candidateId: string,
  status: RecruitingWorkStatus,
  note: string,
  now = new Date().toISOString(),
): RecruitingPriorityWorkflowState {
  return {
    candidateStatusOverrides: {
      ...state.candidateStatusOverrides,
      [candidateId]: status,
    },
    operationLog: appendOperation(state, {
      action: `候选人状态改为${nextCandidateStatusLabel(status)}`,
      at: now,
      id: `candidate-${candidateId}-${now}`,
      note,
      targetId: candidateId,
      targetType: 'candidate',
    }),
    touchStatusOverrides: state.touchStatusOverrides,
  }
}

export function updateTouchWorkflowState(
  state: RecruitingPriorityWorkflowState,
  touchId: string,
  status: RecruitingTouchStatus,
  note: string,
  now = new Date().toISOString(),
): RecruitingPriorityWorkflowState {
  return {
    candidateStatusOverrides: state.candidateStatusOverrides,
    operationLog: appendOperation(state, {
      action: `触达状态改为${nextTouchStatusLabel(status)}`,
      at: now,
      id: `touch-${touchId}-${now}`,
      note,
      targetId: touchId,
      targetType: 'touch',
    }),
    touchStatusOverrides: {
      ...state.touchStatusOverrides,
      [touchId]: status,
    },
  }
}

export function resetRecruitingPriorityWorkflowState(): RecruitingPriorityWorkflowState {
  return {
    candidateStatusOverrides: {},
    operationLog: [],
    touchStatusOverrides: {},
  }
}

function buildTouchQueue(candidates: RecruitingWorkCandidate[], cadenceRules: BossServiceCadenceRule[]): RecruitingTouchQueueItem[] {
  const candidateQueue = candidates.map((candidate): RecruitingTouchQueueItem => {
    if (candidate.status === 'manualReview') {
      return {
        action: 'invite',
        candidateId: candidate.id,
        candidateName: candidate.name,
        id: `review-${candidate.id}`,
        priority: 'manualReview',
        reason: candidate.warnings[0] ?? '需要HR确认后再继续',
        status: 'needsHuman',
      }
    }

    if (candidate.status === 'inviteDraft') {
      return {
        action: 'invite',
        candidateId: candidate.id,
        candidateName: candidate.name,
        id: `invite-${candidate.id}`,
        priority: candidate.score >= 85 ? 'urgent' : 'high',
        reason: '已生成邀约草稿，等待人工确认发送',
        status: 'needsHuman',
      }
    }

    if (candidate.status === 'confirmed') {
      return {
        action: 'invite',
        candidateId: candidate.id,
        candidateName: candidate.name,
        id: `confirmed-${candidate.id}`,
        priority: 'high',
        reason: 'HR已确认，可安排面试跟进',
        status: 'confirmed',
      }
    }

    return {
      action: 'greeting',
      candidateId: candidate.id,
      candidateName: candidate.name,
      id: `greeting-${candidate.id}`,
      priority: 'normal',
      reason: '进入合规打招呼或继续沟通队列',
      status: 'queued',
    }
  })

  const refreshQueue = cadenceRules
    .filter((rule) => rule.action === 'jobRefresh')
    .map((rule): RecruitingTouchQueueItem => ({
      action: 'jobRefresh',
      candidateName: rule.title,
      id: `refresh-${rule.id}`,
      priority: 'normal',
      reason: `按窗口 ${rule.activeWindow} 刷新岗位，今日上限 ${rule.dailyLimit}`,
      status: rule.requiresHumanConfirmation ? 'needsHuman' : 'queued',
    }))

  return [...candidateQueue, ...refreshQueue].sort((left, right) => priorityWeight(right.priority) - priorityWeight(left.priority))
}

function buildTouchAccount(rule: BossServiceCadenceRule, queue: RecruitingTouchQueueItem[]): RecruitingTouchAccount {
  const relatedQueueSize = queue.filter((item) =>
    rule.action === 'greeting' ? item.action === 'greeting' || item.action === 'invite' : item.action === 'jobRefresh',
  ).length
  const used = Math.min(rule.dailyLimit, relatedQueueSize)
  const remaining = Math.max(0, rule.dailyLimit - used)

  return {
    activeWindow: rule.activeWindow,
    id: rule.id,
    limit: rule.dailyLimit,
    remaining,
    ruleTitle: rule.title,
    status: remaining === 0 ? '已满额' : rule.requiresHumanConfirmation ? '需人工确认' : '可执行',
    used,
  }
}

function bossGradeCode(grade: string) {
  if (grade.includes('猎头') || grade.includes('争取')) return 'A9'
  if (grade.includes('邀约')) return 'A8'
  if (grade.includes('聊天')) return 'B7'
  if (grade.includes('收藏')) return 'B5'
  return 'C3'
}

function nextCandidateAction(status: RecruitingWorkStatus) {
  if (status === 'confirmed') return '进入面试安排与到场确认'
  if (status === 'manualReview') return '人工确认敏感项、薪酬或超时草稿'
  if (status === 'inviteDraft') return '确认邀约渠道、时间和话术'
  if (status === 'scheduled') return '等待面试提醒和移动端确认'
  return '继续触达、补简历或进入人才库'
}

function appendOperation(
  state: RecruitingPriorityWorkflowState,
  operation: RecruitingPriorityOperation,
): RecruitingPriorityOperation[] {
  return [operation, ...state.operationLog].slice(0, 30)
}

function isActiveTouchStatus(status: RecruitingTouchStatus) {
  return status === 'queued' || status === 'needsHuman' || status === 'confirmed'
}

function nextCandidateStatusLabel(status: RecruitingWorkStatus) {
  return {
    confirmed: '已确认',
    inviteDraft: '邀约草稿',
    manualReview: '人工复核',
    new: '新进入',
    scheduled: '已排期',
  }[status]
}

function nextTouchStatusLabel(status: RecruitingTouchStatus) {
  return {
    confirmed: '已确认',
    done: '已完成',
    needsHuman: '待人工',
    paused: '已暂停',
    queued: '排队中',
  }[status]
}

function statusWeight(status: RecruitingWorkStatus) {
  return {
    manualReview: 5,
    inviteDraft: 4,
    confirmed: 3,
    scheduled: 2,
    new: 1,
  }[status]
}

function priorityWeight(priority: RecruitingTouchPriority) {
  return {
    urgent: 4,
    manualReview: 3,
    high: 2,
    normal: 1,
  }[priority]
}

function usagePercent(account: RecruitingTouchAccount) {
  if (account.limit <= 0) return 0
  return Math.min(100, Math.round((account.used / account.limit) * 100))
}
