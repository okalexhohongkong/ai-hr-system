export type OrganizationImportLevel = '公司' | '事业部' | '部门' | '小组' | '岗位'

export type OrganizationImportPriority = '高' | '中' | '低'

export type OrganizationImportRow = {
  activeHeadcount: number
  id: string
  level: OrganizationImportLevel
  owner: string
  parentName: string
  performanceGoal: string
  plannedHeadcount: number
  priority: OrganizationImportPriority
  roleTitle: string
  unitName: string
}

export type OrganizationImportNode = OrganizationImportRow & {
  children: OrganizationImportNode[]
  gapHeadcount: number
}

export type OrganizationChartFormatId = 'compact' | 'group' | 'matrix' | 'store-chain'
export type OrganizationReportType = 'cross' | 'direct'

export type OrganizationChartFormat = {
  description: string
  id: OrganizationChartFormatId
  label: string
  levelMode: string
  supportsCrossReporting: boolean
}

export type OrganizationReportingLine = {
  fromUnitName: string
  id: string
  note: string
  toUnitName: string
  type: OrganizationReportType
}

export type OrganizationImportSummary = {
  activeHeadcount: number
  departmentCount: number
  gapHeadcount: number
  highPriorityGaps: number
  plannedHeadcount: number
  roleCount: number
  topLevelCount: number
  unitCount: number
}

export type OrganizationChartSummary = {
  crossReportCount: number
  directReportCount: number
  formatCount: number
  maxDepth: number
  nLevelNodeCount: number
}

export type OrganizationImportField = {
  examples: string[]
  key: keyof OrganizationImportRow
  label: string
  required: boolean
}

export type OrganizationCompanyTemplateCategory = 'growth' | 'special' | 'starter'

export type OrganizationCompanyTemplateId =
  | 'one-person'
  | 'two-partner'
  | 'three-limited'
  | 'micro'
  | 'small'
  | 'small-medium'
  | 'medium'
  | 'medium-large'
  | 'large'
  | 'giant'
  | 'foreign'
  | 'state-owned'
  | 'national-chain'
  | 'provincial-chain'

export type OrganizationCompanyTemplate = {
  category: OrganizationCompanyTemplateCategory
  description: string
  features: string[]
  id: OrganizationCompanyTemplateId
  label: string
  plannedHeadcountRange: string
  rows: Array<Omit<OrganizationImportRow, 'id'>>
}

export const organizationImportLevels: Array<{ depth: number; label: OrganizationImportLevel }> = [
  { depth: 1, label: '公司' },
  { depth: 2, label: '事业部' },
  { depth: 3, label: '部门' },
  { depth: 4, label: '小组' },
  { depth: 5, label: '岗位' },
]

export const organizationChartDefaultFormats: OrganizationChartFormat[] = [
  {
    description: '适合一人公司、两人合伙、小微企业，层级少、职责清楚。',
    id: 'compact',
    label: '极简树形图',
    levelMode: '1-4级',
    supportsCrossReporting: false,
  },
  {
    description: '适合中大型、集团、国央企，支持公司、事业群、区域、部门、小组、岗位多级穿透。',
    id: 'group',
    label: '集团多级树',
    levelMode: '1-N级',
    supportsCrossReporting: true,
  },
  {
    description: '适合产品、技术、项目、区域、职能多线协作，直接汇报和交叉汇报并存。',
    id: 'matrix',
    label: '矩阵汇报图',
    levelMode: '直接汇报 + 交叉汇报',
    supportsCrossReporting: true,
  },
  {
    description: '适合全国或全省连锁，按总部、大区、城市、门店、班组逐层管理。',
    id: 'store-chain',
    label: '连锁门店图',
    levelMode: '总部-区域-门店-N级',
    supportsCrossReporting: true,
  },
]

export const organizationImportFields: OrganizationImportField[] = [
  { examples: ['黑卫士科技', '销售中心', '大客户销售组'], key: 'unitName', label: '组织/部门/岗位名称', required: true },
  { examples: ['黑卫士科技', '销售中心'], key: 'parentName', label: '上级组织', required: false },
  { examples: ['公司', '部门', '岗位'], key: 'level', label: '层级', required: true },
  { examples: ['陈HR', '销售负责人'], key: 'owner', label: '负责人', required: false },
  { examples: ['业务经理', '招聘专员'], key: 'roleTitle', label: '岗位名称', required: false },
  { examples: ['8', '3'], key: 'plannedHeadcount', label: '编制人数', required: true },
  { examples: ['5', '1'], key: 'activeHeadcount', label: '在岗人数', required: false },
  { examples: ['季度新增20个有效商机'], key: 'performanceGoal', label: '绩效/成果目标', required: false },
  { examples: ['高', '中', '低'], key: 'priority', label: '招聘优先级', required: false },
]

