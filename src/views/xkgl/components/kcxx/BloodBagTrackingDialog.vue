<template>
  <el-dialog v-model="visible" class="blood-tracking-dialog" title="血袋跟踪" width="80vw" append-to-body destroy-on-close>
    <div class="tracking-dialog-content">
      <div class="tracking-summary">
        <div v-for="item in summaryItems" :key="item.label" class="summary-item">
          <span class="summary-label">{{ item.label }}</span>
          <span class="summary-value">{{ item.value }}</span>
        </div>
      </div>

      <div class="tracking-scroll">
        <div class="tracking-list">
          <div v-for="(event, index) in trackingEvents" :key="`${event.title}-${index}`" class="tracking-event" :class="{ 'is-last': index == trackingEvents.length - 1 }">
            <div class="event-marker">
              <span class="event-dot" :class="{ 'is-warning': event.tone == 'warning' }" />
              <span v-if="index != trackingEvents.length - 1" class="event-line" :class="{ 'is-warning': event.tone == 'warning' }" />
            </div>

            <div class="event-content">
              <div class="event-title" :class="{ 'is-warning': event.tone == 'warning' }">{{ event.title }}</div>
              <div class="event-detail">
                <div v-for="item in event.changeItems" :key="item.label" class="change-item">
                  <span>{{ item.label }}:{{ item.from }}</span>
                  <span class="change-arrow">→</span>
                  <span>{{ item.to }};</span>
                </div>
                <div class="event-meta">
                  <span>操作人:{{ event.operator }}</span>
                  <span>操作时间:{{ event.operatedAt }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-actions flex justify-end gap-2">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="visible = false">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";

const visible = ref(false);

const summaryItems = [
  { label: "影像号：", value: "去白细胞悬浮红细胞 100ml" },
  { label: "献血码：", value: "0291126012606" },
  { label: "产品码：", value: "P0065V00" },
  { label: "ABO血型：", value: "A型" },
  { label: "RhD血型：", value: "阴性" },
  { label: "入库单号：", value: "1111111111" }
];

const trackingEvents = [
  { title: "血袋入库/调拨入库", operator: "张小二", operatedAt: "2025-09-09 12:00:00", changeItems: [] },
  { title: "血袋复检", operator: "张小二", operatedAt: "2025-09-09 12:00:00", changeItems: [] },
  {
    title: "复检修改",
    operator: "张小二",
    operatedAt: "2025-09-09 12:00:00",
    changeItems: [{ label: "抗红细胞抗体", from: "阴性", to: "阳性" }]
  },
  {
    title: "血袋信息修改",
    operator: "张小二",
    operatedAt: "2025-09-09 12:00:00",
    changeItems: [
      { label: "血袋号", from: "1233333", to: "1233333" },
      { label: "备注", from: "xxxxxx", to: "1233333" }
    ]
  },
  { title: "配血审核", operator: "张小二", operatedAt: "2025-09-09 12:00:00", changeItems: [] },
  { title: "血袋入库/调拨入库", operator: "张小二", operatedAt: "2025-09-09 12:00:00", changeItems: [] },
  { title: "血袋发血", operator: "张小二", operatedAt: "2025-09-09 12:00:00", changeItems: [] },
  { title: "撤销发血", tone: "warning", operator: "张小二", operatedAt: "2025-09-09 12:00:00", changeItems: [] },
  { title: "撤销出库", tone: "warning", operator: "张小二", operatedAt: "2025-09-09 12:00:00", changeItems: [] },
  { title: "取消审核", tone: "warning", operator: "张小二", operatedAt: "2025-09-09 12:00:00", changeItems: [] },
  { title: "退回", operator: "张小二", operatedAt: "2025-09-09 12:00:00", changeItems: [] },
  { title: "回收", operator: "张小二", operatedAt: "2025-09-09 12:00:00", changeItems: [] },
  { title: "销毁", operator: "张小二", operatedAt: "2025-09-09 12:00:00", changeItems: [] }
];

// 打开弹窗并保留时间线状态，后续接入接口时只需替换 trackingEvents 数据。
const open = () => {
  visible.value = true;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.blood-tracking-dialog {
  height: calc(100vh - 12px);
  margin: 6px auto;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.blood-tracking-dialog :deep(.el-dialog__header) {
  height: 44px;
  margin-right: 0;
  padding: 0 26px;
  border-bottom: 1px solid #e6e6e6;
  box-sizing: border-box;
  display: flex;
  align-items: center;
}

.blood-tracking-dialog :deep(.el-dialog__title) {
  color: #333;
  font-family: "PingFang SC", sans-serif;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.blood-tracking-dialog :deep(.el-dialog__headerbtn) {
  top: 14px;
  right: 22px;
  width: 16px;
  height: 16px;
}

.blood-tracking-dialog :deep(.el-dialog__headerbtn .el-dialog__close) {
  font-size: 16px;
  color: #999;
}

.blood-tracking-dialog :deep(.el-dialog__body) {
  flex: 1;
  min-height: 0;
  padding: 20px 26px 0;
  box-sizing: border-box;
  overflow: hidden;
}

.blood-tracking-dialog :deep(.el-dialog__footer) {
  height: 54px;
  padding: 12px 26px 10px;
  box-sizing: border-box;
}

.blood-tracking-dialog :deep(.el-dialog__footer .el-button) {
  height: 32px;
  margin-left: 0;
  padding: 5px 16px;
  border-radius: 4px;
  font-size: 14px;
  line-height: 22px;
}

.blood-tracking-dialog :deep(.el-dialog__footer .el-button--primary) {
  --el-button-bg-color: #3562ec;
  --el-button-border-color: #3562ec;
  --el-button-hover-bg-color: #3562ec;
  --el-button-hover-border-color: #3562ec;
  --el-button-active-bg-color: #3562ec;
  --el-button-active-border-color: #3562ec;
}

.tracking-dialog-content {
  height: calc(100vh - 400px);
  display: flex;
  flex-direction: column;
  min-height: 0;
  font-family: "PingFang SC", sans-serif;
}

.tracking-summary {
  flex: 0 0 44px;
  display: flex;
  align-items: center;
  gap: 32px;
  padding: 0 12px;
  border-radius: 8px;
  background: #f2f3ff;
  box-sizing: border-box;
  color: #333;
  font-size: 14px;
  line-height: 22px;
  white-space: nowrap;
}

.summary-item {
  display: flex;
  align-items: center;
  min-width: 0;
}

.summary-label {
  color: rgba(0, 0, 0, 0.9);
}

.summary-value {
  overflow: hidden;
  text-overflow: ellipsis;
}

.tracking-scroll {
  flex: 1;
  min-height: 0;
  margin-top: 20px;
  padding: 0 12px 0;
  overflow-y: auto;
}

.tracking-scroll::-webkit-scrollbar {
  width: 6px;
}

.tracking-scroll::-webkit-scrollbar-thumb {
  border-radius: 21px;
  background: rgba(0, 0, 0, 0.3);
}

.tracking-list {
  display: flex;
  flex-direction: column;
}

.tracking-event {
  display: flex;
  align-items: stretch;
  gap: 16px;
}

.event-marker {
  flex: 0 0 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding-top: 8px;
}

.event-dot {
  flex: 0 0 8px;
  width: 8px;
  height: 8px;
  border: 2px solid #0052d9;
  border-radius: 50%;
  box-sizing: border-box;
}

.event-line {
  flex: 1;
  width: 2px;
  min-height: 8px;
  background: #0052d9;
}

.event-content {
  flex: 1;
  min-width: 0;
  padding-bottom: 30px;
}

.event-title {
  min-height: 24px;
  color: #0052d9;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.event-title.is-warning {
  color: #e37318;
}

.event-dot.is-warning,
.event-line.is-warning {
  border-color: #e37318;
  background: #e37318;
}

.event-detail {
  margin-top: 12px;
  padding: 4px 8px;
  border-radius: 4px;
  background: #f3f3f3;
  color: rgba(0, 0, 0, 0.6);
  font-size: 14px;
  line-height: 22px;
}

.change-item {
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 22px;
  white-space: nowrap;
}

.change-arrow {
  color: rgba(0, 0, 0, 0.6);
  font-size: 16px;
  line-height: 22px;
}

.event-meta {
  display: grid;
  grid-template-columns: 186px minmax(0, 1fr);
  gap: 32px;
  align-items: center;
  min-height: 22px;
}

.event-meta span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tracking-event.is-last .event-content {
  padding-bottom: 0;
}

@media (max-width: 1100px) {
  .tracking-summary {
    gap: 16px;
  }

  .event-meta {
    grid-template-columns: 150px minmax(0, 1fr);
    gap: 16px;
  }
}
</style>
