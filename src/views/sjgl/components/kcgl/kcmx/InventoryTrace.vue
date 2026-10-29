<script setup>
import { ref } from "vue";

const visible = ref(false);
// 追溯弹窗使用原型中的固定批次信息和流转流水。
const events = [
  {
    title: "入库验收（验收入库）",
    date: "2026-03-18 10:30",
    color: "#67c23a",
    details: ["入库数量: + 20 盒", "关联单号: RK20260318001", "操作人: 张库管", "供应商: 罗氏诊断"]
  },
  {
    title: "批号性能验证（比对实验）",
    date: "2026-03-20 14:00",
    color: "#409eff",
    details: ["验证结果: 通过", "关联单号: XXXXXXXXXX", "操作人: 李技师", "仪器: cobas e801"]
  },
  {
    title: "领用出库",
    date: "2026-03-21 08:45",
    color: "#e6a23c",
    details: ["出库数量: - 8 盒", "关联单号: CK20260321003", "领用科室: 免疫组", "接收人: 王技师"]
  }
];

// 打开批次全生命周期追溯示例。
const open = () => {
  visible.value = true;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="试剂全生命周期追溯" width="880px" append-to-body destroy-on-close>
    <div class="trace-product">
      雌二醇测定试剂盒 (SJ-IMM-0001)
      <span>| 批号: 240315</span>
    </div>
    <h4 class="trace-heading">当前批次信息</h4>
    <div class="batch-info">
      <span>当前库位: XXX</span>
      <span>
        当前结存:
        <strong>12 盒</strong>
      </span>
      <span>单价: ￥1,850.00</span>
      <span>总价值: ￥22,200.00</span>
      <span>
        性能验证:
        <strong class="passed">已通过</strong>
      </span>
    </div>
    <h4 class="trace-heading">出入库及流转流水</h4>
    <div class="trace-timeline">
      <article v-for="event in events" :key="event.title" class="trace-event" :style="{ '--event-color': event.color }">
        <div class="event-header">
          <strong>{{ event.title }}</strong>
          <span>{{ event.date }}</span>
        </div>
        <div class="event-details">
          <span v-for="detail in event.details" :key="detail">{{ detail }}</span>
        </div>
      </article>
    </div>
    <template #footer><el-button @click="visible = false">关闭</el-button></template>
  </el-dialog>
</template>

<style scoped>
.trace-product {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}
.trace-product > span {
  font-size: 13px;
  color: #909399;
  font-weight: 400;
  margin-left: 12px;
}
.trace-heading {
  font-size: 14px;
  color: #303133;
  margin: 24px 0 16px;
}
.batch-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18px;
  padding: 18px;
  background: #f5f7fa;
  font-size: 13px;
}
.passed {
  color: #67c23a;
}
.trace-timeline {
  padding-left: 12px;
}
.trace-event {
  position: relative;
  padding: 0 0 24px 24px;
  border-left: 2px solid #e5e6eb;
}
.trace-event:last-child {
  border-color: transparent;
  padding-bottom: 0;
}
.trace-event::before {
  content: "";
  position: absolute;
  top: 3px;
  left: -6px;
  width: 10px;
  height: 10px;
  background: var(--event-color);
  border-radius: 50%;
}
.event-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  font-size: 14px;
}
.event-header > span {
  font-size: 12px;
  color: #909399;
}
.event-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 14px;
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 5px;
  font-size: 13px;
}
</style>