export const defaultOrganizationImportText = [
  '组织名称\t上级组织\t层级\t负责人\t岗位名称\t编制人数\t在岗人数\t绩效目标\t招聘优先级',
  '黑卫士科技\t\t公司\t老板\t\t23\t11\t年度完成AI HR产品商业化闭环\t高',
  '销售中心\t黑卫士科技\t部门\t销售负责人\t\t8\t3\t季度新增20个有效商机\t高',
  '业务增长组\t销售中心\t小组\t业务主管\t业务经理\t5\t2\t每月完成10个有效客户沟通\t高',
  '品牌内容部\t黑卫士科技\t部门\t内容负责人\t\t5\t2\t稳定输出招聘内容和案例素材\t中',
  '短视频创意组\t品牌内容部\t小组\t内容主管\t自媒体创意制作\t3\t1\t每周发布3条岗位内容素材\t中',
  '产品技术中心\t黑卫士科技\t部门\t产品负责人\t\t6\t4\t完成单机版和Boss链路产品化\t高',
  'AI系统组\t产品技术中心\t小组\t技术负责人\t前端/AI工程师\t4\t2\t持续迭代黑卫士AI HR系统\t高',
  '经营管理部\t黑卫士科技\t部门\t综合负责人\t\t4\t2\t补齐人事财务行政基础流程\t中',
].join('\n')

export const organizationCompanyTemplateCategories: Record<OrganizationCompanyTemplateCategory, string> = {
  growth: '成长型企业',
  special: '特殊属性/连锁',
  starter: '创业与极简治理',
}

function row(
  unitName: string,
  parentName: string,
  level: OrganizationImportLevel,
  owner: string,
  roleTitle: string,
  plannedHeadcount: number,
  activeHeadcount: number,
  performanceGoal: string,
  priority: OrganizationImportPriority,
): Omit<OrganizationImportRow, 'id'> {
  return { activeHeadcount, level, owner, parentName, performanceGoal, plannedHeadcount, priority, roleTitle, unitName }
}

function template(
  id: OrganizationCompanyTemplateId,
  label: string,
  category: OrganizationCompanyTemplateCategory,
  plannedHeadcountRange: string,
  description: string,
  features: string[],
  rows: Array<Omit<OrganizationImportRow, 'id'>>,
): OrganizationCompanyTemplate {
  return { category, description, features, id, label, plannedHeadcountRange, rows }
}

