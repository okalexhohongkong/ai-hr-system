export type BossServiceAction = 'greeting' | 'jobRefresh'
export type BossServiceExecutionMode = 'authorizedInterface' | 'browserAssistReminder' | 'humanConfirmedQueue'

export type BossServiceCadenceRule = {
  action: BossServiceAction
  activeWindow: string
  dailyLimit: number
  defaultEnabled: boolean
  executionMode: BossServiceExecutionMode
  id: string
  manualOverrideEnabled: boolean
  minIntervalMinutes: number
  requiresHumanConfirmation: boolean
  safetyStops: string[]
  title: string
}

export type BossCadenceValidation = {
  ok: boolean
  warnings: string[]
}

export type BossResumeRelevance = 'deep' | 'direct' | 'indirect' | 'unrelated' | 'unknown'
export type BossTalentLayer = '决策层' | '高层' | '管理层' | '技术层' | '业务层' | '执行层' | '基层'
export type BossResumeEducationLevel = '高中及以下' | '大专' | '本科' | '硕士' | '博士'
export type BossResumePerformanceEvidence = 'none' | 'claimed' | 'documented' | 'exceptional'
export type BossResumeAlignment = 'aligned' | 'mismatch' | 'unknown'
export type BossResumeGradeBand = 'A' | 'B' | 'C'
export type BossResumeAutoFlow = 'archiveOnly' | 'continueQueue' | 'inviteQueue' | 'manualReviewQueue'
export type BossSensitiveObservation =
  | 'birthplaceOrLocalIdentity'
  | 'criminalOrCourtRecord'
  | 'healthOrDisability'
  | 'identityCreditLegalLookup'
  | 'maritalOrFertility'
  | 'militaryOrProtectedStatus'

export type BossManualReviewFlag = {
  detail: string
  id: string
  kind: 'complianceManualReview' | 'sensitiveManualReview' | 'workPatternReview'
  label: string
  scoreImpact: number
}

export type BossResumeRatingInput = {
  candidateName: string
  commuteAlignment: BossResumeAlignment
  educationLevel: BossResumeEducationLevel
  hasStableCustomerResources: boolean
  jobTenuresMonths?: number[]
  majorRelevance: BossResumeRelevance
  patentsOrIpCount: number
  performanceEvidence: BossResumePerformanceEvidence
  resumeText?: string
  salaryAlignment: BossResumeAlignment
  sameIndustryYears: number
  sensitiveObservations?: BossSensitiveObservation[]
  talentLayer: BossTalentLayer
  targetRole: string
  workRelevance: BossResumeRelevance
  yearsExperience: number
}

export type BossResumeRating = {
  autoFlow: BossResumeAutoFlow
  candidateName: string
  componentScores: {
    achievement: number
    alignment: number
    education: number
    experience: number
    stability: number
    workRelevance: number
  }
  gradeBand: BossResumeGradeBand
  gradeCode: string
  invitationChannels: string[]
  level: number
  manualReviewFlags: BossManualReviewFlag[]
  reasons: string[]
  talentLayer: BossTalentLayer
  targetRole: string
  totalScore: number
}

export type BossAutomationServiceDashboard = {
  autoAdvanceCount: number
  cadenceWarnings: string[]
  complianceBoundary: string
  inviteReadyCount: number
  manualReviewCount: number
  serviceCount: number
}

export type BossRpaObservationKind =
  | 'button'
  | 'captcha'
  | 'input'
  | 'mathChallenge'
  | 'pageText'
  | 'riskPopup'
  | 'sliderChallenge'

export type BossRpaObservation = {
  id: string
  kind: BossRpaObservationKind
  label?: string
  selectorHint?: string
  text?: string
}

export type BossRpaAssistAction = {
  id: string
  note: string
  target?: string
  text?: string
  type: 'captureScreenshot' | 'pauseAndAlert' | 'queueHumanConfirmation' | 'readScreen'
}

export type BossRpaAssistPlan = {
  actions: BossRpaAssistAction[]
  alertTargets: string[]
  disallowedAutomation: string[]
  guardrails: string[]
  requiresHumanConfirmation: boolean
}

