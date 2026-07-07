<script setup lang="ts">
import { computed, ref } from 'vue'
import { initialCandidates } from './data'
import {
  defaultBossMailboxResumeSamples,
  defaultBossServiceCadenceRules,
  rateBossMailboxResume,
} from './lib/bossAutomationServices'
import { buildBossRecruitingPipeline, summarizeBossPipeline } from './lib/bossRecruitingFlow'
import {
  buildMailServerDashboard,
  defaultMailServerAccounts,
  defaultResumeMailBatch,
  parseResumeMailToRatingInput,
} from './lib/mailServerServices'
import { defaultMobileReminderTasks, buildMobileWorkSummary } from './lib/mobileWorkTerminal'
import { organizationCompanyTemplates } from './lib/organizationImport'
import DevelopmentProgressPanel from './components/DevelopmentProgressPanel.vue'
import RecruitingPriorityPanel from './components/RecruitingPriorityPanel.vue'
import { buildRecruitingMainFlowAcceleration } from './lib/recruitingMainFlow'
import { buildRecruitingPriorityDashboard } from './lib/recruitingPriority'
import { buildSidebarModuleBadge, sidebarBadgeTone } from './lib/sidebarBadges'

type SectionId =
  | 'dashboard'
  | 'strategy'
  | 'organization'
  | 'publishing'
  | 'touch'
  | 'mail'
  | 'candidates'
  | 'interview'
  | 'mobile'
  | 'progress'
  | 'settings'
  | 'risk'

const edition = ref(new URLSearchParams(window.location.search).get('edition') === 'international' ? 'INTL' : 'STD')
const languages = ['简', '繁', 'EN', 'DE', 'FR', 'JP', 'KR', 'ES', 'IT', '更多']
const languageIndex = ref(Math.max(0, languages.indexOf(new URLSearchParams(window.location.search).get('locale') === 'en-US' ? 'EN' : '简')))
const sectionIds: SectionId[] = ['dashboard', 'strategy', 'organization', 'publishing', 'touch', 'mail', 'candidates', 'interview', 'mobile', 'progress', 'settings', 'risk']
const initialSection = new URLSearchParams(window.location.search).get('section')
const activeSection = ref<SectionId>(sectionIds.includes(initialSection as SectionId) ? (initialSection as SectionId) : 'touch')

const menuItems: Array<{ id: SectionId; label: string; moduleCount: number; alertCount: number; protected?: boolean }> = [
  { alertCount: 3, id: 'strategy', label: '人力资源规划', moduleCount: 4 },
  { alertCount: 2, id: 'organization', label: '组织架构', moduleCount: 8 },
  { alertCount: 8, id: 'publishing', label: '岗位发布', moduleCount: 16 },
  { alertCount: 11, id: 'touch', label: '招聘触达', moduleCount: 18 },
  { alertCount: 6, id: 'mail', label: '邮件服务器', moduleCount: 12 },
  { alertCount: 4, id: 'candidates', label: '简历库', moduleCount: 9 },
  { alertCount: 7, id: 'interview', label: '面试邀约', moduleCount: 14 },
  { alertCount: 5, id: 'mobile', label: '移动工作站', moduleCount: 8 },
  { alertCount: 1, id: 'progress', label: '开发进度', moduleCount: 8 },
  { alertCount: 1, id: 'settings', label: '系统设置', moduleCount: 10, protected: true },
  { alertCount: 2, id: 'risk', label: '容灾与权限', moduleCount: 6, protected: true },
]

const newsItems = [
  { tone: 'red', text: '紧急：高权限容灾、外部账号授权和真实外发必须人工确认' },
  { tone: 'orange', text: '提醒：招聘触达频率按平台规则与账号额度执行' },
  { tone: 'blue', text: '招聘平台动态：BOSS授权接入、邮件简历同步和人工确认队列优先观察' },
  { tone: 'black', text: '岗位资讯：业务岗、技术岗、内容岗和合伙兼职岗位进入分层触达池' },
  { tone: 'green', text: '优秀进展：招聘主流程加速台已接入总览与触达页面' },
  { tone: 'blue', text: '天气：建议关注通勤、面试到场和户外岗位排班变化' },
]

