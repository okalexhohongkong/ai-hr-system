export type BackupScope =
  | '候选人和简历'
  | '组织架构'
  | '岗位发布'
  | '招聘账号'
  | '邀约和面试'
  | '评分和作业'
  | '系统设置'
  | 'Agent配置'

export type BackupTier = '本机实时保存' | '手动导出备份' | '外部Agent同步' | '云端容灾预留'

export type HotBackupType =
  | '时间胶囊备份'
  | '完整数据库备份'
  | '组织架构备份'
  | '节点协议端口备份'
  | '完整克隆机备份'

export type BackupPolicy = {
  failoverAction: string
  frequency: string
  id: string
  owner: string
  scope: BackupScope
  tier: BackupTier
}

export type AgentConnectorKind = 'recommended' | 'custom'
export type AgentConnectorStatus = '推荐接入' | '待配置' | '已启用'

export type AgentConnector = {
  capability: string[]
  endpointHint: string
  id: string
  kind: AgentConnectorKind
  name: string
  priority: number
  status: AgentConnectorStatus
}

export type HotBackupPolicy = {
  approvalNote: string
  id: string
  includedScopes: BackupScope[]
  minimumTopApprovals: number
  name: HotBackupType
  permissionLevel: '最高权限'
  riskLevel: '高' | '极高'
  scenario: string
}

export const defaultBackupPolicies: BackupPolicy[] = [
  {
    failoverAction: '从本机JSON备份恢复候选人、简历评分、邀约记录和分层状态。',
    frequency: '实时保存 + 每日导出',
    id: 'candidate-backup',
    owner: 'HR主管',
    scope: '候选人和简历',
    tier: '手动导出备份',
  },
  {
    failoverAction: '恢复公司、事业部、部门、小组、岗位和编制缺口。',
    frequency: '每次导入后保存',
    id: 'organization-backup',
    owner: '组织发展/HR',
    scope: '组织架构',
    tier: '本机实时保存',
  },
  {
    failoverAction: '恢复JD草稿、岗位发布卡片、账号版本和每日迭代记录。',
    frequency: '实时保存 + 发布前导出',
    id: 'publishing-backup',
    owner: '招聘负责人',
    scope: '岗位发布',
    tier: '手动导出备份',
  },
  {
    failoverAction: '保留账号绑定状态，不保存明文密码；异常时走人工重新授权。',
    frequency: '配置变更时记录',
    id: 'account-backup',
    owner: '系统管理员',
    scope: '招聘账号',
    tier: '云端容灾预留',
  },
  {
    failoverAction: '恢复预约队列、面试轮次、录音回档案和人工确认状态。',
    frequency: '关键动作后保存',
    id: 'interview-backup',
    owner: '面试负责人',
    scope: '邀约和面试',
    tier: '外部Agent同步',
  },
  {
    failoverAction: '恢复初试评分、岗位问卷、三轮作业和评价记录。',
    frequency: '评分提交后保存',
    id: 'scoring-backup',
    owner: 'HR/复试官',
    scope: '评分和作业',
    tier: '手动导出备份',
  },
  {
    failoverAction: '恢复主题、布局、版本、语言、自定义输入项和Agent配置。',
    frequency: '配置变更时保存',
    id: 'settings-backup',
    owner: '系统管理员',
    scope: '系统设置',
    tier: '本机实时保存',
  },
  {
    failoverAction: 'Agent不可用时切到备用Agent或人工消息通道。',
    frequency: '接入配置变更时保存',
    id: 'agent-backup',
    owner: '系统管理员',
    scope: 'Agent配置',
    tier: '外部Agent同步',
  },
]

export const recommendedAgentConnectors: AgentConnector[] = [
  {
    capability: ['系统通知', '构建/测试结果同步', '阻塞提醒', '进度甘特图推送'],
    endpointHint: 'Open Cloud Agent webhook / API key',
    id: 'open-cloud-agent',
    kind: 'recommended',
    name: 'Open Cloud Agent',
    priority: 1,
    status: '推荐接入',
  },
  {
    capability: ['飞书主通知', '微信低频备用', '远程留言', '异常升级'],
    endpointHint: 'Hermes Agent / EasyClaw消息中转',
    id: 'hermes-agent',
    kind: 'recommended',
    name: 'Hermes Agent',
    priority: 2,
    status: '推荐接入',
  },
]