export const defaultBossRpaAlertTargets = ['管理员', '值班HR', '账号负责人']

export const defaultBossRpaGuardrails = [
  '只在已授权账号和已授权招聘平台页面内执行',
  '点击、输入和外发前进入人工确认队列',
  '遇到平台风控、验证码、滑块或数学题立即暂停并报警',
  '保留页面识别结果、操作草稿、人工确认人和时间记录',
]

export const bossRpaDisallowedAutomation = [
  '验证码/滑块/数学题自动破解',
  '拟人化规避平台风控',
  '绕过平台限制的自动外发',
]

export const defaultBossServiceCadenceRules: BossServiceCadenceRule[] = [
  {
    action: 'greeting',
    activeWindow: '09:30-12:00 / 14:00-18:00',
    dailyLimit: 30,
    defaultEnabled: true,
    executionMode: 'humanConfirmedQueue',
    id: 'greeting-human-confirmed',
    manualOverrideEnabled: true,
    minIntervalMinutes: 10,
    requiresHumanConfirmation: true,
    safetyStops: ['平台风险提示', '验证码/登录异常', '候选人明确拒绝', '账号额度不足'],
    title: 'BOSS打招呼人工确认队列',
  },
  {
    action: 'greeting',
    activeWindow: '10:00-11:30 / 15:00-17:30',
    dailyLimit: 18,
    defaultEnabled: true,
    executionMode: 'browserAssistReminder',
    id: 'greeting-browser-assist',
    manualOverrideEnabled: true,
    minIntervalMinutes: 18,
    requiresHumanConfirmation: true,
    safetyStops: ['平台风险提示', '验证码/登录异常', '页面结构变化', '候选人明确拒绝'],
    title: '浏览器辅助打招呼提醒',
  },
  {
    action: 'jobRefresh',
    activeWindow: '09:00 / 12:30 / 16:30 / 20:00',
    dailyLimit: 4,
    defaultEnabled: true,
    executionMode: 'authorizedInterface',
    id: 'job-refresh-authorized',
    manualOverrideEnabled: true,
    minIntervalMinutes: 120,
    requiresHumanConfirmation: false,
    safetyStops: ['平台风险提示', '账号额度不足', '岗位审核中', '管理员暂停'],
    title: '岗位刷新授权接口/提醒',
  },
]

export const defaultBossMailboxResumeSamples: BossResumeRatingInput[] = [
  {
    candidateName: '邮箱导入财务经理',
    commuteAlignment: 'aligned',
    educationLevel: '硕士',
    hasStableCustomerResources: false,
    jobTenuresMonths: [48, 60],
    majorRelevance: 'deep',
    patentsOrIpCount: 0,
    performanceEvidence: 'exceptional',
    salaryAlignment: 'aligned',
    sameIndustryYears: 7,
    talentLayer: '管理层',
    targetRole: '财务经理',
    workRelevance: 'deep',
    yearsExperience: 9,
  },
  {
    candidateName: '邮箱导入技术骨干',
    commuteAlignment: 'unknown',
    educationLevel: '本科',
    hasStableCustomerResources: false,
    jobTenuresMonths: [32, 30, 40],
    majorRelevance: 'direct',
    patentsOrIpCount: 4,
    performanceEvidence: 'documented',
    salaryAlignment: 'aligned',
    sameIndustryYears: 4,
    talentLayer: '技术层',
    targetRole: 'AI系统开发',
    workRelevance: 'direct',
    yearsExperience: 6,
  },
  {
    candidateName: '邮箱导入待复核销售',
    commuteAlignment: 'aligned',
    educationLevel: '本科',
    hasStableCustomerResources: true,
    jobTenuresMonths: [11, 12, 10, 13],
    majorRelevance: 'indirect',
    patentsOrIpCount: 0,
    performanceEvidence: 'claimed',
    resumeText: '简历中出现婚育和本地人描述，需要人工合规复核。',
    salaryAlignment: 'aligned',
    sameIndustryYears: 2,
    talentLayer: '业务层',
    targetRole: '业务经理',
    workRelevance: 'direct',
    yearsExperience: 5,
  },
]