const bossPipeline = buildBossRecruitingPipeline({
  now: '2026-06-30T09:30:00+08:00',
  candidates: [
    {
      chats: [{ author: 'candidate', channel: 'bossPlatformChat', content: '已补充简历，方便线上初试。', occurredAt: '2026-06-30T09:02:00+08:00' }],
      contactExchange: { phone: { consentRecorded: true, value: '13800000001' } },
      emailResumes: [{ attachmentName: '李晨-业务经理.pdf', from: 'lichen@example.com', mailbox: 'hr@heiwenshi.ai', receivedAt: '2026-06-30T09:05:00+08:00', subject: '李晨-业务经理简历' }],
      id: 'boss-li-chen',
      interview: { confirmedByHumanAt: '2026-06-30T09:20:00+08:00', onlineMeetingProvider: 'feishuMeeting', proposedSlots: ['今天 15:00', '明天 10:30'], reviewer: '陈HR' },
      name: '李晨',
      resumeCollection: { methods: ['emailHostedInbox', 'platformAttachment'], status: 'received' },
      salaryBudgetK: { max: 22, min: 15 },
      salaryExpectationK: { max: 20, min: 16 },
      scoreSignals: { communication: 88, evidence: 86, experience: 92, intent: 84, resumeMatch: 90, scarcity: 76 },
      source: 'bossApplicant',
      targetRole: '业务经理',
    },
    {
      chats: [{ author: 'system', channel: 'email', content: '邮件简历已结构化评分。', occurredAt: '2026-06-30T09:14:00+08:00' }],
      emailResumes: [{ attachmentName: '周敏-财务经理.pdf', from: 'zhoumin@example.com', mailbox: 'hr@heiwenshi.ai', receivedAt: '2026-06-30T09:12:00+08:00', subject: '周敏-财务经理简历' }],
      greeting: { status: 'queued' },
      id: 'boss-zhou-min',
      name: '周敏',
      resumeCollection: { methods: ['emailHostedInbox'], status: 'received' },
      salaryBudgetK: { max: 25, min: 18 },
      salaryExpectationK: { max: 24, min: 20 },
      scoreSignals: { communication: 78, evidence: 82, experience: 90, intent: 76, resumeMatch: 88, scarcity: 72 },
      source: 'emailHostedInbox',
      targetRole: '财务经理',
    },
    {
      chats: [{ author: 'candidate', channel: 'bossPlatformChat', content: '薪资和作业安排需要再确认。', occurredAt: '2026-06-30T09:18:00+08:00' }],
      id: 'boss-chen-lin',
      interview: { confirmationDeadlineAt: '2026-06-30T10:30:00+08:00', onlineMeetingProvider: 'tencentMeeting', proposedSlots: ['明天 14:00'], reviewer: '内容负责人' },
      name: '陈琳',
      resumeCollection: { methods: ['platformAttachment'], status: 'requested' },
      salaryBudgetK: { max: 18, min: 12 },
      salaryExpectationK: { max: 22, min: 18 },
      scoreSignals: { communication: 70, evidence: 72, experience: 80, intent: 68, resumeMatch: 77, scarcity: 66 },
      source: 'bossSearch',
      targetRole: '自媒体创意制作',
    },
  ],
})

const mailDashboard = buildMailServerDashboard({
  accounts: defaultMailServerAccounts,
  mails: defaultResumeMailBatch,
})
const resumeRatings = defaultResumeMailBatch.map(parseResumeMailToRatingInput).map(rateBossMailboxResume)
const accelerator = buildRecruitingMainFlowAcceleration({ mailDashboard, pipeline: bossPipeline, resumeRatings })
const recruitingPriority = buildRecruitingPriorityDashboard({
  cadenceRules: defaultBossServiceCadenceRules,
  mails: defaultResumeMailBatch,
  pipeline: bossPipeline,
  ratings: resumeRatings,
})
const bossSummary = summarizeBossPipeline(bossPipeline)
const mobileSummary = buildMobileWorkSummary(defaultMobileReminderTasks)
const organizationTemplates = organizationCompanyTemplates.slice(0, 8)