export const organizationCompanyTemplates: OrganizationCompanyTemplate[] = [
  template('one-person', '一人公司', 'starter', '1人', '老板一人兼任经营、销售、交付和财务，适合极早期公司。', ['老板统筹', '外包协作', '轻流程'], [
    row('一人公司', '', '公司', '老板', '创始人/总经理', 1, 1, '完成经营、客户、交付和现金流闭环', '高'),
    row('外包协作池', '一人公司', '部门', '老板', '兼职/外包伙伴', 3, 0, '按项目接入设计、财务、法务和技术支持', '中'),
  ]),
  template('two-partner', '两人合伙公司', 'starter', '2-6人', '两个合伙人按业务与交付分工，保留兼职和外包弹性。', ['双负责人', '轻量岗位', '合伙分工'], [
    row('两人合伙公司', '', '公司', '合伙人会议', '合伙人', 2, 2, '明确经营决策、客户开发和交付责任', '高'),
    row('市场与客户组', '两人合伙公司', '小组', '业务合伙人', '销售/商务', 2, 1, '持续获得线索、客户和订单', '高'),
    row('产品与交付组', '两人合伙公司', '小组', '交付合伙人', '产品/交付', 2, 1, '按时交付项目并形成复购', '高'),
  ]),
  template('three-limited', '三人有限公司', 'starter', '3-10人', '三人公司按经营、业务、交付三条线分工，适合小团队公司化。', ['三人分工', '岗位兼任', '基础制度'], [
    row('三人有限公司', '', '公司', '总经理', '总经理', 3, 3, '建立经营、业务和交付基础闭环', '高'),
    row('经营行政', '三人有限公司', '部门', '总经理', '行政财务', 1, 1, '合同、收支、行政和基础人事留痕', '中'),
    row('业务拓展', '三人有限公司', '部门', '业务负责人', '业务经理', 3, 1, '拓展客户并稳定转化', '高'),
    row('项目交付', '三人有限公司', '部门', '交付负责人', '交付专员', 3, 1, '交付项目、维护客户和沉淀案例', '高'),
  ]),
  template('micro', '小微型企业', 'growth', '10-30人', '以老板和部门负责人为核心，销售、交付、运营、财务行政初步成型。', ['部门雏形', '缺编清晰', '老板直管'], [
    row('小微型企业', '', '公司', '老板', '总经理', 20, 12, '形成销售、交付、运营和财务行政基础团队', '高'),
    row('销售部', '小微型企业', '部门', '销售负责人', '销售', 8, 4, '持续产生有效客户和回款', '高'),
    row('交付部', '小微型企业', '部门', '交付负责人', '交付', 6, 4, '按项目节点交付并提升复购', '高'),
    row('运营行政部', '小微型企业', '部门', '综合负责人', '运营/行政/财务', 6, 4, '支撑招聘、行政、财务和制度执行', '中'),
  ]),
  template('small', '小型企业', 'growth', '30-80人', '职能部门更完整，开始需要人事、财务、运营和部门绩效。', ['职能成型', '部门绩效', '专人HR'], [
    row('小型企业', '', '公司', '总经理', '经营管理层', 60, 42, '完成年度业务目标和组织标准化', '高'),
    row('销售中心', '小型企业', '部门', '销售总监', '销售团队', 22, 14, '完成线索、客户、合同和回款指标', '高'),
    row('产品交付中心', '小型企业', '部门', '交付总监', '产品/交付', 18, 13, '稳定交付产品和项目', '高'),
    row('市场运营部', '小型企业', '部门', '运营经理', '市场/运营', 8, 5, '获客内容、活动和渠道运营', '中'),
    row('综合管理部', '小型企业', '部门', '综合经理', '人事/财务/行政', 12, 10, '支撑招聘、绩效、薪酬和行政财务', '中'),
  ]),
  template('small-medium', '中小型企业', 'growth', '80-200人', '开始出现事业部、共享职能和管理层级，适合建立HR体系。', ['事业部雏形', '共享职能', '绩效体系'], [
    row('中小型企业', '', '公司', '总经理', '经营班子', 150, 112, '建立事业部经营和共享职能体系', '高'),
    row('业务事业部', '中小型企业', '事业部', '业务副总', '业务团队', 70, 52, '完成销售、渠道和客户成功指标', '高'),
    row('产品技术事业部', '中小型企业', '事业部', '技术副总', '产品/技术/交付', 45, 32, '完成产品迭代和项目交付', '高'),
    row('运营与品牌部', '中小型企业', '部门', '运营总监', '运营/品牌', 15, 10, '支撑市场、内容和品牌增长', '中'),
    row('人力财务行政中心', '中小型企业', '部门', '管理中心负责人', 'HR/财务/行政', 20, 18, '建立招聘、绩效、薪酬和内控流程', '中'),
  ]),
  template('medium', '中型企业', 'growth', '200-500人', '事业部和职能中心并行，开始需要分层授权、预算和人力规划。', ['多事业部', '预算编制', '分层授权'], [
    row('中型企业', '', '公司', '总经理', '经营委员会', 360, 288, '通过事业部经营和职能中心达成年度目标', '高'),
    row('销售事业部', '中型企业', '事业部', '销售副总', '销售/渠道', 120, 96, '完成全国或区域销售指标', '高'),
    row('产品技术事业部', '中型企业', '事业部', 'CTO', '产品/研发/交付', 120, 92, '完成产品、研发和客户交付', '高'),
    row('运营服务事业部', '中型企业', '事业部', '运营副总', '运营/客服/交付支持', 70, 55, '提升服务质量和复购', '中'),
    row('职能共享中心', '中型企业', '部门', 'COO', '人财法行政IT', 50, 45, '支撑组织、流程、财务、法务和信息化', '中'),
  ]),
  template('medium-large', '中大型企业', 'growth', '500-2000人', '区域/事业群/共享平台并行，强调流程、审计和数据治理。', ['事业群', '共享平台', '数据治理'], [
    row('中大型企业', '', '公司', '董事会/总裁', '总裁办', 1200, 980, '完成集团经营、组织和数据治理目标', '高'),
    row('华南事业群', '中大型企业', '事业部', '事业群总经理', '区域经营团队', 360, 290, '区域经营与客户增长', '高'),
    row('华东事业群', '中大型企业', '事业部', '事业群总经理', '区域经营团队', 320, 255, '区域经营与渠道拓展', '高'),
    row('产品与数字化平台', '中大型企业', '事业部', '平台负责人', '产品/研发/数据', 260, 210, '支撑业务平台化和数据化', '高'),
    row('集团共享服务中心', '中大型企业', '部门', '共享中心负责人', 'HR/财务/法务/采购/IT', 260, 225, '统一制度、审计、薪酬和流程服务', '中'),
  ]),
  template('large', '大型企业', 'growth', '2000-10000人', '多区域、多事业群、总部职能和共享中心并存。', ['集团总部', '多区域', '共享中心'], [
    row('大型企业集团', '', '公司', '集团董事会', '集团管理层', 6000, 5200, '完成集团战略、利润和组织能力建设', '高'),
    row('集团总部', '大型企业集团', '事业部', '集团总裁', '总部职能', 700, 620, '战略、投资、品牌、法务和审计管控', '中'),
    row('北区经营中心', '大型企业集团', '事业部', '北区总经理', '区域经营', 1500, 1300, '区域销售、交付和服务', '高'),
    row('南区经营中心', '大型企业集团', '事业部', '南区总经理', '区域经营', 1500, 1280, '区域销售、交付和服务', '高'),
    row('产品制造/技术平台', '大型企业集团', '事业部', '平台总经理', '研发/制造/供应链', 1600, 1380, '产品、制造、供应链和技术平台', '高'),
    row('共享服务与数据中心', '大型企业集团', '部门', '共享中心负责人', '人财法采IT数据', 700, 620, '共享服务、数据治理和流程审计', '中'),
  ]),
  template('giant', '巨型企业', 'growth', '10000人以上', '集团化、矩阵化、全球/全国区域协同，需要强权限和强数据治理。', ['集团矩阵', '强权限', '全球/全国协同'], [
    row('巨型企业集团', '', '公司', '集团董事会', '集团管理层', 30000, 27000, '支撑集团战略、组织治理和全球/全国经营', '高'),
    row('集团总部与委员会', '巨型企业集团', '事业部', '集团总裁', '总部委员会', 2000, 1850, '战略、预算、审计、法务和品牌治理', '中'),
    row('核心业务集团', '巨型企业集团', '事业部', '业务集团CEO', '核心业务', 12000, 10800, '核心收入和利润增长', '高'),
    row('创新业务集团', '巨型企业集团', '事业部', '创新业务CEO', '创新业务', 6000, 5200, '孵化新业务和技术平台', '高'),
    row('区域经营集团', '巨型企业集团', '事业部', '区域总裁', '区域经营', 8000, 7200, '多区域经营和交付服务', '高'),
    row('全球共享与数字化中心', '巨型企业集团', '事业部', '共享中心CEO', '共享/数据/IT/HR', 2000, 1950, '全球共享服务、数据治理和安全审计', '中'),
  ]),
  template('foreign', '外资企业', 'special', '50-5000人', '外资组织通常强调总部汇报、合规、财务控制和本地业务协同。', ['总部汇报', '合规控制', '本地业务'], [
    row('外资企业中国区', '', '公司', '中国区总经理', 'Country Manager', 500, 430, '承接全球战略并完成中国区经营目标', '高'),
    row('销售与渠道部', '外资企业中国区', '部门', 'Sales Director', '销售/渠道', 170, 140, '完成本地市场销售和渠道目标', '高'),
    row('客户成功与交付部', '外资企业中国区', '部门', 'Service Director', '客户成功/交付', 140, 122, '提升客户满意度和续约', '高'),
    row('财务法务合规部', '外资企业中国区', '部门', 'CFO/Legal', '财务/法务/合规', 70, 65, '满足总部财务、法务、审计和合规要求', '中'),
    row('人力行政与IT部', '外资企业中国区', '部门', 'HRD', 'HR/行政/IT', 120, 103, '支持招聘、员工关系、系统和办公运营', '中'),
  ]),
  template('state-owned', '国央企', 'special', '500-100000人', '国央企强调党委治理、行政层级、合规审计和社会责任。', ['党委治理', '合规审计', '层级清晰'], [
    row('国央企集团', '', '公司', '党委会/董事会', '集团领导班子', 8000, 7600, '落实战略、经营、合规和社会责任目标', '高'),
    row('党委办公室/综合部', '国央企集团', '部门', '党委办公室主任', '党群/综合', 300, 285, '党建、综合协调和行政公文', '中'),
    row('经营发展部', '国央企集团', '部门', '经营发展负责人', '经营计划', 1200, 1120, '经营计划、投资和业务拓展', '高'),
    row('生产运营中心', '国央企集团', '事业部', '运营副总', '生产/运营/安全', 4300, 4100, '安全生产、运营交付和质量管控', '高'),
    row('纪检审计法务部', '国央企集团', '部门', '纪委/审计负责人', '纪检/审计/法务', 500, 480, '纪检、审计、内控和法务合规', '中'),
    row('人力资源与培训中心', '国央企集团', '部门', 'HR负责人', '人力/培训', 1700, 1615, '干部、招聘、培训、绩效和薪酬体系', '中'),
  ]),
  template('national-chain', '全国连锁性企业', 'special', '1000-50000人', '总部制定标准，区域和门店执行，强调督导、供应链和门店人效。', ['总部标准', '大区管理', '门店执行'], [
    row('全国连锁企业', '', '公司', '总部总裁', '总部管理层', 12000, 9800, '全国门店增长、标准化和利润目标', '高'),
    row('总部运营管理中心', '全国连锁企业', '事业部', '运营副总', '运营/督导', 1000, 850, '门店标准、督导和经营复盘', '高'),
    row('华南大区', '全国连锁企业', '事业部', '华南大区总', '区域/门店', 3500, 2850, '区域门店销售、服务和人效', '高'),
    row('华东大区', '全国连锁企业', '事业部', '华东大区总', '区域/门店', 3500, 2920, '区域门店销售、服务和人效', '高'),
    row('供应链与商品中心', '全国连锁企业', '事业部', '供应链负责人', '采购/仓储/物流', 1800, 1480, '供应、商品、库存和物流效率', '高'),
    row('共享职能中心', '全国连锁企业', '部门', '共享中心负责人', '人财法IT行政', 2200, 1700, '统一人力、财务、法务、IT和行政支持', '中'),
  ]),
  template('provincial-chain', '全省连锁型企业', 'special', '100-3000人', '省内总部、城市片区和门店/网点并行，适合本地密集招聘。', ['省内总部', '城市片区', '门店网点'], [
    row('全省连锁企业', '', '公司', '省区总经理', '省区管理层', 1800, 1350, '完成省内门店扩张、服务和利润目标', '高'),
    row('省区总部', '全省连锁企业', '事业部', '总部负责人', '总部职能', 180, 150, '制定标准、预算、营销和制度', '中'),
    row('广州片区', '全省连锁企业', '事业部', '广州片区经理', '片区/门店', 520, 380, '广州门店经营和服务质量', '高'),
    row('深圳片区', '全省连锁企业', '事业部', '深圳片区经理', '片区/门店', 520, 390, '深圳门店经营和服务质量', '高'),
    row('省内供应与仓配中心', '全省连锁企业', '部门', '供应负责人', '仓储/配送/采购', 280, 210, '省内供应、仓配和库存效率', '中'),
    row('人事财务行政中心', '全省连锁企业', '部门', '管理中心负责人', 'HR/财务/行政', 300, 220, '门店招聘、薪酬、培训和行政财务', '高'),
  ]),
]

