<template>
  <el-drawer
    v-model="drawerVisible"
    :title="title"
    :size="800"
    :destroy-on-close="true"
    @closed="handleClose"
  >
    <div class="drawer-container">
      <!-- 参保人信息 -->
      <section class="section-block">
        <h3 class="section-title">参保人信息</h3>
        <div class="info-grid">
          <div
            v-for="item in personInfoFields"
            :key="item.field"
            class="info-item"
          >
            <span class="label">{{ item.label }}：</span>
            <el-tooltip
              :content="detailData?.personInfo?.[item.field]"
              placement="top-start"
            >
              <span class="value text-ellipsis">
                {{ detailData?.personInfo?.[item.field] }}
              </span>
            </el-tooltip>
          </div>
        </div>
      </section>

      <!-- 违规信息 -->
      <section class="section-block">
        <h3 class="section-title">违规信息</h3>
        <div class="violation-info-table">
          <template v-for="(row, index) in violationInfoRows" :key="index">
            <div class="info-row">
              <template v-for="item in row" :key="item.field">
                <div class="info-cell label-cell">{{ item.label }}</div>
                <div class="info-cell value-cell">
                  <span class="value">
                    {{ detailData?.violationInfo?.[item.field] }}
                  </span>
                </div>
              </template>
            </div>
          </template>
        </div>
      </section>

      <!-- 违规明细 -->
      <section class="section-block flex-1">
        <h3 class="section-title">违规明细</h3>
        <el-table :data="detailData?.violationList" border class="w-full">
          <el-table-column
            v-for="col in violationColumns"
            :key="col.prop"
            v-bind="col"
          />
        </el-table>
      </section>
    </div>
  </el-drawer>
</template>

<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { useAsyncState } from "@vueuse/core";

// Props 定义
const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: "违规明细",
  },
  recordId: {
    type: [String, Number],
    required: true,
  },
});

const emit = defineEmits(["update:visible", "close"]);

// 计算属性
const drawerVisible = computed({
  get: () => props.visible,
  set: (val) => emit("update:visible", val),
});

// 字段配置
const personInfoFields = [
  { field: "insuredId", label: "参保人ID" },
  { field: "name", label: "姓名" },
  { field: "gender", label: "性别" },
  { field: "visitId", label: "就诊ID" },
];

const violationInfoRows = [
  [
    { field: "violationId", label: "违规标识" },
    { field: "ruleName", label: "规则名称" },
  ],
  [
    { field: "violationAmount", label: "违规金额" },
    { field: "violationStatus", label: "违规金额计算状态" },
  ],
  [
    { field: "severityLevel", label: "严重程度" },
    { field: "violationData", label: "违规依据" },
  ],
  [{ field: "violationType", label: "违规行为分类" }],
  [{ field: "taskId", label: "任务ID" }],
  [{ field: "violationContent", label: "违规内容" }],
];

const violationColumns = [
  {
    prop: "violationDetailId",
    label: "违规明细标识",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "insuredId",
    label: "参保人标识",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "visitId",
    label: "就诊标识",
    minWidth: 150,
    showOverflowTooltip: true,
  },
  {
    prop: "prescriptionId",
    label: "处方（医嘱）标识",
    minWidth: 150,
    showOverflowTooltip: true,
  },
  {
    prop: "violationType",
    label: "违规明细类型",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "violationAmount",
    label: "违规金额",
    minWidth: 120,
    showOverflowTooltip: true,
  },
];

// 获取数据
const { state: detailData, execute: fetchDetail } = useAsyncState(
  async () => {
    if (!props.recordId) return null;

    // 模拟接口请求
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return {
      personInfo: {
        insuredId: "8765429849",
        name: "张三",
        gender: "男",
        visitId: "23423423",
      },
      violationInfo: {
        violationId: "234232342323423",
        ruleName: "配伍禁忌配伍禁忌配伍禁忌",
        violationAmount: "234232342323423",
        violationStatus: "234232342323423",
        severityLevel: "重度",
        violationData: "234232342323423",
        taskId: "234232342323423",
        violationType: "用药",
        violationContent:
          "配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌，配伍禁忌",
      },
      violationList: Array.from({ length: 10 }, (_, index) => ({
        violationDetailId: `V${index + 1}`,
        insuredId: "8765429849",
        visitId: "23423423",
        prescriptionId: `P${index + 1}`,
        violationType: "配伍禁忌",
        violationClass: "用药",
        violationDate: "2024-01-01",
        violationAmount: "1000.00",
      })),
    };
  },
  null,
  { immediate: false }
);

// 处理关闭
const handleClose = () => {
  emit("close");
};

// 监听visible和recordId变化
watch(
  [() => props.visible, () => props.recordId],
  ([newVisible, newRecordId]) => {
    if (newVisible && newRecordId) {
      fetchDetail();
    }
  },
  { immediate: true }
);
</script>

<style lang="scss" scoped>
.drawer-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;

  .section-block {
    .section-title {
      // margin-bottom: 16px;
      // font-size: 16px;
      // font-weight: 500;
      // color: #303133;
      display: flex;
      width: 159px;
      height: 28px;
      margin-top: 12px;
      margin-bottom: 16px;
      padding: 3px 8px;
      align-items: center;
      gap: 8px;
      color: #333;

      font-size: 14px;
      font-weight: 500;
      background: linear-gradient(
        270deg,
        rgba(228, 235, 255, 0) 0%,
        #e4ebff 100%
      );
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;

      .info-item {
        display: flex;
        align-items: center;

        .label {
          color: #606266;
          white-space: nowrap;
        }

        .value {
          margin-left: 8px;
          color: #303133;
        }
      }
    }

    .violation-info-table {
      border: 1px solid #ebeef5;
      border-radius: 4px;

      .info-row {
        display: grid;
        grid-template-columns: 150px 1fr 150px 1fr;
        border-bottom: 1px solid #ebeef5;

        &:last-child {
          border-bottom: none;

          // 最后一行占满整行
          grid-column: 1 / -1;
          grid-template-columns: 150px 1fr;
        }

        .info-cell {
          padding: 12px 16px;
          line-height: 20px;
          min-height: 44px;
          display: flex;
          align-items: center;

          &.label-cell {
            background-color: #f5f7fa;
            font-weight: 500;
            color: #606266;
            border-right: 1px solid #ebeef5;
            text-wrap: nowrap;
          }

          &.value-cell {
            color: #303133;
          }
        }
      }
    }
  }
}

.text-ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
  max-width: 300px;
}

.flex-1 {
  flex: 1;
}

.w-full {
  width: 100%;
}
</style>