const pageTitle = computed(() => (edition.value === 'STD' ? 'Standard / 标准版' : 'International / 国际版'))
const activeMenuLabel = computed(() => menuItems.find((item) => item.id === activeSection.value)?.label ?? '总览')
const heroStats = computed(() => [
  { label: '候选人', value: initialCandidates.length, tone: 'blue' },
  { label: '邮件简历', value: mailDashboard.receivedResumeCount, tone: 'green' },
  { label: '待人工复核', value: mailDashboard.manualReviewCount + bossSummary.timedOutDraftsAwaitingReview, tone: 'orange' },
  { label: '可邀约', value: mailDashboard.readyToInviteCount + bossSummary.humanConfirmedDrafts, tone: 'green' },
])

function cycleLanguage() {
  languageIndex.value = (languageIndex.value + 1) % languages.length
}

function switchEdition() {
  edition.value = edition.value === 'STD' ? 'INTL' : 'STD'
}

function setActiveSection(sectionId: SectionId) {
  activeSection.value = sectionId
  const nextUrl = new URL(window.location.href)
  nextUrl.searchParams.set('section', sectionId)
  window.history.replaceState({}, '', nextUrl)
}

function formatCount(value: number) {
  return String(Math.min(99, Math.max(0, value))).padStart(2, '0')
}
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar">
      <div class="brand">
        <img class="brand-logo" src="/logo-bgaihrs.svg" alt="BGAIHRS logo" />
        <div>
          <strong>黑卫士 AI HR</strong>
          <small>BGAIHRS · Vue</small>
        </div>
      </div>

      <button class="home-button" :class="{ active: activeSection === 'dashboard' }" @click="setActiveSection('dashboard')">
        <span>总览</span>
        <b>01</b>
      </button>

      <nav aria-label="主菜单">
        <button
          v-for="item in menuItems"
          :key="item.id"
          class="menu-item"
          :class="{ active: activeSection === item.id, protected: item.protected }"
          @click="setActiveSection(item.id)"
        >
          <span>{{ item.label }}</span>
          <em :class="sidebarBadgeTone(item.alertCount, item.protected, item.alertCount <= 2)">
            {{ formatCount(item.alertCount) }}
          </em>
          <b>{{ buildSidebarModuleBadge(item.label, item.moduleCount).text }}</b>
        </button>
      </nav>

      <footer>
        <small>V1.2.0</small>
        <small>Author Alex Ho</small>
      </footer>
    </aside>

    <main class="workspace">
      <header class="topbar">
        <section>
          <p>{{ pageTitle }}</p>
          <h1>黑卫士 AI HR 系统</h1>
        </section>
        <div class="top-actions">
          <button @click="switchEdition">{{ edition }}</button>
          <button @click="cycleLanguage">{{ languages[languageIndex] }}</button>
          <button>PWA</button>
        </div>
      </header>

      <div class="news-strip" aria-label="动态资讯">
        <div class="news-track">
          <span v-for="item in newsItems" :key="item.text" :class="`news-${item.tone}`">{{ item.text }}</span>
        </div>
      </div>

      <section class="section-head">
        <div>
          <p>当前模块</p>
          <h2>{{ activeMenuLabel }}</h2>
        </div>
        <div class="quick-input">
          <button aria-label="语音输入">🎙</button>
          <input placeholder="输入岗位、候选人、邮件或组织关键词" />
          <button aria-label="推荐选项">⌄</button>
        </div>
      </section>

      <section v-if="activeSection === 'dashboard'" class="grid">
        <article v-for="stat in heroStats" :key="stat.label" class="stat-card" :class="stat.tone">
          <span>{{ stat.label }}</span>
          <strong>{{ stat.value }}</strong>
        </article>
      </section>

      <DevelopmentProgressPanel v-if="['dashboard', 'progress'].includes(activeSection)" />

      <RecruitingPriorityPanel
        v-if="['dashboard', 'touch', 'mail', 'candidates', 'interview'].includes(activeSection)"
        :dashboard="recruitingPriority"
      />

      <section v-if="activeSection !== 'progress'" class="card accelerator-card">
        <div class="card-title">
          <div>
            <p>招聘主流程</p>
            <h3>加速台 {{ accelerator.accelerationScore }}%</h3>
          </div>
          <span>{{ accelerator.bottleneck }}</span>
        </div>
        <div class="flow">
          <article v-for="stage in accelerator.stages" :key="stage.id" :class="`stage ${stage.tone}`">
            <span>{{ stage.label }}</span>
            <strong>{{ stage.done }}/{{ stage.target }}</strong>
            <div class="progress"><i :style="{ width: `${stage.percent}%` }"></i></div>
            <small>{{ stage.nextAction }}</small>
          </article>
        </div>
      </section>

      <section v-if="activeSection !== 'progress'" class="content-grid">
        <article class="card">
          <div class="card-title">
            <div>
              <p>招聘触达</p>
              <h3>BOSS授权与队列</h3>
            </div>
            <span>{{ bossSummary.greetingQueueSize }} 个待触达</span>
          </div>
          <div class="horizontal-list">
            <div v-for="rule in defaultBossServiceCadenceRules" :key="rule.id" class="mini-card">
              <strong>{{ rule.title }}</strong>
              <span>{{ rule.activeWindow }}</span>
              <small>上限 {{ rule.dailyLimit }} / 间隔 {{ rule.minIntervalMinutes }} 分钟</small>
            </div>
          </div>
        </article>

        <article class="card">
          <div class="card-title">
            <div>
              <p>邮件服务器</p>
              <h3>简历接收与邀约草稿</h3>
            </div>
            <span>{{ mailDashboard.connectedCount }}/{{ mailDashboard.accountCount }} 已连接</span>
          </div>
          <div class="mail-grid">
            <div v-for="rating in resumeRatings" :key="rating.candidateName" class="mail-row">
              <b>{{ rating.gradeCode }}</b>
              <span>{{ rating.candidateName }} · {{ rating.targetRole }}</span>
              <small>{{ rating.autoFlow }}</small>
            </div>
          </div>
        </article>

        <article class="card">
          <div class="card-title">
            <div>
              <p>组织架构</p>
              <h3>按公司规模选择模板</h3>
            </div>
            <span>支持 N 级、交叉汇报</span>
          </div>
          <div class="template-grid">
            <button v-for="template in organizationTemplates" :key="template.id">
              <strong>{{ template.label }}</strong>
              <small>{{ template.description }}</small>
            </button>
          </div>
        </article>

        <article class="card">
          <div class="card-title">
            <div>
              <p>移动工作站</p>
              <h3>提醒、报到、作业、Offer</h3>
            </div>
            <span>{{ mobileSummary.pendingDoubleConfirm }} 个双确认</span>
          </div>
          <div class="mobile-grid">
            <div><strong>{{ mobileSummary.total }}</strong><span>任务</span></div>
            <div><strong>{{ mobileSummary.interviews }}</strong><span>面试</span></div>
            <div><strong>{{ mobileSummary.homework }}</strong><span>作业</span></div>
            <div><strong>{{ mobileSummary.critical }}</strong><span>紧急</span></div>
          </div>
        </article>
      </section>

      <section v-if="activeSection !== 'progress'" class="card roadmap">
        <div class="card-title">
          <div>
            <p>Vue迁移说明</p>
            <h3>当前运行入口已改为 Vue</h3>
          </div>
          <span>Logo 使用 BGAIHRS 首字母规则</span>
        </div>
        <ol>
          <li>Logo 缩写来自 Black Guardian Artificial Intelligence Human Resources System。</li>
          <li>先完成 Vue 入口、响应式布局和关键业务数据接入。</li>
          <li>下一步把旧 React 页面拆成 Vue 子组件，单文件控制在 1500 行以内。</li>
          <li>真实外部平台仍按授权接口、人工确认队列和合规边界推进。</li>
        </ol>
      </section>
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  display: grid;
  grid-template-columns: 236px minmax(0, 1fr);
  min-height: 100vh;
  background: #f3f6fb;
}

