<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  browserLocalStorage,
  localPersistenceKeys,
  readPersistedValue,
  writePersistedValue,
} from '../lib/localPersistence'
import {
  applyRecruitingPriorityWorkflowState,
  resetRecruitingPriorityWorkflowState,
  updateCandidateWorkflowState,
  updateTouchWorkflowState,
  type RecruitingPriorityDashboard,
  type RecruitingPriorityWorkflowState,
  type RecruitingTouchStatus,
  type RecruitingWorkStatus,
} from '../lib/recruitingPriority'

const props = defineProps<{
  dashboard: RecruitingPriorityDashboard
}>()

const storage = browserLocalStorage()
const workflowState = ref(
  readPersistedValue<RecruitingPriorityWorkflowState>(
    storage,
    localPersistenceKeys.recruitingPriorityWorkflowState,
    resetRecruitingPriorityWorkflowState(),
  ),
)
const viewDashboard = computed(() => applyRecruitingPriorityWorkflowState(props.dashboard, workflowState.value))

function statusText(status: RecruitingWorkStatus) {
  return {
    confirmed: '已确认',
    inviteDraft: '邀约草稿',
    manualReview: '人工复核',
    new: '新进入',
    scheduled: '已排期',
  }[status]
}

function touchStatusText(status: RecruitingTouchStatus) {
  return {
    confirmed: '已确认',
    done: '已完成',
    needsHuman: '待人工',
    paused: '已暂停',
    queued: '排队中',
  }[status]
}

function saveWorkflowState(nextState: RecruitingPriorityWorkflowState) {
  workflowState.value = nextState
  writePersistedValue(storage, localPersistenceKeys.recruitingPriorityWorkflowState, nextState)
}

function setCandidateStatus(candidateId: string, status: RecruitingWorkStatus, note: string) {
  saveWorkflowState(updateCandidateWorkflowState(workflowState.value, candidateId, status, note))
}

function setTouchStatus(touchId: string, status: RecruitingTouchStatus, note: string) {
  saveWorkflowState(updateTouchWorkflowState(workflowState.value, touchId, status, note))
}

function clearLocalActions() {
  saveWorkflowState(resetRecruitingPriorityWorkflowState())
}
</script>

