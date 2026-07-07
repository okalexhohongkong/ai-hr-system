<script setup lang="ts">
import {
  developmentProgressEntry,
  developmentProgressItems,
  developmentProgressPhases,
  overallDevelopmentProgress,
  progressBarText,
} from '../lib/developmentProgress'
</script>

<template>
  <section class="development-progress" aria-label="开发进度">
    <article class="progress-hero">
      <div>
        <p>开发进度</p>
        <h3>整体进度 {{ overallDevelopmentProgress() }}%</h3>
      </div>
      <a :href="developmentProgressEntry.localUrl">{{ developmentProgressEntry.label }}</a>
    </article>

    <article class="progress-card">
      <div class="progress-title">
        <div>
          <p>D0-D4 甘特图</p>
          <h4>阶段进度</h4>
        </div>
        <span>每 4 小时同步</span>
      </div>
      <div class="phase-table">
        <div class="phase-row phase-head">
          <b>阶段</b>
          <b>状态</b>
          <b>进度</b>
          <b>当前</b>
          <b>下一步</b>
        </div>
        <div v-for="phase in developmentProgressPhases" :key="phase.id" class="phase-row">
          <strong>{{ phase.id }} {{ phase.title }}</strong>
          <em :class="`tone-${phase.tone}`">{{ phase.status }}</em>
          <span>
            <i>{{ progressBarText(phase.percent) }}</i>
            <small>{{ phase.percent }}%</small>
          </span>
          <small>{{ phase.current }}</small>
          <small>{{ phase.next }}</small>
        </div>
      </div>
    </article>

    <article class="progress-card">
      <div class="progress-title">
        <div>
          <p>每项进展</p>
          <h4>模块/线程/产出</h4>
        </div>
        <span>重点推进 D1</span>
      </div>
      <div class="item-table">
        <div class="item-row item-head">
          <b>模块/事项</b>
          <b>线程</b>
          <b>进度</b>
          <b>状态</b>
          <b>入口或产出</b>
        </div>
        <div v-for="item in developmentProgressItems" :key="`${item.thread}-${item.module}`" class="item-row">
          <strong>{{ item.module }}</strong>
          <b>{{ item.thread }}</b>
          <span>
            <i>{{ progressBarText(item.percent) }}</i>
            <small>{{ item.percent }}%</small>
          </span>
          <em :class="`tone-${item.tone}`">{{ item.status }}</em>
          <small>{{ item.entry }} · {{ item.output }}</small>
        </div>
      </div>
    </article>
  </section>
</template>

<style scoped>
.development-progress {
  display: grid;
  gap: 12px;
  margin-bottom: 12px;
}

.progress-hero,
.progress-card {
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  background: #fff;
}

.progress-hero,
.progress-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.progress-hero {
  padding: 14px;
}

.progress-hero h3,
.progress-title h4,
.progress-title p {
  margin: 0;
}

.progress-hero p,
.progress-title p,
.phase-row small,
.item-row small {
  color: #667085;
}

.progress-hero a {
  border: 1px solid #93c5fd;
  border-radius: 8px;
  color: #175cd3;
  padding: 8px 10px;
  text-decoration: none;
}

.progress-card {
  padding: 14px;
}

.progress-title {
  margin-bottom: 12px;
}

.progress-title > span {
  color: #475467;
  font-size: 13px;
}

.phase-table,
.item-table {
  display: grid;
  gap: 8px;
}

.phase-row,
.item-row {
  display: grid;
  gap: 10px;
  align-items: center;
  border: 1px solid #eef2f7;
  border-radius: 8px;
  padding: 10px;
}

.phase-row {
  grid-template-columns: 120px 76px 128px minmax(0, 1fr) minmax(0, 1fr);
}

.item-row {
  grid-template-columns: 160px 72px 128px 92px minmax(0, 1fr);
}

.phase-head,
.item-head {
  background: #f8fafc;
  color: #475467;
}

.phase-row span,
.item-row span {
  display: grid;
  gap: 3px;
}

.phase-row i,
.item-row i {
  color: #2563eb;
  font-style: normal;
  letter-spacing: 0;
}

.phase-row em,
.item-row em {
  border-radius: 999px;
  font-size: 12px;
  font-style: normal;
  padding: 4px 8px;
  text-align: center;
}

.tone-green {
  background: #dcfce7;
  color: #166534;
}

.tone-blue {
  background: #dbeafe;
  color: #1d4ed8;
}

.tone-orange {
  background: #ffedd5;
  color: #c2410c;
}

.tone-red {
  background: #fee2e2;
  color: #b91c1c;
}

@media (max-width: 980px) {
  .phase-row,
  .item-row {
    grid-template-columns: 1fr 1fr;
  }

  .phase-head,
  .item-head {
    display: none;
  }
}

@media (max-width: 620px) {
  .progress-hero,
  .progress-title {
    align-items: flex-start;
    flex-direction: column;
  }

  .phase-row,
  .item-row {
    grid-template-columns: 1fr;
  }
}
</style>