.sidebar {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 16px 12px;
  background: #101828;
  color: #e5edf8;
}

.brand,
.topbar,
.section-head,
.card-title,
.menu-item,
.home-button,
.quick-input {
  display: flex;
  align-items: center;
}

.brand {
  gap: 10px;
  min-height: 48px;
  margin-bottom: 14px;
}

.brand-logo {
  width: 34px;
  height: 34px;
  flex: 0 0 auto;
  border-radius: 8px;
  object-fit: cover;
}

.brand strong,
.card-title h3,
.section-head h2,
.topbar h1 {
  margin: 0;
}

.brand small,
.card-title p,
.section-head p,
.topbar p,
.mini-card small,
.mail-row small {
  color: #667085;
  margin: 0;
}

.sidebar .brand small {
  color: #98a2b3;
}

nav {
  display: grid;
  gap: 6px;
  overflow-y: auto;
  padding-right: 2px;
}

.menu-item,
.home-button {
  position: relative;
  justify-content: space-between;
  width: 100%;
  min-height: 38px;
  border: 0;
  border-radius: 8px;
  padding: 8px 9px;
  color: #d0d5dd;
  background: transparent;
  cursor: pointer;
  text-align: left;
}

.menu-item.active,
.home-button.active {
  background: #1d2939;
  color: #fff;
}