const levelAliases: Record<string, OrganizationImportLevel> = {
  business: '事业部',
  company: '公司',
  department: '部门',
  division: '事业部',
  group: '小组',
  job: '岗位',
  role: '岗位',
  unit: '部门',
  事业线: '事业部',
  公司: '公司',
  岗位: '岗位',
  小组: '小组',
  战区: '事业部',
  部门: '部门',
  集团: '公司',
}

const priorityAliases: Record<string, OrganizationImportPriority> = {
  high: '高',
  low: '低',
  medium: '中',
  p0: '高',
  p1: '高',
  p2: '中',
  p3: '低',
  中: '中',
  低: '低',
  急: '高',
  普通: '中',
  高: '高',
}

const headerAliases: Record<string, keyof OrganizationImportRow> = {
  active: 'activeHeadcount',
  activeHeadcount: 'activeHeadcount',
  current: 'activeHeadcount',
  department: 'unitName',
  goal: 'performanceGoal',
  headcount: 'plannedHeadcount',
  level: 'level',
  name: 'unitName',
  owner: 'owner',
  parent: 'parentName',
  parentName: 'parentName',
  performance: 'performanceGoal',
  performanceGoal: 'performanceGoal',
  planned: 'plannedHeadcount',
  plannedHeadcount: 'plannedHeadcount',
  priority: 'priority',
  role: 'roleTitle',
  roleTitle: 'roleTitle',
  unit: 'unitName',
  unitName: 'unitName',
  上级: 'parentName',
  上级组织: 'parentName',
  上级部门: 'parentName',
  人数: 'plannedHeadcount',
  优先级: 'priority',
  在岗: 'activeHeadcount',
  在岗人数: 'activeHeadcount',
  层级: 'level',
  岗位: 'roleTitle',
  岗位名称: 'roleTitle',
  招聘优先级: 'priority',
  现有人数: 'activeHeadcount',
  目标: 'performanceGoal',
  绩效目标: 'performanceGoal',
  编制: 'plannedHeadcount',
  编制人数: 'plannedHeadcount',
  负责人: 'owner',
  部门: 'unitName',
  部门名称: 'unitName',
  组织名称: 'unitName',
}