export const hotBackupPolicies: HotBackupPolicy[] = [
  {
    approvalNote: '用于回到某个历史时间点，防止误删、误改、错误导入。',
    id: 'time-capsule',
    includedScopes: ['候选人和简历', '组织架构', '岗位发布', '评分和作业', '系统设置'],
    minimumTopApprovals: 3,
    name: '时间胶囊备份',
    permissionLevel: '最高权限',
    riskLevel: '高',
    scenario: '按时间点保存快照，允许回滚到指定版本。',
  },
  {
    approvalNote: '包含全部核心业务数据，恢复能力强，数据敏感度最高。',
    id: 'full-database',
    includedScopes: ['候选人和简历', '组织架构', '岗位发布', '招聘账号', '邀约和面试', '评分和作业', '系统设置', 'Agent配置'],
    minimumTopApprovals: 3,
    name: '完整数据库备份',
    permissionLevel: '最高权限',
    riskLevel: '极高',
    scenario: '完整导出数据库级业务数据，用于整库恢复。',
  },
  {
    approvalNote: '组织架构影响岗位、权限、绩效和招聘编制，必须多人确认。',
    id: 'organization-structure',
    includedScopes: ['组织架构', '岗位发布', '评分和作业'],
    minimumTopApprovals: 3,
    name: '组织架构备份',
    permissionLevel: '最高权限',
    riskLevel: '高',
    scenario: '保存公司、事业部、部门、小组、岗位、编制和绩效目标。',
  },
  {
    approvalNote: '端口和协议配置影响外部系统、Agent和招聘账号连接，必须最高审批。',
    id: 'node-protocol-port',
    includedScopes: ['招聘账号', 'Agent配置', '系统设置'],
    minimumTopApprovals: 3,
    name: '节点协议端口备份',
    permissionLevel: '最高权限',
    riskLevel: '极高',
    scenario: '保存节点、协议、端口、适配器、Agent连接和恢复路由。',
  },
  {
    approvalNote: '克隆机等于复制运行环境，只能用于正式容灾或迁移。',
    id: 'full-clone-machine',
    includedScopes: ['候选人和简历', '组织架构', '岗位发布', '招聘账号', '邀约和面试', '评分和作业', '系统设置', 'Agent配置'],
    minimumTopApprovals: 3,
    name: '完整克隆机备份',
    permissionLevel: '最高权限',
    riskLevel: '极高',
    scenario: '完整复制应用、数据、配置、Agent路由和恢复脚本。',
  },
]

export const hotBackupApprovalPrinciple = {
  approverRole: '最高审批人',
  minimumTopApprovals: 3,
  rule: '任意容灾热备份、恢复、克隆和跨机迁移，都至少需要三个最高审批人同时同意。',
}

export function buildCustomAgentConnector(name: string, endpointHint = '自定义Webhook或本地Agent地址'): AgentConnector {
  const normalizedName = name.trim() || '自定义Agent'
  return {
    capability: ['自定义通知', '自定义自动化', '人工接管'],
    endpointHint,
    id: `custom-${normalizedName.replace(/\s+/g, '-').toLowerCase()}`,
    kind: 'custom',
    name: normalizedName,
    priority: 9,
    status: '待配置',
  }
}

export function summarizeBackupPolicies(policies: BackupPolicy[]) {
  return {
    failoverReadyCount: policies.filter((policy) => policy.tier !== '云端容灾预留').length,
    ownerCount: new Set(policies.map((policy) => policy.owner)).size,
    scopeCount: policies.length,
  }
}

export function hotBackupApprovalReady(approvedTopApproverCount: number, minimumTopApprovals = hotBackupApprovalPrinciple.minimumTopApprovals) {
  return approvedTopApproverCount >= minimumTopApprovals
}

export function summarizeHotBackupPolicies(policies: HotBackupPolicy[]) {
  return {
    extremeRiskCount: policies.filter((policy) => policy.riskLevel === '极高').length,
    minimumTopApprovals: Math.max(...policies.map((policy) => policy.minimumTopApprovals)),
    policyCount: policies.length,
  }
}

export function mergeAgentConnectors(customConnectors: AgentConnector[]) {
  const byId = new Map<string, AgentConnector>()
  ;[...recommendedAgentConnectors, ...customConnectors].forEach((connector) => {
    byId.set(connector.id, connector)
  })
  return Array.from(byId.values()).sort((a, b) => a.priority - b.priority)
}
