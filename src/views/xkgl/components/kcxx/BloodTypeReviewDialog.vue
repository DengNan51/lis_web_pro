<template>
  <el-dialog v-model="visible" class="blood-type-review-dialog" title="血型复检" width="96vw" style="height: calc(100vh - 12px); margin: 6px auto" append-to-body destroy-on-close :close-on-click-modal="false">
    <div class="review-dialog-content">
      <div class="review-toolbar">
        <el-select v-model="query.status" class="review-status" placeholder="请选择">
          <el-option v-for="item in reviewStatusOptions" :key="item" :label="item" :value="item" />
        </el-select>
        <el-input v-model="query.keyword" class="review-keyword" placeholder="请输入血液名称/入库单号/献血码/成分码" :suffix-icon="Search" />
        <el-button type="primary">查询</el-button>
        <el-button>重置</el-button>
      </div>

      <div class="review-main">
        <div class="review-table-panel">
          <ShowTable ref="reviewTableRef" class="review-table" :columns="reviewColumns" :data="filteredRows" :pagination-is-show="true" :index-type="false" :page-size="20" :highlight-current-row="true" @handleCurrentChange="handleRowChange">
            <template #bloodName="{ row }">
              <div class="blood-name-cell">
                <el-tag v-for="tag in row.tags" :key="tag.label" class="blood-tag" effect="dark" :style="{ backgroundColor: tag.color, borderColor: tag.color }">
                  {{ tag.label }}
                </el-tag>
                <span>{{ row.bloodName }}</span>
              </div>
            </template>
          </ShowTable>
        </div>

        <div class="review-form-panel">
          <div class="review-summary">
            <div class="summary-item">
              <span>血液名称：</span>
              <span class="summary-value">{{ selectedRow.bloodName }}</span>
            </div>
            <div class="summary-item">
              <span>献血码：</span>
              <span class="summary-value">{{ selectedRow.donationCode }}</span>
            </div>
            <div class="summary-item">
              <span>ABO血型：</span>
              <span class="summary-value">{{ selectedRow.abo }}</span>
            </div>
            <div class="summary-item">
              <span>成分码：</span>
              <span class="summary-value">{{ selectedRow.componentCode }}</span>
            </div>
            <div class="summary-item">
              <span>RhD血型：</span>
              <span class="summary-value">{{ selectedRow.rhd }}</span>
            </div>
            <div class="summary-item">
              <span>入库单号：</span>
              <span class="summary-value">{{ selectedRow.storageOrder }}</span>
            </div>
          </div>

          <div class="review-form-grid">
            <div class="review-form-item">
              <span class="review-form-label">ABO血型复检</span>
              <el-select v-model="reviewForm.aboReview" placeholder="请选择">
                <el-option v-for="item in aboReviewOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </div>
            <div class="review-form-item">
              <span class="review-form-label">RhD血型复检</span>
              <el-select v-model="reviewForm.rhdReview" placeholder="请选择">
                <el-option v-for="item in rhdReviewOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </div>
            <div class="review-form-item">
              <span class="review-form-label">抗红细胞抗体</span>
              <el-select v-model="reviewForm.antibody" placeholder="请选择">
                <el-option v-for="item in antibodyOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </div>
            <div class="review-form-item">
              <span class="review-form-label">Rh表型</span>
              <el-select v-model="reviewForm.rhPhenotype" clearable placeholder="请选择">
                <el-option v-for="item in rhPhenotypeOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </div>
            <div class="review-form-item">
              <span class="review-form-label">复检人</span>
              <el-input v-model="reviewForm.reviewPerson" disabled />
            </div>
            <div class="review-form-item">
              <span class="review-form-label">复检时间</span>
              <el-date-picker v-model="reviewForm.reviewAt" class="review-date-picker" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" placeholder="请选择" />
            </div>
          </div>

          <div class="review-notice">
            <div>1、已复检的可以修改复检结果，修改后血袋跟踪需要记录修改了什么</div>
            <div>2、已出库和已作废不能修改复检结果</div>
            <div>3、Rh表型不必填，其他都必填</div>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary">复检修改</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, ref } from "vue";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";

const props = defineProps({
  bloodData: {
    type: Array,
    default: () => []
  }
});