function normalizeHeader(value: string) {
  return value.replace(/\s+/g, '').replace(/[()（）]/g, '').trim()
}

function splitStructuredLine(line: string) {
  if (line.includes('\t')) return line.split('\t')
  if (line.includes(',')) return line.split(',')
  return line.split(/\s{2,}/)
}

function numberFromText(value: string | undefined) {
  const parsed = Number(String(value ?? '').replace(/[^\d.-]/g, ''))
  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed)) : 0
}

function normalizeLevel(value: string | undefined): OrganizationImportLevel {
  const normalized = normalizeHeader(value ?? '')
  return levelAliases[normalized] ?? levelAliases[normalized.toLowerCase()] ?? '部门'
}

function normalizePriority(value: string | undefined): OrganizationImportPriority {
  const normalized = normalizeHeader(value ?? '')
  return priorityAliases[normalized] ?? priorityAliases[normalized.toLowerCase()] ?? '中'
}

function slugify(value: string) {
  return value.trim().replace(/\s+/g, '-').replace(/[^\w\-\u4e00-\u9fa5]/g, '').toLowerCase()
}

export function getOrganizationCompanyTemplate(templateId: OrganizationCompanyTemplateId) {
  return organizationCompanyTemplates.find((templateItem) => templateItem.id === templateId) ?? organizationCompanyTemplates[0]
}