<template>
  <section class="priority-panel">
    <article class="priority-hero">
      <div>
        <p>招聘模块 + 触达模块</p>
        <h3>今日优先操作台</h3>
      </div>
      <span>{{ viewDashboard.complianceNote }}</span>
    </article>

    <div class="priority-stats">
      <article>
        <span>总候选人</span>
        <strong>{{ viewDashboard.summary.totalCandidates }}</strong>
      </article>
      <article>
        <span>可邀约</span>
        <strong>{{ viewDashboard.summary.readyToInvite }}</strong>
      </article>
      <article>
        <span>人工复核</span>
        <strong>{{ viewDashboard.summary.manualReview }}</strong>
      </article>
      <article>
        <span>触达队列</span>
        <strong>{{ viewDashboard.summary.touchQueueSize }}</strong>
      </article>
    </div>

    <div class="priority-grid">
      <article class="priority-card">
        <div class="priority-title">
          <div>
            <p>招聘处理池</p>
            <h4>先分流，再邀约</h4>
          </div>
          <span>按人工复核和分数优先</span>
        </div>
        <div class="candidate-table">
          <div class="candidate-row candidate-head">
            <b>候选人</b>
            <b>等级</b>
            <b>状态</b>
            <b>下一步</b>
            <b>操作</b>
          </div>
          <div v-for="candidate in viewDashboard.candidates.slice(0, 8)" :key="candidate.id" class="candidate-row">
            <span>
              <strong>{{ candidate.name }}</strong>
              <small>{{ candidate.channel }} · {{ candidate.role }}</small>
            </span>
            <b>{{ candidate.gradeCode }}</b>
            <em :class="candidate.status">{{ statusText(candidate.status) }}</em>
            <small>{{ candidate.nextAction }}</small>
            <div class="row-actions">
              <button @click="setCandidateStatus(candidate.id, 'confirmed', 'HR确认邀约草稿')">确认邀约</button>
              <button @click="setCandidateStatus(candidate.id, 'manualReview', '转入人工复核')">转复核</button>
              <button @click="setCandidateStatus(candidate.id, 'scheduled', '进入面试安排')">进面试</button>
            </div>
          </div>
        </div>
      </article>

      <article class="priority-card">
        <div class="priority-title">
          <div>
            <p>触达队列</p>
            <h4>打招呼、邀约、刷新</h4>
          </div>
          <span>只生成队列和草稿</span>
        </div>
        <div class="touch-list">
          <div v-for="item in viewDashboard.touchQueue.slice(0, 8)" :key="item.id" class="touch-item" :class="item.priority">
            <div>
              <strong>{{ item.candidateName }}</strong>
              <small>{{ item.reason }}</small>
            </div>
            <span>{{ touchStatusText(item.status) }}</span>
            <div class="touch-actions">
              <button v-if="item.status === 'paused'" @click="setTouchStatus(item.id, 'queued', '继续排队')">继续</button>
              <button v-else @click="setTouchStatus(item.id, 'paused', '暂停触达')">暂停</button>
              <button @click="setTouchStatus(item.id, 'confirmed', '人工确认')">确认</button>
              <button @click="setTouchStatus(item.id, 'done', '触达完成')">完成</button>
            </div>
          </div>
        </div>
      </article>
    </div>

    <article class="priority-card touch-accounts">
      <div class="priority-title">
        <div>
          <p>触达频率与额度</p>
          <h4>账号规则</h4>
        </div>
        <span>平均使用 {{ viewDashboard.summary.averageTouchUsage }}%</span>
      </div>
      <div class="account-grid">
        <div v-for="account in viewDashboard.touchAccounts" :key="account.id" class="account-card">
          <strong>{{ account.ruleTitle }}</strong>
          <span>{{ account.activeWindow }}</span>
          <div class="quota-bar"><i :style="{ width: `${Math.round((account.used / account.limit) * 100)}%` }"></i></div>
          <small>已排 {{ account.used }} / 上限 {{ account.limit }} · 剩余 {{ account.remaining }} · {{ account.status }}</small>
        </div>
      </div>
    </article>

    <article class="priority-card">
      <div class="priority-title">
        <div>
          <p>下一步动作</p>
          <h4>只推进这两个模块</h4>
        </div>
        <span>招聘优先</span>
      </div>
      <ol class="action-plan">
        <li v-for="item in viewDashboard.actionPlan" :key="item">{{ item }}</li>
      </ol>
    </article>

    <article class="priority-card operation-log-card">
      <div class="priority-title">
        <div>
          <p>本地操作记录</p>
          <h4>刷新后保留</h4>
        </div>
        <button class="clear-button" @click="clearLocalActions">清空本地操作</button>
      </div>
      <div v-if="workflowState.operationLog.length" class="operation-log">
        <div v-for="item in workflowState.operationLog.slice(0, 6)" :key="item.id">
          <strong>{{ item.action }}</strong>
          <span>{{ item.note }}</span>
        </div>
      </div>
      <p v-else class="empty-log">暂无人工操作记录。</p>
    </article>
  </section>
</template>

<style scoped>
.priority-panel,
.priority-grid,
.priority-stats,
.account-grid,
.touch-list,
.candidate-table {
  display: grid;
  gap: 12px;
}

.priority-panel {
  margin-bottom: 12px;
}

.priority-hero,
.priority-card,
.priority-stats article {
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #fff;
}

.priority-hero {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 14px;
  border-color: #93c5fd;
}

.priority-hero p,
.priority-title p {
  margin: 0;
  color: #667085;
}

.priority-hero h3,
.priority-title h4 {
  margin: 0;
}

.priority-hero span,
.priority-title > span {
  color: #475467;
  font-size: 13px;
  text-align: right;
}

