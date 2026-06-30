<script setup lang="ts">
import type { RecruitingPriorityDashboard, RecruitingTouchStatus, RecruitingWorkStatus } from '../lib/recruitingPriority'

defineProps<{
  dashboard: RecruitingPriorityDashboard
}>()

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
    needsHuman: '待人工',
    paused: '已暂停',
    queued: '排队中',
  }[status]
}
</script>

<template>
  <section class="priority-panel">
    <article class="priority-hero">
      <div>
        <p>招聘模块 + 触达模块</p>
        <h3>今日优先操作台</h3>
      </div>
      <span>{{ dashboard.complianceNote }}</span>
    </article>

    <div class="priority-stats">
      <article>
        <span>总候选人</span>
        <strong>{{ dashboard.summary.totalCandidates }}</strong>
      </article>
      <article>
        <span>可邀约</span>
        <strong>{{ dashboard.summary.readyToInvite }}</strong>
      </article>
      <article>
        <span>人工复核</span>
        <strong>{{ dashboard.summary.manualReview }}</strong>
      </article>
      <article>
        <span>触达队列</span>
        <strong>{{ dashboard.summary.touchQueueSize }}</strong>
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
          </div>
          <div v-for="candidate in dashboard.candidates.slice(0, 8)" :key="candidate.id" class="candidate-row">
            <span>
              <strong>{{ candidate.name }}</strong>
              <small>{{ candidate.channel }} · {{ candidate.role }}</small>
            </span>
            <b>{{ candidate.gradeCode }}</b>
            <em :class="candidate.status">{{ statusText(candidate.status) }}</em>
            <small>{{ candidate.nextAction }}</small>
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
          <div v-for="item in dashboard.touchQueue.slice(0, 8)" :key="item.id" class="touch-item" :class="item.priority">
            <div>
              <strong>{{ item.candidateName }}</strong>
              <small>{{ item.reason }}</small>
            </div>
            <span>{{ touchStatusText(item.status) }}</span>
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
        <span>平均使用 {{ dashboard.summary.averageTouchUsage }}%</span>
      </div>
      <div class="account-grid">
        <div v-for="account in dashboard.touchAccounts" :key="account.id" class="account-card">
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
        <li v-for="item in dashboard.actionPlan" :key="item">{{ item }}</li>
      </ol>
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
  grid-template-columns: 1.15fr 64px 86px 1.4fr;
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

  .candidate-row small:last-child,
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
}
</style>
