<template>
  <el-dialog v-model="visible" class="" title="血型复检" width="80vw" append-to-body destroy-on-close>
    <div class="review-dialog-content">
      <div class="review-toolbar flex gap-2">
        <el-select v-model="query.recheckStatus" class="review-status" placeholder="请选择" @change="handleSearch">
          <el-option v-for="item in reviewStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-select v-model="query.bagStatus" class="review-bag-status" placeholder="请选择" @change="handleSearch">
          <el-option v-for="item in bagStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-input
          v-model="query.keyword"
          class="review-keyword"
          placeholder="请输入血液名称/入库单号/献血码/成分码"
          :suffix-icon="Search"
          @keyup.enter="handleSearch"
        />
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>

      <div class="review-main">
        <div class="review-table-panel">
          <ShowTable
            ref="reviewTableRef"
            class="review-table !h-[600px]"
            :columns="reviewColumns"
            :get-list-api="getListApi"
            :pagination-is-show="true"
            :index-type="true"
            :page-size="20"
            :highlight-current-row="true"
            @handleCurrentChange="handleRowChange"
          >
            <template #bloodName="{ row }">
              <div class="blood-name-cell">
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
              <span class="summary-value">{{ selectedRow.bagCode }}</span>
            </div>
            <div class="summary-item">
              <span>ABO血型：</span>
              <span class="summary-value">{{ selectedRow.aboBloodTypeName }}</span>
            </div>
            <div class="summary-item">
              <span>成分码：</span>
              <span class="summary-value">{{ selectedRow.componentCode }}</span>
            </div>
            <div class="summary-item">
              <span>RhD血型：</span>
              <span class="summary-value">{{ selectedRow.rhdBloodTypeName }}</span>
            </div>
            <div class="summary-item">
              <span>入库单号：</span>
              <span class="summary-value">{{ selectedRow.inboundNo }}</span>
            </div>
          </div>

          <CustomForm
            ref="reviewFormRef"
            class="mt-[48px]"
            :form-config="reviewFormConfig"
            :form-data="reviewForm"
            :form-rules="reviewFormRules"
            label-width="116px"
            :gutter="20"
          />
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-actions flex justify-end gap-2">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" :disabled="!selectedRow.id || isInventoryLocked || isFirstReview || editing" @click="handleEdit">复检修改</el-button>
        <el-button type="primary" :disabled="!selectedRow.id || isInventoryLocked || (!isFirstReview && !editing)" @click="handleConfirm">确定</el-button>
      </div>
    </template>
  </el-dialog>

  <el-dialog v-model="reviewConfirmVisible" class="review-confirm-dialog" title="提示" width="720px" :close-on-click-modal="false" destroy-on-close>
    <div class="review-confirm-content">
      <el-icon class="review-confirm-icon"><WarningFilled /></el-icon>
      <span>{{ reviewConfirmMessage }}</span>
    </div>
    <template #footer>
      <div class="review-confirm-actions">
        <el-button @click="reviewConfirmVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmReview">确认复检</el-button>
        <el-button type="primary" @click="handleConfirmReviewAndProcess">确认复检并立即处理</el-button>
      </div>
    </template>
  </el-dialog>

  <el-dialog v-model="contentConfirmVisible" class="review-confirm-dialog" title="提示" width="720px" :close-on-click-modal="false" destroy-on-close>
    <div class="review-confirm-content">
      <el-icon class="review-confirm-icon"><WarningFilled /></el-icon>
      <span class="review-confirm-message">{{ contentConfirmMessage }}</span>
    </div>
    <template #footer>
      <div class="review-confirm-actions">
        <el-button @click="contentConfirmVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmContent">确认阳性</el-button>
        <el-button type="primary" @click="handleConfirmContentAndProcess">确认阳性并立即处理</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, ref } from "vue";
import dayjs from "dayjs";
import { Search, WarningFilled } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { getBloodRecheckPage, saveBloodRecheck } from "@/api/server/xkgl/bloodRecheck";
import { ybsj_getServerTime } from "@/api/server/ybsj/ybsj.js";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
import CustomForm from "@/components/CustomForm/index.vue";
import ShowTable from "@/components/showTable/index.vue";