.priority-stats {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.priority-stats article {
  padding: 12px;
}

.priority-stats strong {
  display: block;
  margin-top: 6px;
  font-size: 26px;
}

.priority-grid {
  grid-template-columns: 1.15fr .85fr;
}

.priority-card {
  padding: 14px;
}

.priority-title {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.candidate-row {
  display: grid;
  grid-template-columns: 1.05fr 56px 76px 1.15fr 170px;
  gap: 10px;
  align-items: center;
  min-height: 42px;
  padding: 9px 10px;
  border: 1px solid #eef2f7;
  border-radius: 8px;
}

.candidate-head {
  background: #f8fafc;
  color: #475467;
}

.candidate-row small,
.touch-item small,
.account-card small {
  display: block;
  color: #667085;
}

.candidate-row em {
  justify-self: start;
  border-radius: 999px;
  padding: 3px 8px;
  font-size: 12px;
  font-style: normal;
}

.candidate-row em.manualReview {
  color: #b42318;
  background: #fee4e2;
}

.candidate-row em.inviteDraft {
  color: #175cd3;
  background: #dbeafe;
}

.candidate-row em.confirmed,
.candidate-row em.scheduled {
  color: #027a48;
  background: #dcfce7;
}

.candidate-row em.new {
  color: #344054;
  background: #f2f4f7;
}

.touch-list {
  grid-template-columns: 1fr;
}

.touch-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border: 1px solid #eef2f7;
  border-left: 4px solid #2563eb;
  border-radius: 8px;
  padding: 10px;
}

.touch-item.urgent,
.touch-item.manualReview {
  border-left-color: #ef4444;
}

.touch-item.high {
  border-left-color: #f97316;
}

.touch-item span {
  flex: 0 0 auto;
  border-radius: 999px;
  background: #f2f4f7;
  color: #344054;
  font-size: 12px;
  padding: 4px 8px;
}

.row-actions,
.touch-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: flex-end;
}

.row-actions button,
.touch-actions button,
.clear-button {
  min-height: 28px;
  border: 1px solid #d0d5dd;
  border-radius: 7px;
  background: #fff;
  color: #1f2937;
  cursor: pointer;
  font-size: 12px;
  padding: 4px 8px;
}

.row-actions button:first-child,
.touch-actions button:nth-last-child(2) {
  border-color: #93c5fd;
  color: #175cd3;
}

.row-actions button:last-child,
.touch-actions button:last-child {
  border-color: #86efac;
  color: #027a48;
}

.operation-log-card {
  border-color: #bfdbfe;
}

.operation-log {
  display: grid;
  gap: 8px;
}

.operation-log div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  border: 1px solid #eef2f7;
  border-radius: 8px;
  padding: 9px 10px;
}

.operation-log span,
.empty-log {
  color: #667085;
}

.account-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.account-card {
  display: grid;
  gap: 7px;
  border: 1px solid #eef2f7;
  border-radius: 8px;
  padding: 11px;
}

.account-card span {
  color: #475467;
}

.quota-bar {
  height: 7px;
  overflow: hidden;
  border-radius: 999px;
  background: #e5e7eb;
}

.quota-bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #2563eb;
}

.action-plan {
  margin: 0;
  padding-left: 20px;
}

.action-plan li {
  margin: 6px 0;
}

@media (max-width: 1120px) {
  .priority-grid,
  .priority-stats,
  .account-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .candidate-row {
    grid-template-columns: 1fr 52px 76px;
  }

  .candidate-row > small,
  .row-actions,
  .candidate-head b:last-child {
    grid-column: 1 / -1;
  }
}

@media (max-width: 760px) {
  .priority-hero,
  .priority-title {
    flex-direction: column;
  }

  .priority-grid,
  .priority-stats,
  .account-grid {
    grid-template-columns: 1fr;
  }

  .candidate-row {
    grid-template-columns: 1fr;
  }

  .row-actions,
  .touch-actions,
  .operation-log div {
    justify-content: flex-start;
  }
}
</style>