const sensitiveObservationLabels: Record<BossSensitiveObservation, string> = {
  birthplaceOrLocalIdentity: '籍贯/本地身份/户籍信息',
  criminalOrCourtRecord: '犯罪、法院或裁判文书信息',
  healthOrDisability: '疾病、体检、残疾或健康信息',
  identityCreditLegalLookup: '身份证、征信或外部合法性核验',
  maritalOrFertility: '婚育、孕育或家庭生育信息',
  militaryOrProtectedStatus: '军人、退役军人或其他受保护身份',
}

export function validateBossCadenceRule(rule: BossServiceCadenceRule): BossCadenceValidation {
  const warnings: string[] = []

  if (rule.action === 'greeting' && rule.dailyLimit > 60) {
    warnings.push('日触达上限过高，需要降频或拆分人工确认批次。')
  }
  if (rule.minIntervalMinutes < 8) {
    warnings.push('间隔过短，容易超出平台限频或形成异常操作。')
  }
  if (rule.action === 'greeting' && !rule.requiresHumanConfirmation) {
    warnings.push('打招呼必须进入人工确认队列，不能直接自动外发。')
  }
  if (rule.action === 'jobRefresh' && rule.dailyLimit > 8) {
    warnings.push('岗位刷新次数过高，建议按平台允许频率和人工设置执行。')
  }

  return {
    ok: warnings.length === 0,
    warnings,
  }
}

export function rateBossMailboxResume(input: BossResumeRatingInput): BossResumeRating {
  const componentScores = {
    achievement: achievementScore(input.performanceEvidence, input.patentsOrIpCount, input.hasStableCustomerResources),
    alignment: alignmentScore(input.salaryAlignment, input.commuteAlignment),
    education: educationScore(input.educationLevel, input.majorRelevance),
    experience: experienceScore(input.yearsExperience, input.sameIndustryYears),
    stability: stabilityScore(input.jobTenuresMonths),
    workRelevance: relevanceScore(input.workRelevance, 24),
  }
  const jobHopFlag = repeatedAnnualJobHop(input.jobTenuresMonths)
    ? [
        {
          detail: '连续多段工作都接近一年或不足一年，需要人工确认是否存在稳定性风险。',
          id: 'regular-annual-job-hop',
          kind: 'workPatternReview' as const,
          label: '规律性一年左右跳槽',
          scoreImpact: -10,
        },
      ]
    : []
  const manualReviewFlags = [...jobHopFlag, ...sensitiveManualReviewFlags(input)]
  const totalScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        componentScores.education +
          componentScores.workRelevance +
          componentScores.experience +
          componentScores.stability +
          componentScores.achievement +
          componentScores.alignment +
          jobHopFlag.reduce((sum, flag) => sum + flag.scoreImpact, 0),
      ),
    ),
  )
  const gradeBand = classifyGradeBand(totalScore)
  const level = classifyGradeLevel(totalScore)
  const autoFlow = classifyAutoFlow(totalScore, gradeBand, manualReviewFlags, input.salaryAlignment, input.commuteAlignment)

  return {
    autoFlow,
    candidateName: input.candidateName,
    componentScores,
    gradeBand,
    gradeCode: `${gradeBand}${level}`,
    invitationChannels: ['邮箱邀约', '短信提醒', '电话跟进', '平台账号编号内消息'],
    level,
    manualReviewFlags,
    reasons: buildResumeReasons(input, componentScores, totalScore),
    talentLayer: input.talentLayer,
    targetRole: input.targetRole,
    totalScore,
  }
}

