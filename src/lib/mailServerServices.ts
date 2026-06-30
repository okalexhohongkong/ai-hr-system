import {
  composeInvitationMessage,
  defaultEmailInstructionModuleIds,
  type InvitationChannelType,
  type InvitationQueueStatus,
} from './invitationChannels'
import {
  rateBossMailboxResume,
  type BossResumeRating,
  type BossResumeRatingInput,
  type BossSensitiveObservation,
} from './bossAutomationServices'

export type MailServerProviderType = 'imapSmtp' | 'exchangeGraph' | 'gmailOAuth' | 'manualImport'
export type MailCredentialMode = 'oauth' | 'appPassword' | 'manualUpload' | 'notConfigured'

export type MailServerAccount = {
  id: string
  providerType: MailServerProviderType
  credentialMode: MailCredentialMode
  companyName: string
  accountEmail: string
  ownerName: string
  inboundHost?: string
  outboundHost?: string
  portSummary: string
  syncEnabled: boolean
  sendEnabled: boolean
  lastSyncAt?: string
}

export type ResumeMailRecord = {
  id: string
  from: string
  receivedAt: string
  subject: string
  body: string
  attachmentNames: string[]
  candidateName: string
  targetRole: string
  sourcePlatformAccount?: string
  bossArchiveId?: string
}

export type MailServerValidation = {
  ok: boolean
  warnings: string[]
}

export type MailInvitationDraft = {
  body: string
  channel: InvitationChannelType
  subject: string
}

export type MailSendQueueItem = {
  id: string
  accountEmail: string
  auditNote: string
  candidateName: string
  gradeCode: string
  rating: BossResumeRating
  status: InvitationQueueStatus
  subject: string
  to: string
  updatedAt: string
}

export type MailServerDashboard = {
  accountCount: number
  connectedCount: number
  manualReviewCount: number
  readyToInviteCount: number
  receivedResumeCount: number
  securityBoundary: string
}

export const defaultMailServerAccounts: MailServerAccount[] = [
  {
    accountEmail: 'hr@heiwenshi.ai',
    companyName: '黑卫士科技',
    credentialMode: 'oauth',
    id: 'heiwenshi-main-mailbox',
    inboundHost: 'imap.heiwenshi.ai',
    lastSyncAt: '2026-06-28T21:40:00+08:00',
    outboundHost: 'smtp.heiwenshi.ai',
    ownerName: '陈HR',
    portSummary: 'IMAP 993 / SMTP 465',
    providerType: 'imapSmtp',
    sendEnabled: true,
    syncEnabled: true,
  },
  {
    accountEmail: 'boss-resume@heiwenshi.ai',
    companyName: '黑卫士市场中心',
    credentialMode: 'manualUpload',
    id: 'boss-forward-mailbox',
    ownerName: '赵HR',
    portSummary: '人工导入/邮件转发解析',
    providerType: 'manualImport',
    sendEnabled: false,
    syncEnabled: true,
  },
]