const visible = ref(false);
const reviewTableRef = ref();
const reviewRows = ref([]);
const selectedRow = ref({});
const reviewForm = ref({});
const query = ref({ status: "未复检", keyword: "" });

const reviewStatusOptions = ["未复检", "已复检"];
const aboReviewOptions = ["A", "B", "AB", "O"];
const rhdReviewOptions = ["阳性", "阴性"];
const antibodyOptions = ["阳性", "阴性"];
const rhPhenotypeOptions = ["CCDee", "CcDEe", "ccDEE", "ccDee"];

const reviewColumns = [
  { prop: "index", label: "序号", width: 64 },
  { prop: "bloodName", label: "血液名称", width: 280, showOverflowTooltip: false },
  { prop: "donationCode", label: "献血码", width: 150 },
  { prop: "componentCode", label: "产品码", width: 110 },
  { prop: "volume", label: "血量", width: 72 },
  { prop: "unit", label: "单位", width: 68 },
  { prop: "abo", label: "ABO", width: 80 },
  { prop: "rhd", label: "RhD", width: 80 },
  { prop: "aboReview", label: "ABO血型复检", width: 128 },
  { prop: "rhdReview", label: "RhD血型复检", width: 128 },
  { prop: "antibody", label: "抗红细胞抗体", width: 128 },
  { prop: "reviewPerson", label: "复检人", width: 100 },
  { prop: "reviewAt", label: "复检时间", width: 160 }
];

const createReviewForm = (row = {}) => ({
  aboReview: row.aboReview || getAboReview(row.abo),
  rhdReview: row.rhdReview || row.rhd,
  antibody: row.antibody,
  rhPhenotype: row.rhPhenotype,
  reviewPerson: row.reviewPerson || "张楼",
  reviewAt: row.reviewAt || "2026-12-12 12:12:00"
});

const getAboReview = (abo) => (abo ? abo.replace("型", "") : "");

// 弹窗只展示库存页传入的静态模拟数据，不在此处接入查询或保存业务。
const filteredRows = computed(() => reviewRows.value);

const selectRow = (row) => {
  if (!row) return;
  selectedRow.value = row;
  reviewForm.value = createReviewForm(row);
};

const selectFirstRow = () => {
  const row = filteredRows.value[0] || {};
  selectRow(row);
  nextTick(() => reviewTableRef.value?.elTableRef?.setCurrentRow(row));
};

const handleRowChange = (row) => selectRow(row);

const handleConfirm = () => {
  visible.value = false;
};