export function buildBossAutomationServiceDashboard(input: {
  cadenceRules: BossServiceCadenceRule[]
  resumeRatings: BossResumeRating[]
}): BossAutomationServiceDashboard {
  const cadenceWarnings = input.cadenceRules.flatMap((rule) => validateBossCadenceRule(rule).warnings)

  return {
    autoAdvanceCount: input.resumeRatings.filter((rating) => rating.autoFlow === 'continueQueue' || rating.autoFlow === 'inviteQueue').length,
    cadenceWarnings,
    complianceBoundary: '只做授权接口、人工确认队列、邮箱简历结构化、评分分级和邀约草稿；不做绕过平台规则的自动化外挂。',
    inviteReadyCount: input.resumeRatings.filter((rating) => rating.autoFlow === 'inviteQueue').length,
    manualReviewCount: input.resumeRatings.filter((rating) => rating.autoFlow === 'manualReviewQueue').length,
    serviceCount: input.cadenceRules.length,
  }
}

export function buildBossRpaAssistPlan(observations: BossRpaObservation[]): BossRpaAssistPlan {
  return {
    actions: observations.map((observation) => {
      if (isBlockingRpaObservation(observation.kind)) {
        return {
          id: observation.id,
          note: `${observation.text || observation.label || '平台校验'}：暂停RPA并通知管理员和值班人处理。`,
          target: observation.label,
          type: 'pauseAndAlert',
        }
      }

      if (observation.kind === 'pageText') {
        return {
          id: observation.id,
          note: '识别页面文字并生成结构化摘要，不直接操作页面。',
          text: observation.text,
          type: 'readScreen',
        }
      }

      return {
        id: observation.id,
        note: '生成鼠标/键盘辅助动作草稿，等待人工确认后执行。',
        target: observation.selectorHint ?? observation.label,
        text: observation.kind === 'input' ? observation.text : undefined,
        type: 'queueHumanConfirmation',
      }
    }),
    alertTargets: defaultBossRpaAlertTargets,
    disallowedAutomation: bossRpaDisallowedAutomation,
    guardrails: defaultBossRpaGuardrails,
    requiresHumanConfirmation: true,
  }
}

function isBlockingRpaObservation(kind: BossRpaObservationKind) {
  return kind === 'captcha' || kind === 'sliderChallenge' || kind === 'mathChallenge' || kind === 'riskPopup'
}

function educationScore(level: BossResumeEducationLevel, relevance: BossResumeRelevance): number {
  const educationBase: Record<BossResumeEducationLevel, number> = {
    博士: 12,
    硕士: 11,
    本科: 9,
    大专: 6,
    高中及以下: 3,
  }

  return educationBase[level] + relevanceScore(relevance, 8)
}

function relevanceScore(relevance: BossResumeRelevance, max: number): number {
  const ratio: Record<BossResumeRelevance, number> = {
    deep: 1,
    direct: 0.82,
    indirect: 0.55,
    unknown: 0.35,
    unrelated: 0.12,
  }

  return Math.round(max * ratio[relevance])
}

function experienceScore(yearsExperience: number, sameIndustryYears: number): number {
  const yearScore = Math.min(10, Math.max(0, yearsExperience) * 1.25)
  const industryScore = Math.min(8, Math.max(0, sameIndustryYears) * 1.35)

  return Math.round(yearScore + industryScore)
}

function stabilityScore(jobTenuresMonths: number[] | undefined): number {
  if (!jobTenuresMonths?.length) return 8
  if (repeatedAnnualJobHop(jobTenuresMonths)) return 2
  const averageTenure = jobTenuresMonths.reduce((sum, months) => sum + months, 0) / jobTenuresMonths.length
  if (averageTenure >= 42) return 12
  if (averageTenure >= 30) return 10
  if (averageTenure >= 20) return 7
  return 4
}

function achievementScore(
  performanceEvidence: BossResumePerformanceEvidence,
  patentsOrIpCount: number,
  hasStableCustomerResources: boolean,
): number {
  const evidenceScore: Record<BossResumePerformanceEvidence, number> = {
    exceptional: 15,
    documented: 11,
    claimed: 7,
    none: 2,
  }
  const patentScore = Math.min(6, Math.max(0, patentsOrIpCount) * 2)
  const customerScore = hasStableCustomerResources ? 4 : 0

  return Math.min(25, evidenceScore[performanceEvidence] + patentScore + customerScore)
}

