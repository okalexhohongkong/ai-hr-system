export type DevelopmentPhaseId = 'D0' | 'D1' | 'D2' | 'D3' | 'D4'

export type DevelopmentProgressTone = 'blue' | 'green' | 'orange' | 'red'

export type DevelopmentProgressPhase = {
  current: string
  id: DevelopmentPhaseId
  next: string
  percent: number
  status: string
  title: string
  tone: DevelopmentProgressTone
}

export type DevelopmentProgressItem = {
  entry: string
  module: string
  output: string
  percent: number
  status: string
  thread: string
  tone: DevelopmentProgressTone
}

export const developmentProgressEntry = {
  label: '开发进度',
  localUrl: 'http://127.0.0.1:5174/?edition=domestic&locale=zh-CN&section=progress',
  sectionId: 'progress',
} as const

export const developmentProgressPhases: DevelopmentProgressPhase[] = [
  {
    current: 'Vue 入口、仓库、远程同步已完成',
    id: 'D0',
    next: '保持同步推送',
    percent: 100,
    status: '已完成',
    title: '基础迁移',
    tone: 'green',
  },
  {
    current: '已拆成状态机、界面、触达联动、看板、测试 5 条线',
    id: 'D1',
    next: '优先完成状态机和主流程界面',
    percent: 78,
    status: '加速中',
    title: '招聘主流程',
    tone: 'blue',
  },
  {
    current: '暂停、继续、确认、完成已可操作',
    id: 'D2',
    next: '补筛选、批量操作、状态归类',
    percent: 72,
    status: '推进中',
    title: '触达模块',
    tone: 'blue',
  },
  {
    current: '已有基础招聘触达统计',
    id: 'D3',
    next: '补计划/实际/百分比和颜色阈值',
    percent: 45,
    status: '待深化',
    title: '数据看板',
    tone: 'orange',
  },
  {
    current: '当前 Vue 页面保持响应式',
    id: 'D4',
    next: '评估 PWA、桌面端、移动端路线',
    percent: 20,
    status: '待启动',
    title: '多端封装',
    tone: 'red',
  },
]

export const developmentProgressItems: DevelopmentProgressItem[] = [
  {
    entry: '当前演示入口',
    module: 'Vue 前端迁移',
    output: 'Vue 主入口、Logo、响应式基础布局',
    percent: 100,
    status: '已完成',
    thread: 'D0',
    tone: 'green',
  },
  {
    entry: '主菜单：招聘触达',
    module: '招聘触达优先操作台',
    output: '候选人和触达任务可操作',
    percent: 82,
    status: '可用化完成',
    thread: 'D1/D2',
    tone: 'green',
  },
  {
    entry: '待接入主流程组件',
    module: '招聘主流程状态机',
    output: '入口、沟通、邀约、初试、复试、作业、Offer、入职流转',
    percent: 72,
    status: '加速中',
    thread: 'D1-A',
    tone: 'blue',
  },
  {
    entry: '待接入主流程组件',
    module: '招聘主流程界面',
    output: '阶段按钮、候选人详情、流程操作区',
    percent: 64,
    status: '推进中',
    thread: 'D1-B',
    tone: 'blue',
  },
  {
    entry: '主菜单：招聘触达',
    module: '触达联动',
    output: '邀约、提醒、催作业、确认时间地点、叫号任务生成',
    percent: 72,
    status: '推进中',
    thread: 'D1-C',
    tone: 'blue',
  },
  {
    entry: '待接入数据看板',
    module: '数据看板百分比',
    output: '计划/实际/百分比/颜色阈值',
    percent: 45,
    status: '待深化',
    thread: 'D1-D',
    tone: 'orange',
  },
  {
    entry: '测试报告',
    module: '测试与验收',
    output: '单元测试、构建、移动端检查、回归验证',
    percent: 66,
    status: '推进中',
    thread: 'D1-E',
    tone: 'blue',
  },
  {
    entry: '主菜单：开发进度',
    module: '开发进度入口',
    output: '应用内进度表和查看入口',
    percent: 100,
    status: '已完成',
    thread: 'D0/D1',
    tone: 'green',
  },
]

export function overallDevelopmentProgress() {
  const total = developmentProgressPhases.reduce((sum, phase) => sum + phase.percent, 0)
  return Math.round(total / developmentProgressPhases.length)
}

export function progressBarText(percent: number) {
  const safePercent = Number.isFinite(percent) ? Math.min(100, Math.max(0, Math.round(percent))) : 0
  const filled = Math.round(safePercent / 10)
  return `${'█'.repeat(filled)}${'░'.repeat(10 - filled)}`
}