// 每次打开都从父组件数据创建副本，取消时不会污染库存列表。
const open = () => {
  reviewRows.value = props.bloodData.map((row) => ({ ...row, tags: row.tags ? [...row.tags] : [] }));
  query.value = { status: "未复检", keyword: "" };
  selectFirstRow();
  visible.value = true;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
:global(.blood-type-review-dialog) {
  height: calc(100vh - 12px);
  margin: 6px auto;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.blood-type-review-dialog :deep(.el-dialog),
:deep(.el-dialog.blood-type-review-dialog) {
  height: calc(100vh - 12px);
  margin: 6px auto;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.blood-type-review-dialog :deep(.el-dialog__header) {
  height: 52px;
  margin-right: 0;
  padding: 0 24px;
  border-bottom: 1px solid #e6e6e6;
  box-sizing: border-box;
  display: flex;
  align-items: center;
}

.blood-type-review-dialog :deep(.el-dialog__title) {
  color: #333;
  font-family: "PingFang SC", sans-serif;
  font-size: 18px;
  font-weight: 600;
  line-height: 26px;
}

.blood-type-review-dialog :deep(.el-dialog__headerbtn) {
  top: 18px;
  right: 24px;
  width: 16px;
  height: 16px;
}

.blood-type-review-dialog :deep(.el-dialog__body) {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 16px 24px 0;
  overflow: hidden;
  box-sizing: border-box;
}

:global(.blood-type-review-dialog .el-dialog__body) {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 16px 24px 0;
  overflow: hidden;
  box-sizing: border-box;
}

.blood-type-review-dialog :deep(.el-dialog__footer) {
  height: 56px;
  padding: 12px 24px 12px;
  box-sizing: border-box;
}

:global(.blood-type-review-dialog .el-dialog__footer) {
  flex: 0 0 56px;
  height: 56px;
  padding: 12px 24px 12px;
  box-sizing: border-box;
}

.blood-type-review-dialog :deep(.el-dialog__footer .el-button) {
  height: 32px;
  margin-left: 8px;
  padding: 5px 16px;
  border-radius: 4px;
  font-size: 14px;
  line-height: 22px;
}

.blood-type-review-dialog :deep(.el-dialog__footer .el-button--primary) {
  --el-button-bg-color: #3562ec;
  --el-button-border-color: #3562ec;
  --el-button-hover-bg-color: #3562ec;
  --el-button-hover-border-color: #3562ec;
  --el-button-active-bg-color: #3562ec;
  --el-button-active-border-color: #3562ec;
}

.review-dialog-content {
  flex: 1;
  height: auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  font-family: "PingFang SC", sans-serif;
}

.review-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 0 0 44px;
}

.review-status {
  width: 138px;
}

.review-keyword {
  width: 400px;
}

.review-toolbar :deep(.el-input__wrapper),
.review-toolbar :deep(.el-select__wrapper) {
  min-height: 32px;
  border-radius: 4px;
}

.review-toolbar :deep(.el-button) {
  height: 32px;
  margin: 0;
  padding: 5px 20px;
  border-radius: 4px;
}

.review-toolbar :deep(.el-button--primary) {
  --el-button-bg-color: #3562ec;
  --el-button-border-color: #3562ec;
  --el-button-hover-bg-color: #3562ec;
  --el-button-hover-border-color: #3562ec;
  --el-button-active-bg-color: #3562ec;
  --el-button-active-border-color: #3562ec;
}

.review-main {
  display: flex;
  flex: 1;
  min-height: 0;
  gap: 24px;
}

.review-table-panel {
  flex: 1 1 58%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.review-table {
  width: 100%;
  height: 100%;
  font-size: 14px;
}

.review-table :deep(.el-table__header-wrapper th.el-table__cell) {
  height: 40px;
  padding: 0 12px;
  color: rgba(0, 0, 0, 0.9);
  font-weight: 400;
  line-height: 22px;
  background: #f3f6fc;
}

.review-table :deep(.el-table__body-wrapper td.el-table__cell) {
  height: 40px;
  padding: 0 12px;
  color: rgba(0, 0, 0, 0.9);
  line-height: 22px;
}

.review-table :deep(.cell) {
  padding: 0;
  overflow: hidden;
  line-height: 22px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.blood-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
}

.blood-tag {
  flex: 0 0 auto;
  height: 22px;
  padding: 1px 6px;
  border-radius: 3px;
  color: #fff;
  font-size: 12px;
  line-height: 20px;
}

.review-form-panel {
  flex: 0 0 42%;
  min-width: 500px;
  min-height: 0;
  padding-top: 0;
  overflow: auto;
}

.review-summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px 28px;
  padding: 22px 28px;
  border-radius: 8px;
  background: #e8f0ff;
  color: rgba(0, 0, 0, 0.9);
  font-size: 16px;
  line-height: 24px;
}

.summary-item {
  display: flex;
  min-width: 0;
}

.summary-item > span:first-child {
  flex: 0 0 auto;
}

.summary-value {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.review-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px 20px;
  padding: 48px 0 0;
}

.review-form-item {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.review-form-label {
  flex: 0 0 116px;
  color: rgba(0, 0, 0, 0.9);
  font-size: 16px;
  line-height: 24px;
  text-align: right;
  white-space: nowrap;
}

.review-form-item :deep(.el-select),
.review-form-item :deep(.el-input),
.review-date-picker {
  flex: 1;
  min-width: 0;
  width: auto;
}

.review-form-item :deep(.el-input__wrapper),
.review-form-item :deep(.el-select__wrapper) {
  min-height: 32px;
  border-radius: 4px;
}

.review-notice {
  width: fit-content;
  max-width: 100%;
  margin: 164px 0 20px 44px;
  padding: 14px 16px;
  color: rgba(0, 0, 0, 0.9);
  background: #ffdc29;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.12);
  font-size: 15px;
  line-height: 26px;
}

@media (max-width: 1280px) {
  .review-main {
    gap: 16px;
  }

  .review-form-panel {
    min-width: 460px;
  }

  .review-form-label {
    flex-basis: 106px;
  }
}
</style>