function alignmentScore(salaryAlignment: BossResumeAlignment, commuteAlignment: BossResumeAlignment): number {
  const salaryScore = salaryAlignment === 'aligned' ? 6 : salaryAlignment === 'unknown' ? 3 : 0
  const commuteScore = commuteAlignment === 'aligned' ? 4 : commuteAlignment === 'unknown' ? 2 : 0

  return salaryScore + commuteScore
}

function repeatedAnnualJobHop(jobTenuresMonths: number[] | undefined): boolean {
  if (!jobTenuresMonths || jobTenuresMonths.length < 3) return false
  return jobTenuresMonths.filter((months) => months <= 14).length >= 3
}

function sensitiveManualReviewFlags(input: BossResumeRatingInput): BossManualReviewFlag[] {
  const observations = new Set(input.sensitiveObservations ?? [])

  for (const observation of detectSensitiveObservations(input.resumeText ?? '')) {
    observations.add(observation)
  }

  return Array.from(observations).map((observation) => ({
    detail: '此类信息不进入自动评分或自动淘汰，只进入合规提示、岗位必要条件或授权背景核验的人工复核。',
    id: observation,
    kind: observation === 'identityCreditLegalLookup' || observation === 'criminalOrCourtRecord' ? 'complianceManualReview' : 'sensitiveManualReview',
    label: sensitiveObservationLabels[observation],
    scoreImpact: 0,
  }))
}

function detectSensitiveObservations(text: string): BossSensitiveObservation[] {
  const observations: BossSensitiveObservation[] = []
  if (/广州人|本地人|籍贯|户籍|身份证归属地/.test(text)) observations.push('birthplaceOrLocalIdentity')
  if (/婚育|已婚|未婚|生育|怀孕|子女/.test(text)) observations.push('maritalOrFertility')
  if (/疾病|病史|体检|肝炎|传染病|残疾/.test(text)) observations.push('healthOrDisability')
  if (/征信|身份证|裁判文书|背景调查/.test(text)) observations.push('identityCreditLegalLookup')
  if (/犯罪|坐过牢|斗殴|人身攻击|法院|判决/.test(text)) observations.push('criminalOrCourtRecord')
  if (/军人|退伍|退役/.test(text)) observations.push('militaryOrProtectedStatus')

  return Array.from(new Set(observations))
}

function classifyGradeBand(score: number): BossResumeGradeBand {
  if (score >= 80) return 'A'
  if (score >= 60) return 'B'
  return 'C'
}

function classifyGradeLevel(score: number): number {
  return Math.max(1, Math.min(9, Math.floor(score / 10)))
}

function classifyAutoFlow(
  score: number,
  gradeBand: BossResumeGradeBand,
  manualReviewFlags: BossManualReviewFlag[],
  salaryAlignment: BossResumeAlignment,
  commuteAlignment: BossResumeAlignment,
): BossResumeAutoFlow {
  if (manualReviewFlags.length || salaryAlignment === 'mismatch' || commuteAlignment === 'mismatch') return 'manualReviewQueue'
  if (gradeBand === 'A' && score >= 80) return 'inviteQueue'
  if (gradeBand === 'B') return 'continueQueue'
  return 'archiveOnly'
}

function buildResumeReasons(
  input: BossResumeRatingInput,
  componentScores: BossResumeRating['componentScores'],
  totalScore: number,
): string[] {
  const reasons = [
    `总分${totalScore}`,
    `学历专业${componentScores.education}分`,
    `岗位相关${componentScores.workRelevance}分`,
    `经验同业${componentScores.experience}分`,
    `稳定性${componentScores.stability}分`,
  ]

  if (input.workRelevance === 'deep') reasons.push('所学、所做、进修和行业经历深度一致')
  if (input.performanceEvidence === 'exceptional') reasons.push('业绩佐证强')
  if (input.patentsOrIpCount > 0) reasons.push(`知识产权/专利${input.patentsOrIpCount}项`)
  if (input.hasStableCustomerResources) reasons.push('有客户或业务资源佐证')

  return reasons
}