.menu-item.protected span {
  color: #ff8a65;
  font-weight: 700;
}

.menu-item em {
  position: absolute;
  top: 2px;
  right: 34px;
  display: grid;
  place-items: center;
  min-width: 22px;
  height: 16px;
  border-radius: 999px;
  font-size: 10px;
  font-style: normal;
  color: #fff;
}

.menu-item em.red {
  background: #ef4444;
}

.menu-item em.orange {
  background: #f97316;
}

.menu-item em.blue,
.menu-item em.none {
  background: #2563eb;
}

.menu-item em.green {
  background: #16a34a;
}

.menu-item b,
.home-button b {
  font-size: 12px;
  color: #98a2b3;
}

.sidebar footer {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 14px;
  color: #98a2b3;
}

.workspace {
  min-width: 0;
  padding: 16px;
}

.topbar {
  justify-content: space-between;
  gap: 16px;
  min-height: 58px;
}

.topbar h1 {
  font-size: clamp(22px, 3vw, 34px);
  letter-spacing: 0;
}

.top-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.top-actions button,
.quick-input button,
.template-grid button {
  border: 1px solid #d0d5dd;
  border-radius: 8px;
  background: #fff;
  color: #1f2937;
  cursor: pointer;
}

.top-actions button {
  min-width: 52px;
  height: 34px;
}

.news-strip {
  overflow: hidden;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #fff;
}

.news-track {
  display: inline-flex;
  gap: 28px;
  min-width: max-content;
  padding: 9px 14px;
  animation: ticker 36s linear infinite;
}

.news-track span {
  white-space: nowrap;
  font-size: 13px;
}

.news-red {
  color: #dc2626;
}

.news-orange {
  color: #ea580c;
}

.news-blue {
  color: #2563eb;
}

.news-green {
  color: #16a34a;
}

.news-black {
  color: #111827;
}

@keyframes ticker {
  from {
    transform: translateX(20%);
  }
  to {
    transform: translateX(-55%);
  }
}

.section-head {
  justify-content: space-between;
  gap: 16px;
  margin: 16px 0;
}