export function organizationRowsToImportText(rows: Array<Omit<OrganizationImportRow, 'id'> | OrganizationImportRow>) {
  return [
    '组织名称\t上级组织\t层级\t负责人\t岗位名称\t编制人数\t在岗人数\t绩效目标\t招聘优先级',
    ...rows.map((rowItem) =>
      [
        rowItem.unitName,
        rowItem.parentName,
        rowItem.level,
        rowItem.owner,
        rowItem.roleTitle,
        rowItem.plannedHeadcount,
        rowItem.activeHeadcount,
        rowItem.performanceGoal,
        rowItem.priority,
      ].join('\t'),
    ),
  ].join('\n')
}

export function organizationTemplateToImportText(templateId: OrganizationCompanyTemplateId) {
  return organizationRowsToImportText(getOrganizationCompanyTemplate(templateId).rows)
}

export function organizationLevelFromDepth(depth: number): OrganizationImportLevel {
  if (depth <= 1) return '公司'
  if (depth === 2) return '事业部'
  if (depth === 3) return '部门'
  if (depth === 4) return '小组'
  return '岗位'
}

export function organizationDepthLabel(depth: number) {
  if (depth <= 4) return `${depth}级`
  return `N级-${depth}`
}

export function organizationNodeDepths(rows: OrganizationImportRow[]) {
  const byName = new Map(rows.map((rowItem) => [rowItem.unitName, rowItem]))
  const memo = new Map<string, number>()

  function depthFor(rowItem: OrganizationImportRow, seen = new Set<string>()): number {
    if (memo.has(rowItem.unitName)) return memo.get(rowItem.unitName) ?? 1
    if (!rowItem.parentName || seen.has(rowItem.unitName)) return 1

    const parent = byName.get(rowItem.parentName)
    if (!parent) return 1

    const nextSeen = new Set(seen)
    nextSeen.add(rowItem.unitName)
    const depth = depthFor(parent, nextSeen) + 1
    memo.set(rowItem.unitName, depth)
    return depth
  }

  rows.forEach((rowItem) => memo.set(rowItem.unitName, depthFor(rowItem)))
  return memo
}

