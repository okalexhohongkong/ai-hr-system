export type PermissionLevelId =
  | 'owner'
  | 'system-admin'
  | 'hr-president'
  | 'hr-director'
  | 'hr-manager'
  | 'module-manager'
  | 'module-supervisor'
  | 'specialist'
  | 'related-department-head'

export type PermissionLevel = {
  id: PermissionLevelId
  name: string
  rank: number
  scope: string
  roles: string[]
}

export type HrFunctionModule = {
  id: string
  name: string
  managerRole: string
  executorRole: string
  description: string
}

export const permissionLevelLabels: Record<PermissionLevelId, string> = {
  owner: '老板最高权限',
  specialist: '专员执行权限',
  'hr-director': '人力资源总监权限',
  'hr-manager': '人力资源经理权限',
  'hr-president': '人力资源总裁权限',
  'module-manager': '模块经理权限',
  'module-supervisor': '模块主管权限',
  'related-department-head': '关联部门长权限',
  'system-admin': '系统管理员权限',
}

export const permissionLevels: PermissionLevel[] = [
  {
    id: 'owner',
    name: permissionLevelLabels.owner,
    rank: 1,
    roles: ['老板', '董事长', '实际控制人'],
    scope: '拥有最高查看、审批、授权、冻结、导出和紧急恢复权限，可决定系统级规则。',
  },
  {
    id: 'system-admin',
    name: permissionLevelLabels['system-admin'],
    rank: 2,
    roles: ['系统管理员', '平台管理员', '技术管理员'],
    scope: '负责账号、权限、模块启停、备份恢复、审计日志和技术配置，不默认拥有业务最终审批权。',
  },
  {
    id: 'hr-president',
    name: permissionLevelLabels['hr-president'],
    rank: 3,
    roles: ['人力资源总裁', '人力资源副总裁'],
    scope: '负责人力资源战略、年度编制、组织效率、重大任免、预算和跨模块审批。',
  },
  {
    id: 'hr-director',
    name: permissionLevelLabels['hr-director'],
    rank: 4,
    roles: ['人力资源总监', 'HRD', '人力资源部长'],
    scope: '负责HR全局执行、模块负责人管理、关键候选人审批、绩效薪酬复核和制度落地。',
  },
  {
    id: 'hr-manager',
    name: permissionLevelLabels['hr-manager'],
    rank: 5,
    roles: ['人力资源经理', 'HRBP经理', '人事经理'],
    scope: '负责部门日常管理、流程推进、跨模块协同和普通审批。',
  },
  {
    id: 'module-manager',
    name: permissionLevelLabels['module-manager'],
    rank: 6,
    roles: ['招聘经理', '绩效经理', '培训经理', '薪酬经理', '员工关系经理'],
    scope: '管理单一或多个HR模块的目标、规则、人员分工、数据看板和审批队列。',
  },
  {
    id: 'module-supervisor',
    name: permissionLevelLabels['module-supervisor'],
    rank: 7,
    roles: ['招聘主管', '绩效主管', '培训主管', '薪酬主管', '员工关系主管', '企业文化主管', 'HR数据主管'],
    scope: '负责模块内任务执行、流程检查、题库/表单维护、候选人或员工记录复核。',
  },
  {
    id: 'specialist',
    name: permissionLevelLabels.specialist,
    rank: 8,
    roles: ['招聘专员', '规划专员', '培训专员', '绩效专员', '薪酬专员', '员工关系专员', '企业文化专员'],
    scope: '执行日常录入、邀约、面试跟踪、培训任务、绩效数据、薪酬资料和员工关系工单。',
  },
  {
    id: 'related-department-head',
    name: permissionLevelLabels['related-department-head'],
    rank: 9,
    roles: ['业务部门负责人', '技术部门负责人', '财务部门负责人', '法务部门负责人'],
    scope: '仅查看和处理本部门相关候选人、绩效、用工、薪酬预算或审批事项，权限范围随流程授权。',
  },
]

export const hrFunctionModules: HrFunctionModule[] = [
  {
    description: '制定公司人力资源长期方向、组织能力建设和人才战略。',
    executorRole: '人力资源规划专员',
    id: 'hr-strategy',
    managerRole: '人力资源战略主管',
    name: '人力资源战略',
  },
  {
    description: '做人力编制、岗位体系、组织架构、年度招聘和岗位预算规划。',
    executorRole: '规划专员',
    id: 'hr-planning',
    managerRole: '人力资源规划主管',
    name: '人力资源规划',
  },
  {
    description: '负责岗位发布、候选人池、邀约、面试、录用和招聘渠道管理。',
    executorRole: '招聘专员',
    id: 'recruitment',
    managerRole: '招聘主管',
    name: '招聘配置',
  },
  {
    description: '负责成果目标、OKR/KPI、绩效评估、周期复盘和绩效面谈。',
    executorRole: '绩效专员',
    id: 'performance',
    managerRole: '绩效主管',
    name: '绩效管理',
  },
  {
    description: '负责新人培养、岗位技能、干部培训、课程考试和人才发展。',
    executorRole: '培训专员',
    id: 'training',
    managerRole: '培训发展主管',
    name: '培训发展',
  },
  {
    description: '负责薪资结构、奖金、提成、福利、调薪和薪酬合规。',
    executorRole: '薪酬专员',
    id: 'compensation',
    managerRole: '薪酬福利主管',
    name: '薪酬福利',
  },
  {
    description: '负责入转调离、劳动关系、员工沟通、争议处理和员工关怀。',
    executorRole: '员工关系专员',
    id: 'employee-relations',
    managerRole: '员工关系主管',
    name: '员工关系',
  },
  {
    description: '负责价值观、文化活动、员工氛围、内部传播和组织认同。',
    executorRole: '企业文化专员',
    id: 'culture',
    managerRole: '企业文化主管',
    name: '企业文化',
  },
  {
    description: '负责组织诊断、流程机制、岗位职责、授权体系和组织效率。',
    executorRole: '组织发展专员',
    id: 'organization-development',
    managerRole: '组织发展主管',
    name: '组织发展',
  },
  {
    description: '负责干部盘点、关键人才库、继任计划、梯队建设和高潜培养。',
    executorRole: '人才发展专员',
    id: 'talent-pipeline',
    managerRole: '干部/人才梯队主管',
    name: '干部/人才梯队',
  },
  {
    description: '负责HR数据看板、权限审计、劳动合规、隐私授权和制度留痕。',
    executorRole: 'HR数据专员',
    id: 'hr-data-compliance',
    managerRole: 'HR数据与合规主管',
    name: 'HR数据与合规',
  },
]

export function summarizeHrPermissionSystem() {
  return `${permissionLevels.length}级权限 / ${hrFunctionModules.length}个HR模块`
}