const emit = defineEmits(["saved", "go-return"]);
const visible = ref(false);
const reviewConfirmVisible = ref(false);
const contentConfirmVisible = ref(false);
const reviewTableRef = ref();
const reviewFormRef = ref();
const selectedRow = ref({});
const reviewForm = ref({});
const pendingReviewData = ref({});
const reviewConfirmMessage = ref("复检结果与血袋信息不一致,请检查是否复检?");
const contentConfirmMessage = ref("请确认抗红细胞抗体是否为阳性?");
const editing = ref(false);
const query = ref({ bagStatus: 0, recheckStatus: 0, keyword: "" });
const currentUser = ref({ name: "" });
const serverTime = ref("");
// 根据当前复检状态判断是否为首次复检录入。
const isFirstReview = computed(() => query.value.recheckStatus == 0);
// 库存锁定的血袋禁止新增或修改复检结果。
const isInventoryLocked = computed(() => selectedRow.value.bagStatus == 7);
const { dicts } = useDicts(["blood_anti_rbc_antibody_result", "blood_rh_phenotype"]);
const { fixedDicts } = useFixedDicts(["BloodRecheckAboTypeDictEnum", "BloodRecheckRhdTypeDictEnum"]);

const bagStatusOptions = [
  { value: 0, label: "库存" },
  { value: 1, label: "已出库" },
  { value: 2, label: "已发血" },
  { value: 3, label: "已回收" },
  { value: 4, label: "已消耗" },
  { value: 5, label: "已退回" },
  { value: 6, label: "已删除" }
];

const reviewStatusOptions = [
  { value: 0, label: "未复检" },
  { value: 1, label: "已复检" },
  { value: 2, label: "复检不一致" }
];

// 将字典转换为 CustomForm 下拉选项。
const getDictOptions = (dict) => dict.map((item) => ({ label: item.name, value: item.value }));

// 血型复检下拉选项使用复检专用枚举。
const aboReviewOptions = computed(() => getDictOptions(fixedDicts.value.BloodRecheckAboTypeDictEnum));
const rhdReviewOptions = computed(() => getDictOptions(fixedDicts.value.BloodRecheckRhdTypeDictEnum));
const antibodyOptions = computed(() => getDictOptions(dicts.value.blood_anti_rbc_antibody_result));
const rhPhenotypeOptions = computed(() => getDictOptions(dicts.value.blood_rh_phenotype));

// 读取当前登录用户，作为复检人默认值。
const getCurrentUser = () => JSON.parse(localStorage.getItem("user-info")).data;

// 获取抗红细胞抗体“阴性”对应的字典值。
const getNegativeAntibodyValue = () => antibodyOptions.value.find((item) => item.label == "阴性").value;

// 根据字典值获取复检结果名称，确认弹窗使用名称展示待提交内容。
const getOptionLabel = (options, value) => options.find((item) => item.value == value)?.label || value;

const reviewColumns = [
  // 血液名称直接使用复检接口返回的 bloodName，与库存列表保持一致。
  { prop: "bloodName", label: "血液名称", minWidth: 280, showOverflowTooltip: false },
  { prop: "bagCode", label: "献血码", minWidth: 150 },
  { prop: "componentCode", label: "产品码", minWidth: 110 },
  { prop: "bloodVolume", label: "血量", minWidth: 72 },
  { prop: "bloodUnitName", label: "单位", minWidth: 68 },
  { prop: "aboBloodTypeName", label: "ABO", minWidth: 80 },
  { prop: "rhdBloodTypeName", label: "RhD", minWidth: 80 },
  // 制备时间仅展示到分，保留接口原值。
  { prop: "preparationTime", label: "制备时间", minWidth: 150, format: (row) => row.preparationTime && dayjs(row.preparationTime).format("YYYY-MM-DD HH:mm") },
  // 失效时间仅展示到分，保留接口原值。
  { prop: "expiryTime", label: "失效时间", minWidth: 154, format: (row) => row.expiryTime && dayjs(row.expiryTime).format("YYYY-MM-DD HH:mm") },
  { prop: "inboundOperatorName", label: "入库人", minWidth: 100 },
  { prop: "inboundTime", label: "入库时间", minWidth: 160 },
  { prop: "inboundNo", label: "入库单号", minWidth: 108 },
  { prop: "bloodSourceName", label: "血液来源", minWidth: 132 },
  {
    prop: "bagTemperature",
    label: "血袋温度",
    minWidth: 143,
    format: (row) => (row.bagTemperature || row.bagTemperature == 0 ? `${row.bagTemperature}°C` : "")
  }
];