export const defaultResumeMailBatch: ResumeMailRecord[] = [
  {
    attachmentNames: ['邮箱导入财务经理-简历.pdf'],
    body: '候选人硕士学历，财务专业，9年财务经理经验，7年同业经验。发件内容附带身份证授权核验材料，需人工确认授权边界。期望薪资匹配，可线上初试。',
    bossArchiveId: 'BOSS-20260628-FIN-001',
    candidateName: '邮箱导入财务经理',
    from: 'finance.candidate@example.com',
    id: 'resume-mail-finance-manager',
    receivedAt: '2026-06-28T20:40:00+08:00',
    sourcePlatformAccount: 'BOSS-业务招聘1号',
    subject: '邮箱导入财务经理-应聘财务经理-简历',
    targetRole: '财务经理',
  },
  {
    attachmentNames: ['AI系统开发-作品集.pdf', '专利清单.docx'],
    body: '候选人本科，计算机相关，6年AI系统开发，4年同业经验，有4项专利，项目业绩可佐证。薪资匹配，通勤待确认。',
    bossArchiveId: 'BOSS-20260628-TECH-002',
    candidateName: '邮箱导入技术骨干',
    from: 'tech.candidate@example.com',
    id: 'resume-mail-tech-lead',
    receivedAt: '2026-06-28T21:05:00+08:00',
    sourcePlatformAccount: 'BOSS-技术招聘2号',
    subject: '邮箱导入技术骨干-应聘AI系统开发',
    targetRole: 'AI系统开发',
  },
  {
    attachmentNames: ['业务经理简历.pdf'],
    body: '候选人本科，业务经理经验5年，有客户资源。简历提到本地人、婚育和连续一年左右跳槽，需要合规人工复核。',
    candidateName: '邮箱导入待复核销售',
    from: 'sales.candidate@example.com',
    id: 'resume-mail-sales-review',
    receivedAt: '2026-06-28T21:30:00+08:00',
    sourcePlatformAccount: 'BOSS-销售招聘3号',
    subject: '邮箱导入待复核销售-应聘业务经理',
    targetRole: '业务经理',
  },
]

export function validateMailServerAccount(account: MailServerAccount): MailServerValidation {
  const warnings: string[] = []

  if (!account.companyName.trim()) warnings.push('缺少公司主体')
  if (!account.accountEmail.trim()) warnings.push('缺少邮箱账号')
  if (!account.ownerName.trim()) warnings.push('缺少负责人')
  if (account.credentialMode === 'notConfigured') warnings.push('未配置授权方式')
  if (account.providerType !== 'manualImport' && !account.inboundHost?.trim()) warnings.push('缺少收件服务器')
  if (account.sendEnabled && !account.outboundHost?.trim()) warnings.push('缺少发件服务器')

  return {
    ok: warnings.length === 0,
    warnings,
  }
}

export function parseResumeMailToRatingInput(mail: ResumeMailRecord): BossResumeRatingInput {
  const text = `${mail.subject} ${mail.body}`
  const targetRole = mail.targetRole

  return {
    candidateName: mail.candidateName,
    commuteAlignment: /通勤待确认|距离待确认/.test(text) ? 'unknown' : 'aligned',
    educationLevel: detectEducationLevel(text),
    hasStableCustomerResources: /客户资源|固定客户|客户/.test(text),
    jobTenuresMonths: /一年左右跳槽|连续一年/.test(text) ? [11, 12, 10, 13] : [36, 48],
    majorRelevance: detectRelevance(text, targetRole),
    patentsOrIpCount: detectPatentCount(text),
    performanceEvidence: /业绩可佐证|成果可佐证|专利|奖项|exceptional/i.test(text) ? 'documented' : /业绩|成果|客户资源/.test(text) ? 'claimed' : 'none',
    resumeText: text,
    salaryAlignment: /薪资不匹配|薪酬不匹配|预算不匹配/.test(text) ? 'mismatch' : /薪资匹配|期望薪资匹配|薪酬匹配/.test(text) ? 'aligned' : 'unknown',
    sameIndustryYears: detectYears(text, /(\d+)年同业/),
    sensitiveObservations: detectMailSensitiveObservations(text),
    talentLayer: targetRole.includes('经理') ? '管理层' : targetRole.includes('开发') || targetRole.includes('技术') ? '技术层' : '业务层',
    targetRole,
    workRelevance: detectRelevance(text, targetRole),
    yearsExperience: detectYears(text, /(\d+)年(?:财务经理|AI系统开发|业务经理|工作|经验)/),
  }
}

export function buildMailInvitationDraft(input: {
  account: MailServerAccount
  mail: ResumeMailRecord
  ratingInput: BossResumeRatingInput
}): MailInvitationDraft {
  const draft = composeInvitationMessage({
    candidateName: input.mail.candidateName,
    channelType: 'email',
    companyName: input.account.companyName,
    contactAccount: input.account.accountEmail,
    instructionModuleIds: defaultEmailInstructionModuleIds,
    jobName: input.mail.targetRole,
    stage: '初试邀约',
  })

  return {
    body: `${draft.body}\n\n请回复可面试时间，并在邮件标题或正文中写明姓名、应聘岗位、最新简历、平台档案编号或BOSS账号编号，便于系统归档。`,
    channel: 'email',
    subject: draft.subject,
  }
}

