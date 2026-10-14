<template>
  <el-dialog
    v-model="visible"
    class="xyth-detail-dialog"
    title="查看详情"
    width="60%"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="form-section">
      <div class="section-title">血袋信息</div>
      <CustomForm
        class="detail-form"
        :form-data="form"
        :form-config="bloodFormConfig"
        label-width="100px"
        :gutter="20"
      >
        <template #bloodVolume>
          <div class="volume-control">
            <el-input v-model="form.bloodVolume" disabled />
            <el-select v-model="form.bloodUnit" class="volume-unit" disabled>
              <el-option v-for="item in unitOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </div>
        </template>
      </CustomForm>
    </div>

    <div class="form-section return-section">
      <div class="section-title">退回信息</div>
      <CustomForm
        class="detail-form"
        :form-data="form"
        :form-config="returnFormConfig"
        label-width="100px"
        :gutter="20"
      />
    </div>

    <div class="form-section opinion-section">
      <div class="section-title">审批意见</div>
      <div class="opinion-control">
        <span class="opinion-label">审核意见</span>
        <el-input v-model="form.auditOpinion" type="textarea" :rows="4" disabled />
      </div>
    </div>

    <div class="detail-status">
      <span>当前状态：</span>
      <el-tag :type="getStatusTagType(form.returnStatus)" effect="light" size="small">{{ getStatusName(form) }}</el-tag>
    </div>
  </el-dialog>
</template>

<script setup>
import { computed, ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { useDicts } from "@/hooks/useDicts";

const visible = ref(false);
const { dicts } = useDicts(["blood_rhd_type", "blood_product_unit", "blood_abo_type", "blood_scrap_type", "blood_source"]);
const disabledAttrs = { disabled: true, clearable: false };

// 将接口字典转换为下拉选项，详情页仅用于只读显示。
const getDictOptions = (dict) => dict.map((item) => ({ label: item.name, value: item.value }));
const unitOptions = computed(() => getDictOptions(dicts.value.blood_product_unit));
const aboOptions = computed(() => getDictOptions(dicts.value.blood_abo_type));
const rhOptions = computed(() => getDictOptions(dicts.value.blood_rhd_type));
const bloodSourceOptions = computed(() => getDictOptions(dicts.value.blood_source));
const returnReasonOptions = computed(() => getDictOptions(dicts.value.blood_scrap_type));

// 生成详情表单，统一使用真实详情接口字段。
const createForm = (row = {}) => ({
  bagCode: row.bagCode || "",
  componentCode: row.componentCode || "",
  bloodName: row.bloodName || "",
  bloodVolume: row.bloodVolume || "",
  bloodUnit: row.bloodUnit || "",
  aboBloodType: row.aboBloodType || "",
  rhdBloodType: row.rhdBloodType || "",
  expiryTime: row.expiryTime || "",
  inboundTime: row.inboundTime || "",
  bloodSource: row.bloodSource || "",
  // 退回原因在表单中使用字符串匹配字典选项。
  returnReason: row.returnReason || row.returnReason == 0 ? String(row.returnReason) : "",
  returnRemark: row.returnRemark || "",
  reportOperatorName: row.reportOperatorName || "",
  reportTime: row.reportTime || "",
  auditOpinion: row.auditOpinion || "",
  returnStatus: row.returnStatus,
  returnStatusName: row.returnStatusName || ""
});

const form = ref(createForm());

// 根据详情状态展示对应标签颜色。
const getStatusTagType = (status) => {
  if (status == 1 || status == "已审批" || status == "已审核") return "success";
  if (status == 2 || status == "已驳回") return "danger";
  return "warning";
};

// 根据详情状态展示状态名称。
const getStatusName = (row) => {
  const statusNameMap = {
    0: "待审批",
    1: "已审批",
    2: "已驳回"
  };
  return row.returnStatusName || statusNameMap[row.returnStatus];
};

const bloodFormConfig = computed(() => [
  { type: "input", label: "血袋号", prop: "bagCode", span: 12, labelPosition: "right", attrs: disabledAttrs },
  { type: "input", label: "产品码", prop: "componentCode", span: 12, labelPosition: "right", attrs: disabledAttrs },
  { type: "input", label: "血液成分", prop: "bloodName", span: 12, labelPosition: "right", attrs: disabledAttrs },
  { type: "slot", label: "血量", prop: "bloodVolume", span: 12, labelPosition: "right" },
  { type: "select", label: "ABO血型", prop: "aboBloodType", span: 12, labelPosition: "right", options: aboOptions.value, attrs: { ...disabledAttrs, placeholder: "请选择" } },
  { type: "select", label: "RhD血型", prop: "rhdBloodType", span: 12, labelPosition: "right", options: rhOptions.value, attrs: { ...disabledAttrs, placeholder: "请选择" } },
  // 失效时间显示到分，不修改表单中的原始时间。
  { type: "date", label: "失效时间", prop: "expiryTime", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, type: "datetime", format: "YYYY-MM-DD HH:mm", placeholder: "请选择" } },
  { type: "date", label: "入库时间", prop: "inboundTime", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, type: "datetime", placeholder: "请选择" } },
  { type: "select", label: "血液来源", prop: "bloodSource", span: 12, labelPosition: "right", options: bloodSourceOptions.value, attrs: { ...disabledAttrs, placeholder: "请选择" } }
]);