// CustomForm 下拉选项需要使用 label/value 对象，字段配置保持与复检表单数据一致。
const reviewFormConfig = computed(() => [
  {
    type: "select",
    label: "ABO血型复检",
    prop: "aboRecheck",
    span: 12,
    labelPosition: "left",
    labelWidth: "116px",
    options: aboReviewOptions.value,
    attrs: { placeholder: "请选择", disabled: !isFirstReview.value && !editing.value, valueKey: "value", labelKey: "label" }
  },
  {
    type: "select",
    label: "RhD血型复检",
    prop: "rhdRecheck",
    span: 12,
    labelPosition: "left",
    labelWidth: "116px",
    options: rhdReviewOptions.value,
    attrs: { placeholder: "请选择", disabled: !isFirstReview.value && !editing.value, valueKey: "value", labelKey: "label" }
  },
  {
    type: "select",
    label: "抗红细胞抗体",
    prop: "antiRbcAntibody",
    span: 12,
    labelPosition: "left",
    labelWidth: "116px",
    options: antibodyOptions.value,
    attrs: { placeholder: "请选择", disabled: !isFirstReview.value && !editing.value, valueKey: "value", labelKey: "label" }
  },
  {
    type: "select",
    label: "Rh表型",
    prop: "rhPhenotype",
    span: 12,
    labelPosition: "left",
    labelWidth: "116px",
    options: rhPhenotypeOptions.value,
    attrs: { placeholder: "请选择", clearable: true, disabled: !isFirstReview.value && !editing.value, valueKey: "value", labelKey: "label" }
  },
  { type: "input", label: "复检人", prop: "recheckOperatorName", span: 12, labelPosition: "left", labelWidth: "116px", attrs: { disabled: true } },
  {
    type: "date",
    label: "复检时间",
    prop: "recheckTime",
    span: 12,
    labelPosition: "left",
    labelWidth: "116px",
    attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择", disabled: !isFirstReview.value && !editing.value }
  }
]);

const reviewFormRules = {
  aboRecheck: [{ required: true, message: "请选择ABO血型复检结果", trigger: "blur" }],
  rhdRecheck: [{ required: true, message: "请选择RhD血型复检结果", trigger: "blur" }],
  antiRbcAntibody: [{ required: true, message: "请选择抗红细胞抗体结果", trigger: "blur" }],
  recheckTime: [{ required: true, message: "请选择复检时间", trigger: "blur" }]
};

// 根据接口返回的复检记录生成表单数据。
const createReviewForm = (row = {}) => ({
  aboRecheck: row.aboRecheck || row.aboBloodType,
  rhdRecheck: row.rhdRecheck || row.rhdBloodType,
  antiRbcAntibody: row.antiRbcAntibody || getNegativeAntibodyValue(),
  rhPhenotype: row.rhPhenotype,
  recheckOperatorName: row.recheckOperatorName || currentUser.value.name,
  recheckTime: row.recheckTime || serverTime.value
});

const selectRow = (row) => {
  if (!row) return;
  selectedRow.value = row;
  reviewForm.value = createReviewForm(row);
  editing.value = false;
};

// 选中接口返回的第一页第一条记录。
const selectFirstRow = () => {
  const rows = reviewTableRef.value?.tableData || [];
  const row = rows[0];
  if (!row) {
    selectedRow.value = {};
    reviewForm.value = createReviewForm();
    return;
  }
  selectRow(row);
  nextTick(() => reviewTableRef.value?.elTableRef?.setCurrentRow(row));
};

const handleRowChange = (row) => selectRow(row);

// 按当前库存状态和复检状态筛选条件请求数据。
const getListApi = (params = {}) => {
  return getBloodRecheckPage({
    pageNum: params.pageNum || 1,
    pageSize: params.pageSize || 20,
    bagStatus: query.value.bagStatus,
    recheckStatus: query.value.recheckStatus,
    keyword: query.value.keyword
  });
};

// 查询复检列表。
const handleSearch = () => {
  reviewTableRef.value?.getList?.({}, true).then(selectFirstRow);
};

// 重置复检筛选条件。
const handleReset = () => {
  query.value = { bagStatus: 0, recheckStatus: 0, keyword: "" };
  handleSearch();
};

// 开启当前复检记录编辑状态。
const handleEdit = () => {
  if (!selectedRow.value.id) return ElMessage.warning("请选择要复检的血袋");
  if (isInventoryLocked.value) return ElMessage.warning("库存已锁定，无法进行复检");
  editing.value = true;
};