.quick-input {
  width: min(560px, 100%);
  border: 1px solid #d0d5dd;
  border-radius: 8px;
  background: #fff;
}

.quick-input input {
  width: 100%;
  min-width: 0;
  border: 0;
  padding: 10px 8px;
  outline: none;
}

.quick-input button {
  width: 36px;
  height: 36px;
  border: 0;
  background: transparent;
}

.grid,
.content-grid,
.flow,
.template-grid,
.mobile-grid,
.mail-grid,
.horizontal-list {
  display: grid;
  gap: 12px;
}

.grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-bottom: 12px;
}

.stat-card,
.card,
.stage,
.mini-card,
.mail-row,
.mobile-grid div {
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #fff;
}

.stat-card {
  padding: 14px;
}

.stat-card strong {
  display: block;
  margin-top: 6px;
  font-size: 28px;
}

.stat-card.green {
  border-color: #86efac;
}

.stat-card.orange {
  border-color: #fdba74;
}

.stat-card.blue {
  border-color: #93c5fd;
}

.card {
  padding: 14px;
}

.card-title {
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.card-title > span {
  color: #475467;
  font-size: 13px;
  text-align: right;
}

.accelerator-card {
  margin-bottom: 12px;
}

.flow {
  grid-template-columns: repeat(5, minmax(150px, 1fr));
}

.stage {
  padding: 12px;
}

.stage strong {
  display: block;
  margin: 8px 0;
}

.stage small {
  color: #667085;
}

.stage.green {
  border-color: #86efac;
}

.stage.blue {
  border-color: #93c5fd;
}

.stage.orange {
  border-color: #fdba74;
}

.stage.red {
  border-color: #fca5a5;
}

.progress {
  height: 7px;
  overflow: hidden;
  border-radius: 999px;
  background: #e5e7eb;
  margin-bottom: 8px;
}

.progress i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #2563eb;
}

.content-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.horizontal-list {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.mini-card {
  padding: 12px;
}

.mini-card span,
.mini-card small {
  display: block;
  margin-top: 6px;
}

.mail-grid {
  grid-template-columns: 1fr;
}

.mail-row {
  display: grid;
  grid-template-columns: 72px 1fr auto;
  gap: 10px;
  align-items: center;
  padding: 10px 12px;
}

.mail-row b {
  color: #2563eb;
}

.template-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.template-grid button {
  display: grid;
  gap: 6px;
  min-height: 70px;
  padding: 10px;
  text-align: left;
}

.mobile-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.mobile-grid div {
  padding: 12px;
  text-align: center;
}

.mobile-grid strong {
  display: block;
  font-size: 24px;
}

.roadmap {
  margin-top: 12px;
}

.roadmap li {
  margin: 6px 0;
}

@media (max-width: 1180px) {
  .app-shell {
    grid-template-columns: 72px minmax(0, 1fr);
  }

  .brand div,
  .menu-item span,
  .home-button span,
  .sidebar footer {
    display: none;
  }

  .menu-item,
  .home-button {
    justify-content: center;
  }

  .menu-item em {
    right: 6px;
  }

  .grid,
  .content-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .flow,
  .horizontal-list {
    grid-template-columns: repeat(3, minmax(180px, 1fr));
    overflow-x: auto;
  }
}

@media (max-width: 760px) {
  .app-shell {
    display: block;
  }

  .sidebar {
    position: static;
    height: auto;
  }

  nav {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .brand div,
  .menu-item span,
  .home-button span,
  .sidebar footer {
    display: initial;
  }

  .workspace {
    padding: 12px;
  }

  .topbar,
  .section-head,
  .card-title {
    align-items: flex-start;
    flex-direction: column;
  }

  .grid,
  .content-grid,
  .flow,
  .horizontal-list,
  .template-grid,
  .mobile-grid {
    grid-template-columns: 1fr;
  }

  .mail-row {
    grid-template-columns: 1fr;
  }
}
</style>