function uniqueOrganizationUnitName(rows: OrganizationImportRow[], baseName: string) {
  const usedNames = new Set(rows.map((rowItem) => rowItem.unitName))
  if (!usedNames.has(baseName)) return baseName

  let index = 2
  while (usedNames.has(`${baseName}${index}`)) index += 1
  return `${baseName}${index}`
}

export function appendOrganizationChild(
  rows: OrganizationImportRow[],
  parentName: string,
  childName?: string,
): OrganizationImportRow[] {
  const depths = organizationNodeDepths(rows)
  const parentDepth = parentName ? depths.get(parentName) ?? 1 : 0
  const depth = parentDepth + 1
  const unitName = uniqueOrganizationUnitName(rows, childName?.trim() || `${parentName || '公司'}下级组织`)

  return [
    ...rows,
    {
      activeHeadcount: 0,
      id: `${slugify(unitName)}-${rows.length}`,
      level: organizationLevelFromDepth(depth),
      owner: '待指定',
      parentName,
      performanceGoal: '待自定义职责、目标和汇报关系',
      plannedHeadcount: 1,
      priority: '中',
      roleTitle: unitName,
      unitName,
    },
  ]
}

function isDescendantOf(rows: OrganizationImportRow[], unitName: string, possibleParentName: string) {
  let current = rows.find((rowItem) => rowItem.unitName === possibleParentName)
  const visited = new Set<string>()

  while (current?.parentName) {
    if (current.parentName === unitName) return true
    if (visited.has(current.unitName)) return false
    visited.add(current.unitName)
    current = rows.find((rowItem) => rowItem.unitName === current?.parentName)
  }

  return false
}

export function moveOrganizationUnit(rows: OrganizationImportRow[], unitName: string, newParentName: string) {
  if (!unitName || unitName === newParentName || isDescendantOf(rows, unitName, newParentName)) return rows

  const parentDepth = newParentName ? organizationNodeDepths(rows).get(newParentName) ?? 1 : 0
  return rows.map((rowItem) =>
    rowItem.unitName === unitName
      ? {
          ...rowItem,
          level: organizationLevelFromDepth(parentDepth + 1),
          parentName: newParentName,
        }
      : rowItem,
  )
}

export function buildOrganizationReportingLines(
  rows: OrganizationImportRow[],
  crossReports: OrganizationReportingLine[] = [],
): OrganizationReportingLine[] {
  const directReports = rows
    .filter((rowItem) => rowItem.parentName)
    .map((rowItem) => ({
      fromUnitName: rowItem.unitName,
      id: `direct-${slugify(rowItem.unitName)}-${slugify(rowItem.parentName)}`,
      note: '直接上级汇报',
      toUnitName: rowItem.parentName,
      type: 'direct' as const,
    }))

  return [...directReports, ...crossReports]
}

export function createOrganizationCrossReport(
  rows: OrganizationImportRow[],
  fromUnitName: string,
  toUnitName: string,
  note = '矩阵协同/交叉汇报',
): OrganizationReportingLine | undefined {
  if (!fromUnitName || !toUnitName || fromUnitName === toUnitName) return undefined
  const names = new Set(rows.map((rowItem) => rowItem.unitName))
  if (!names.has(fromUnitName) || !names.has(toUnitName)) return undefined

  return {
    fromUnitName,
    id: `cross-${slugify(fromUnitName)}-${slugify(toUnitName)}`,
    note,
    toUnitName,
    type: 'cross',
  }
}

export function suggestOrganizationCrossReports(rows: OrganizationImportRow[]) {
  const businessUnit = rows.find((rowItem) => /业务|销售|区域|片区|大区|门店/.test(rowItem.unitName))
  const supportUnit = rows.find((rowItem) => /人力|财务|共享|职能|行政|数据/.test(rowItem.unitName))
  const suggested = businessUnit && supportUnit
    ? createOrganizationCrossReport(rows, businessUnit.unitName, supportUnit.unitName, '业务线向共享/职能线交叉协同')
    : undefined

  return suggested ? [suggested] : []
}

export function summarizeOrganizationChart(
  rows: OrganizationImportRow[],
  crossReports: OrganizationReportingLine[] = [],
): OrganizationChartSummary {
  const depths = Array.from(organizationNodeDepths(rows).values())
  const maxDepth = depths.length ? Math.max(...depths) : 0
  const lines = buildOrganizationReportingLines(rows, crossReports)

  return {
    crossReportCount: lines.filter((line) => line.type === 'cross').length,
    directReportCount: lines.filter((line) => line.type === 'direct').length,
    formatCount: organizationChartDefaultFormats.length,
    maxDepth,
    nLevelNodeCount: depths.filter((depth) => depth > 4).length,
  }
}