export function createMailSendQueueItem(input: {
  account: MailServerAccount
  mail: ResumeMailRecord
  now?: string
  ratingInput: BossResumeRatingInput
}): MailSendQueueItem {
  const rating = rateBossMailboxResume(input.ratingInput)
  const draft = buildMailInvitationDraft(input)

  return {
    accountEmail: input.account.accountEmail,
    auditNote: '系统只生成邮件草稿和发送队列，人工确认后发送；敏感或授权核验信息进入人工复核。',
    candidateName: input.mail.candidateName,
    gradeCode: rating.gradeCode,
    id: `mail-send-${input.mail.id}`,
    rating,
    status: rating.autoFlow === 'manualReviewQueue' ? '人工复核' : '待HR确认',
    subject: draft.subject,
    to: input.mail.from,
    updatedAt: input.now ?? new Date().toISOString(),
  }
}

export function buildMailServerDashboard(input: {
  accounts: MailServerAccount[]
  mails: ResumeMailRecord[]
}): MailServerDashboard {
  const ratings = input.mails.map(parseResumeMailToRatingInput).map(rateBossMailboxResume)

  return {
    accountCount: input.accounts.length,
    connectedCount: input.accounts.filter((account) => validateMailServerAccount(account).ok && account.syncEnabled).length,
    manualReviewCount: ratings.filter((rating) => rating.autoFlow === 'manualReviewQueue').length,
    readyToInviteCount: ratings.filter((rating) => rating.autoFlow === 'inviteQueue').length,
    receivedResumeCount: input.mails.length,
    securityBoundary: '前端不保存明文密码或授权码；真实收发邮件由后端加密凭证、OAuth或应用专用授权码执行。',
  }
}

function detectEducationLevel(text: string): BossResumeRatingInput['educationLevel'] {
  if (/博士/.test(text)) return '博士'
  if (/硕士|研究生/.test(text)) return '硕士'
  if (/本科/.test(text)) return '本科'
  if (/大专/.test(text)) return '大专'
  return '高中及以下'
}

function detectRelevance(text: string, targetRole: string): BossResumeRatingInput['workRelevance'] {
  if (targetRole.includes('财务') && /财务专业|财务经理|一直.*财务|同业/.test(text)) return 'deep'
  if (targetRole.includes('开发') && /计算机|AI系统开发|专利|项目/.test(text)) return 'direct'
  if (targetRole.includes('业务') && /业务经理|客户资源|销售/.test(text)) return 'direct'
  if (/相关|间接/.test(text)) return 'indirect'
  return 'unknown'
}

function detectPatentCount(text: string) {
  const match = text.match(/(\d+)项专利|专利(\d+)项/)
  if (!match) return 0
  return Number(match[1] ?? match[2] ?? 0)
}

function detectYears(text: string, pattern: RegExp) {
  const match = text.match(pattern)
  return Math.max(0, Number(match?.[1] ?? 0))
}

function detectMailSensitiveObservations(text: string): BossSensitiveObservation[] {
  const observations: BossSensitiveObservation[] = []
  if (/身份证|授权核验|征信|裁判文书/.test(text)) observations.push('identityCreditLegalLookup')
  if (/本地人|籍贯|户籍|广州人/.test(text)) observations.push('birthplaceOrLocalIdentity')
  if (/婚育|已婚|未婚|生育|怀孕/.test(text)) observations.push('maritalOrFertility')
  if (/疾病|体检|残疾|传染病/.test(text)) observations.push('healthOrDisability')
  if (/犯罪|法院|判决|坐过牢/.test(text)) observations.push('criminalOrCourtRecord')

  return observations
}