// 生成当前表单要提交的复检数据。
const createReviewData = () => {
  const data = {
    inventoryId: selectedRow.value.id,
    aboRecheck: reviewForm.value.aboRecheck,
    rhdRecheck: reviewForm.value.rhdRecheck,
    antiRbcAntibody: reviewForm.value.antiRbcAntibody,
    rhPhenotype: reviewForm.value.rhPhenotype,
    recheckTime: reviewForm.value.recheckTime
  };
  if (selectedRow.value.recheckId) data.id = selectedRow.value.recheckId;
  return data;
};

// 获取与血袋 ABO、RhD 信息不一致的复检结果。
const getMismatchItems = () => {
  const items = [];
  if (reviewForm.value.aboRecheck != selectedRow.value.aboBloodType) {
    items.push({ label: "ABO血型", value: getOptionLabel(aboReviewOptions.value, reviewForm.value.aboRecheck) });
  }
  if (reviewForm.value.rhdRecheck != selectedRow.value.rhdBloodType) {
    items.push({ label: "RhD血型", value: getOptionLabel(rhdReviewOptions.value, reviewForm.value.rhdRecheck) });
  }
  return items;
};

// 判断 抗红细胞抗体 是否为阳性。
const needPositiveConfirm = () => getOptionLabel(antibodyOptions.value, reviewForm.value.antiRbcAntibody) == "阳性";

// 保存复检结果后刷新待复检列表，立即处理时通知上层切换到血液退回页面。
const saveReview = async (immediate = false) => {
  await saveBloodRecheck(pendingReviewData.value);
  reviewConfirmVisible.value = false;
  contentConfirmVisible.value = false;
  editing.value = false;
  await reviewTableRef.value?.getList?.({}, true);
  selectFirstRow();
  ElMessage.success("血型复检保存成功");
  emit("saved");
  if (immediate) {
    visible.value = false;
    emit("go-return");
  }
};

// 校验复检表单并根据复检结果决定是否需要二次确认。
const handleConfirm = async () => {
  if (!selectedRow.value.id) return ElMessage.warning("请选择要复检的血袋");
  if (isInventoryLocked.value) return ElMessage.warning("库存已锁定，无法进行复检");
  try {
    await reviewFormRef.value?.validate?.();
  } catch (error) {
    return;
  }
  pendingReviewData.value = createReviewData();
  const mismatchItems = getMismatchItems();
  if (!mismatchItems.length && !needPositiveConfirm()) return saveReview();
  if (!mismatchItems.length) {
    contentConfirmVisible.value = true;
    return;
  }
  reviewConfirmVisible.value = true;
};

// 确认复检后，仅在两个结果同时为阳性时进入第二次确认弹窗。
const handleConfirmReview = async () => {
  reviewConfirmVisible.value = false;
  if (!needPositiveConfirm()) return saveReview();
  await nextTick();
  contentConfirmVisible.value = true;
};

// 确认复检并立即处理，阳性时先进入第二次确认弹窗。
const handleConfirmReviewAndProcess = async () => {
  reviewConfirmVisible.value = false;
  if (!needPositiveConfirm()) return saveReview(true);
  await nextTick();
  contentConfirmVisible.value = true;
};

// 确认第二次弹窗内容并保存复检结果。
const handleConfirmContent = () => saveReview();

// 确认第二次弹窗内容并立即进入血液退回页面。
const handleConfirmContentAndProcess = () => saveReview(true);

// 打开弹窗并查询复检记录。
const open = async () => {
  currentUser.value = getCurrentUser();
  const response = await ybsj_getServerTime();
  serverTime.value = response.data;
  query.value = { bagStatus: 0, recheckStatus: 0, keyword: "" };
  visible.value = true;
  await nextTick();
  await reviewTableRef.value?.getList?.({}, true);
  selectFirstRow();
};

defineExpose({ open });
</script>

<style scoped lang="scss">
:global(.blood-type-review-dialog) {
  height: calc(100vh - 300px);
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
  flex: 0 0 44px;
}

.review-bag-status,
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

.review-toolbar :deep(.el-button),
.dialog-actions :deep(.el-button) {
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

.review-confirm-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.review-confirm-dialog :deep(.el-dialog),
:deep(.el-dialog.review-confirm-dialog) {
  top: 50%;
  margin: 0 auto;
  transform: translateY(-50%);
}

.review-confirm-icon {
  flex: 0 0 auto;
  color: var(--el-color-warning);
}

.review-confirm-message {
  white-space: pre-line;
}

.review-confirm-actions {
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 1280px) {
  .review-main {
    gap: 16px;
  }

  .review-form-panel {
    min-width: 460px;
  }
}
</style>