function readMappedValue(
  values: string[],
  headers: Array<keyof OrganizationImportRow | undefined>,
  key: keyof OrganizationImportRow,
) {
  const index = headers.findIndex((header) => header === key)
  return index >= 0 ? values[index]?.trim() ?? '' : ''
}

export function parseOrganizationImportText(text: string): OrganizationImportRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
  if (!lines.length) return []

  const rawHeaders = splitStructuredLine(lines[0]).map((value) => headerAliases[normalizeHeader(value)] ?? headerAliases[normalizeHeader(value).toLowerCase()])
  const hasMappedHeader = rawHeaders.some(Boolean)
  const headers: Array<keyof OrganizationImportRow | undefined> = hasMappedHeader
    ? rawHeaders
    : ['unitName', 'parentName', 'level', 'owner', 'roleTitle', 'plannedHeadcount', 'activeHeadcount', 'performanceGoal', 'priority']
  const dataLines = hasMappedHeader ? lines.slice(1) : lines

  return dataLines
    .map((line, index) => {
      const values = splitStructuredLine(line)
      const unitName = readMappedValue(values, headers, 'unitName')
      if (!unitName) return undefined

      const plannedHeadcount = numberFromText(readMappedValue(values, headers, 'plannedHeadcount'))
      const activeHeadcount = numberFromText(readMappedValue(values, headers, 'activeHeadcount'))
      return {
        activeHeadcount,
        id: `${slugify(unitName)}-${index}`,
        level: normalizeLevel(readMappedValue(values, headers, 'level')),
        owner: readMappedValue(values, headers, 'owner') || '待指定',
        parentName: readMappedValue(values, headers, 'parentName'),
        performanceGoal: readMappedValue(values, headers, 'performanceGoal') || '待从绩效系统或岗位说明补充',
        plannedHeadcount: plannedHeadcount || Math.max(activeHeadcount, 1),
        priority: normalizePriority(readMappedValue(values, headers, 'priority')),
        roleTitle: readMappedValue(values, headers, 'roleTitle') || unitName,
        unitName,
      }
    })
    .filter((row): row is OrganizationImportRow => Boolean(row))
}

export function buildOrganizationImportTree(rows: OrganizationImportRow[]): OrganizationImportNode[] {
  const nodeMap = new Map<string, OrganizationImportNode>()
  rows.forEach((row) => {
    nodeMap.set(row.unitName, {
      ...row,
      children: [],
      gapHeadcount: Math.max(0, row.plannedHeadcount - row.activeHeadcount),
    })
  })

  const roots: OrganizationImportNode[] = []
  nodeMap.forEach((node) => {
    const parent = node.parentName ? nodeMap.get(node.parentName) : undefined
    if (parent && parent.unitName !== node.unitName) {
      parent.children.push(node)
    } else {
      roots.push(node)
    }
  })

  return roots
}

export function summarizeOrganizationImport(rows: OrganizationImportRow[]): OrganizationImportSummary {
  const plannedHeadcount = rows.reduce((sum, row) => sum + row.plannedHeadcount, 0)
  const activeHeadcount = rows.reduce((sum, row) => sum + row.activeHeadcount, 0)
  const gapHeadcount = Math.max(0, plannedHeadcount - activeHeadcount)
  return {
    activeHeadcount,
    departmentCount: rows.filter((row) => row.level === '部门').length,
    gapHeadcount,
    highPriorityGaps: rows.filter((row) => row.priority === '高' && row.plannedHeadcount > row.activeHeadcount).length,
    plannedHeadcount,
    roleCount: rows.filter((row) => row.level === '岗位' || row.roleTitle !== row.unitName).length,
    topLevelCount: buildOrganizationImportTree(rows).length,
    unitCount: rows.length,
  }
}

export function organizationRowsToDepartmentBriefs(rows: OrganizationImportRow[]) {
  return rows
    .filter((row) => row.level === '部门')
    .map((row) => ({
      departmentName: row.unitName,
      plainNeed: row.performanceGoal,
      roleCount: Math.max(1, rows.filter((item) => item.parentName === row.unitName).length),
      targetHeadcount: row.plannedHeadcount,
    }))
}
