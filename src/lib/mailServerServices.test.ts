import { describe, expect, it } from 'vitest'
import {
  buildMailInvitationDraft,
  buildMailServerDashboard,
  createMailSendQueueItem,
  defaultMailServerAccounts,
  defaultResumeMailBatch,
  parseResumeMailToRatingInput,
  validateMailServerAccount,
} from './mailServerServices'

describe('mail server services', () => {
  it('validates mailbox accounts without exposing passwords in the frontend model', () => {
    const configured = validateMailServerAccount(defaultMailServerAccounts[0])
    const incomplete = validateMailServerAccount({
      ...defaultMailServerAccounts[0],
      credentialMode: 'notConfigured',
      inboundHost: '',
      outboundHost: '',
    })

    expect(configured).toEqual({ ok: true, warnings: [] })
    expect(incomplete.ok).toBe(false)
    expect(incomplete.warnings).toEqual(expect.arrayContaining(['未配置授权方式', '缺少收件服务器', '缺少发件服务器']))
    expect(JSON.stringify(defaultMailServerAccounts)).not.toMatch(/password|密码|secret/i)
  })

  it('parses resume email into rating input and keeps sensitive signals manual-review only', () => {
    const parsed = parseResumeMailToRatingInput(defaultResumeMailBatch[0])

    expect(parsed.candidateName).toBe('邮箱导入财务经理')
    expect(parsed.targetRole).toBe('财务经理')
    expect(parsed.educationLevel).toBe('硕士')
    expect(parsed.workRelevance).toBe('deep')
    expect(parsed.sensitiveObservations).toEqual(expect.arrayContaining(['identityCreditLegalLookup']))
  })

  it('builds formal email invitation drafts from mailbox resume rating', () => {
    const ratingInput = parseResumeMailToRatingInput(defaultResumeMailBatch[0])
    const draft = buildMailInvitationDraft({
      account: defaultMailServerAccounts[0],
      mail: defaultResumeMailBatch[0],
      ratingInput,
    })

    expect(draft.channel).toBe('email')
    expect(draft.subject).toBe('黑卫士科技-财务经理初试邀约')
    expect(draft.body).toContain('请回复可面试时间')
    expect(draft.body).toContain('姓名、应聘岗位、最新简历')
  })

  it('creates a human-confirmed send queue item for high-rated mailbox resumes', () => {
    const cleanMail = {
      ...defaultResumeMailBatch[0],
      body: '候选人硕士学历，财务专业，9年财务经理经验，7年同业经验。期望薪资匹配，可线上初试，业绩可佐证。',
    }
    const ratingInput = parseResumeMailToRatingInput(cleanMail)
    const queueItem = createMailSendQueueItem({
      account: defaultMailServerAccounts[0],
      mail: cleanMail,
      now: '2026-06-28T22:20:00+08:00',
      ratingInput,
    })

    expect(queueItem.status).toBe('待HR确认')
    expect(queueItem.gradeCode).toMatch(/^A|B|C/)
    expect(queueItem.to).toBe('finance.candidate@example.com')
    expect(queueItem.auditNote).toContain('人工确认后发送')
  })

  it('summarizes receive, rating and sending queues for the standalone dashboard', () => {
    const dashboard = buildMailServerDashboard({
      accounts: defaultMailServerAccounts,
      mails: defaultResumeMailBatch,
    })

    expect(dashboard.accountCount).toBe(2)
    expect(dashboard.receivedResumeCount).toBe(defaultResumeMailBatch.length)
    expect(dashboard.readyToInviteCount).toBeGreaterThan(0)
    expect(dashboard.manualReviewCount).toBeGreaterThan(0)
    expect(dashboard.securityBoundary).toContain('前端不保存明文密码')
  })
})