const returnFormConfig = computed(() => [
  { type: "select", label: "退回原因", prop: "returnReason", span: 12, labelPosition: "right", options: returnReasonOptions.value, attrs: { ...disabledAttrs, placeholder: "请选择" } },
  { type: "input", label: "退回说明", prop: "returnRemark", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, placeholder: "请输入" } },
  { type: "input", label: "上报人", prop: "reportOperatorName", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, placeholder: "请输入" } },
  { type: "date", label: "上报时间", prop: "reportTime", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, type: "datetime", placeholder: "请选择" } }
]);

// 打开详情弹窗并回填当前行数据。
const open = (row) => {
  form.value = createForm(row);
  visible.value = true;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.xyth-detail-dialog :deep(.el-dialog__header) {
  margin-right: 0;
  padding: 16px 20px 12px;
  border-bottom: 1px solid #e7e7e7;
}

.xyth-detail-dialog :deep(.el-dialog__body) {
  padding: 16px 20px 16px;
}

.detail-form :deep(.el-form-item) {
  margin-bottom: 14px;
}

.detail-form :deep(.el-form-item__label),
.opinion-label {
  color: rgba(0, 0, 0, 0.72);
  font-size: 13px;
}

.detail-form :deep(.el-input__wrapper),
.detail-form :deep(.el-select__wrapper),
.detail-form :deep(.el-date-editor.el-input) {
  min-height: 32px;
}

.detail-form :deep(.el-select),
.detail-form :deep(.el-date-editor.el-input) {
  width: 100%;
}

.section-title {
  margin-bottom: 14px;
  padding-bottom: 9px;
  border-bottom: 1px solid #e7e7e7;
  color: #1677ff;
  font-size: 13px;
  line-height: 20px;
}

.return-section,
.opinion-section {
  margin-top: 2px;
}

.volume-control {
  display: flex;
  width: 100%;
}

.volume-control :deep(.el-input) {
  min-width: 0;
  flex: 1;
}

.volume-unit {
  width: 64px;
  flex: 0 0 64px;
}

.opinion-control {
  display: flex;
  align-items: flex-start;
}

.opinion-label {
  width: 100px;
  flex-shrink: 0;
  padding-right: 12px;
  box-sizing: border-box;
  line-height: 32px;
  text-align: right;
}

.opinion-control :deep(.el-textarea) {
  flex: 1;
}

.opinion-control :deep(.el-textarea__inner) {
  min-height: 32px;
}

.detail-status {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 24px;
  color: #1677ff;
  font-size: 13px;
  line-height: 24px;
}
</style>
