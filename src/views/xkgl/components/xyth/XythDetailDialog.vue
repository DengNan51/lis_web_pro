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
        <template #volume>
          <div class="volume-control">
            <el-input v-model="form.volume" disabled />
            <el-select v-model="form.unit" class="volume-unit" disabled>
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

    <div class="detail-status">当前状态：{{ form.status }}</div>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";

const visible = ref(false);

const bloodProductOptions = [
  { label: "去白细胞悬浮红细胞", value: "去白细胞悬浮红细胞" },
  { label: "冰冻血浆", value: "冰冻血浆" },
  { label: "单采血小板", value: "单采血小板" },
  { label: "冷沉淀凝血因子", value: "冷沉淀凝血因子" }
];
const unitOptions = [
  { label: "U", value: "U" },
  { label: "ml", value: "ml" }
];
const aboOptions = ["A型", "B型", "O型", "AB型"].map((item) => ({ label: item, value: item }));
const rhOptions = ["阳性", "阴性"].map((item) => ({ label: item, value: item }));
const bloodSourceOptions = ["巴州中心血站", "其他"].map((item) => ({ label: item, value: item }));
const returnReasonOptions = ["退库", "临床未使用", "患者病情变化", "其他"].map((item) => ({ label: item, value: item }));
const reporterOptions = [{ label: "张艳", value: "张艳" }];
const disabledAttrs = { disabled: true, clearable: false };

// 生成详情表单，统一处理静态数据缺失字段。
const createForm = (row = {}) => ({
  bloodBagNo: row.bloodBagNo || "",
  productCode: row.productCode || "",
  bloodType: row.bloodType || "",
  volume: row.volume || "",
  unit: row.unit || "U",
  abo: row.abo || "",
  rh: row.rh || "阳性",
  expiryTime: row.expiryTime || "",
  inboundTime: row.inboundTime || "",
  bloodSource: row.bloodSource || "巴州中心血站",
  returnReason: row.returnReason || "",
  returnDescription: row.returnDescription || "",
  reporter: row.reporter || "",
  reportDate: row.reportDate || "",
  auditOpinion: row.auditOpinion || "",
  status: row.status || "待审批"
});

const form = ref(createForm());

const bloodFormConfig = [
  { type: "input", label: "血袋号", prop: "bloodBagNo", span: 12, labelPosition: "right", attrs: disabledAttrs },
  { type: "input", label: "产品码", prop: "productCode", span: 12, labelPosition: "right", attrs: disabledAttrs },
  { type: "select", label: "血液成分", prop: "bloodType", span: 12, labelPosition: "right", options: bloodProductOptions, attrs: { ...disabledAttrs, placeholder: "请选择" } },
  { type: "slot", label: "血量", prop: "volume", span: 12, labelPosition: "right" },
  { type: "select", label: "ABO血型", prop: "abo", span: 12, labelPosition: "right", options: aboOptions, attrs: { ...disabledAttrs, placeholder: "请选择" } },
  { type: "select", label: "RhD血型", prop: "rh", span: 12, labelPosition: "right", options: rhOptions, attrs: { ...disabledAttrs, placeholder: "请选择" } },
  { type: "date", label: "失效时间", prop: "expiryTime", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, type: "datetime", placeholder: "请选择" } },
  { type: "date", label: "入库时间", prop: "inboundTime", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, type: "datetime", placeholder: "请选择" } },
  { type: "select", label: "血液来源", prop: "bloodSource", span: 12, labelPosition: "right", options: bloodSourceOptions, attrs: { ...disabledAttrs, placeholder: "请选择" } }
];

const returnFormConfig = [
  { type: "select", label: "退回原因", prop: "returnReason", span: 12, labelPosition: "right", options: returnReasonOptions, attrs: { ...disabledAttrs, placeholder: "请选择" } },
  { type: "input", label: "退回说明", prop: "returnDescription", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, placeholder: "请输入" } },
  { type: "select", label: "上报人", prop: "reporter", span: 12, labelPosition: "right", options: reporterOptions, attrs: { ...disabledAttrs, placeholder: "请选择" } },
  { type: "date", label: "上报时间", prop: "reportDate", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, type: "datetime", placeholder: "请选择" } }
];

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
  padding: 16px 20px 28px;
}

.detail-form :deep(.el-form-item) {
  margin-bottom: 14px;
}

.detail-form :deep(.el-form-item__label),
.opinion-label {
  color: rgba(0, 0, 0, 0.72);
  font-size: 14px;
}

.detail-form :deep(.el-input__wrapper),
.detail-form :deep(.el-select__wrapper),
.detail-form :deep(.el-date-editor.el-input),
.opinion-control :deep(.el-textarea__inner) {
  min-height: 32px;
  background: #f5f5f5;
  box-shadow: 0 0 0 1px #d9dce3 inset;
}

.detail-form :deep(.el-input.is-disabled .el-input__inner),
.detail-form :deep(.el-select__wrapper.is-disabled .el-select__selected-item),
.detail-form :deep(.el-date-editor.is-disabled .el-input__inner),
.opinion-control :deep(.el-textarea.is-disabled .el-textarea__inner) {
  color: rgba(0, 0, 0, 0.9);
  -webkit-text-fill-color: rgba(0, 0, 0, 0.9);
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
  font-size: 16px;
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

.detail-status {
  margin-top: 24px;
  color: #1677ff;
  font-size: 16px;
  line-height: 24px;
}
</style>
