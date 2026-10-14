<template>
  <el-dialog
    v-model="visible"
    class="xyth-edit-dialog"
    title="编辑"
    width="60%"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="form-section">
      <div class="section-title">血袋信息</div>
      <CustomForm
        class="edit-form"
        :form-data="form"
        :form-config="bloodFormConfig"
        :form-rules="rules"
        :gutter="20"
      >
        <template #bloodVolume>
          <div class="volume-control">
            <el-input v-model="form.bloodVolume" placeholder="请输入" disabled />
            <el-select v-model="form.bloodUnit" class="volume-unit" aria-label="血量单位" disabled>
              <el-option v-for="item in unitOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </div>
        </template>
      </CustomForm>
    </div>

    <div class="form-section return-section">
      <div class="section-title">退回信息</div>
      <CustomForm
        ref="returnFormRef"
        class="edit-form"
        :form-data="form"
        :form-config="returnFormConfig"
        :form-rules="rules"
        :gutter="20"
      />
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleConfirm">重新提交</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { updateBloodReturn } from "@/api/server/xkgl/bloodReturn";
import { useDicts } from "@/hooks/useDicts";

const emit = defineEmits(["saved"]);

const visible = ref(false);
const returnFormRef = ref();
const loading = ref(false);
const { dicts } = useDicts(["blood_scrap_type", "blood_product_unit", "blood_abo_type", "blood_rhd_type", "blood_source"]);

// 将接口字典转换为退回原因选项。
const getDictOptions = (dict) => dict.map((item) => ({ label: item.name, value: item.value }));
const unitOptions = computed(() => getDictOptions(dicts.value.blood_product_unit));
const aboOptions = computed(() => getDictOptions(dicts.value.blood_abo_type));
const rhOptions = computed(() => getDictOptions(dicts.value.blood_rhd_type));
const bloodSourceOptions = computed(() => getDictOptions(dicts.value.blood_source));
const returnReasonOptions = computed(() => getDictOptions(dicts.value.blood_scrap_type));

// 生成修改弹窗表单，打开时复制当前行避免直接修改表格数据。
const createForm = (row = {}) => ({
  id: row.id,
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
  // 退回原因在表单中使用字符串回显，下发接口时再转回数字。
  returnReason: row.returnReason || row.returnReason == 0 ? String(row.returnReason) : "",
  returnRemark: row.returnRemark,
  reportOperatorId: row.reportOperatorId,
  reportOperatorName: row.reportOperatorName,
  reportTime: row.reportTime,
  auditOpinion: row.auditOpinion || ""
});

const form = ref(createForm());
const disabledAttrs = { disabled: true, clearable: false };

const bloodFormConfig = computed(() => [
  { type: "input", label: "血袋号", prop: "bagCode", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, placeholder: "请输入" } },
  { type: "input", label: "产品码", prop: "componentCode", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, placeholder: "请输入" } },
  { type: "input", label: "血液成分", prop: "bloodName", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, placeholder: "请输入" } },
  { type: "slot", label: "血量", prop: "bloodVolume", span: 12, labelPosition: "right" },
  { type: "select", label: "ABO血型", prop: "aboBloodType", span: 12, labelPosition: "right", options: aboOptions.value, attrs: { ...disabledAttrs, placeholder: "请选择" } },
  { type: "select", label: "RhD血型", prop: "rhdBloodType", span: 12, labelPosition: "right", options: rhOptions.value, attrs: { ...disabledAttrs, placeholder: "请选择" } },
  // 失效时间显示到分，不修改表单中的原始时间。
  { type: "date", label: "失效时间", prop: "expiryTime", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, type: "datetime", format: "YYYY-MM-DD HH:mm", placeholder: "请选择" } },
  { type: "date", label: "入库时间", prop: "inboundTime", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, type: "datetime", placeholder: "请选择" } },
  { type: "select", label: "血液来源", prop: "bloodSource", span: 12, labelPosition: "right", options: bloodSourceOptions.value, attrs: { ...disabledAttrs, placeholder: "请选择" } }
]);

const returnFormConfig = computed(() => [
  { type: "select", label: "退回原因", prop: "returnReason", span: 12, labelPosition: "right", options: returnReasonOptions.value, attrs: { placeholder: "请选择", clearable: true } },
  { type: "input", label: "退回说明", prop: "returnRemark", span: 12, labelPosition: "right", attrs: { placeholder: "请输入", clearable: true, maxlength: 500 } },
  { type: "input", label: "上报人", prop: "reportOperatorName", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, placeholder: "请输入" } },
  { type: "date", label: "上报时间", prop: "reportTime", span: 12, labelPosition: "right", attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择" } }
]);

const rules = {
  returnReason: [{ required: true, message: "请选择退回原因", trigger: "change" }],
  reportOperatorName: [{ required: true, message: "请输入上报人", trigger: "blur" }],
  reportTime: [{ required: true, message: "请选择上报时间", trigger: "change" }]
};

// 打开修改弹窗并回填当前行数据。
const open = (row) => {
  form.value = createForm(row);
  visible.value = true;
};

const handleCancel = () => {
  visible.value = false;
  loading.value = false;
};

// 校验修改信息并提交血液退回申请修改。
const handleConfirm = async () => {
  if (loading.value) return;

  try {
    const returnValid = await returnFormRef.value?.validate?.();
    if (!returnValid) return;
  } catch (error) {
    return;
  }

  if (!form.value.reportOperatorId) {
    ElMessage.warning("接口未返回上报人ID，无法重新提交");
    return;
  }

  loading.value = true;
  try {
    await updateBloodReturn({
      id: form.value.id,
      returnReason: Number(form.value.returnReason),
      returnRemark: form.value.returnRemark,
      reportOperatorId: form.value.reportOperatorId,
      reportOperatorName: form.value.reportOperatorName,
      reportTime: form.value.reportTime
    });
    visible.value = false;
    emit("saved", { ...form.value });
    ElMessage.success("重新提交成功");
  } finally {
    loading.value = false;
  }
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.xyth-edit-dialog :deep(.el-dialog__header) {
  margin-right: 0;
  padding: 16px 20px 12px;
  border-bottom: 1px solid #e7e7e7;
}

.xyth-edit-dialog :deep(.el-dialog__body) {
  padding: 16px 20px 0;
}

.edit-form :deep(.el-form-item) {
  margin-bottom: 14px;
}

.edit-form :deep(.el-form-item__label) {
  color: rgba(0, 0, 0, 0.72);
  font-size: 13px;
}

.edit-form :deep(.el-input__wrapper),
.edit-form :deep(.el-select__wrapper),
.edit-form :deep(.el-date-editor.el-input) {
  min-height: 32px;
}

.edit-form :deep(.el-select),
.edit-form :deep(.el-date-editor.el-input) {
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

.return-section {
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

.volume-control :deep(.el-input__wrapper) {
  border-radius: 4px 0 0 4px;
}

.volume-unit {
  width: 64px;
  flex: 0 0 64px;
}

.volume-unit :deep(.el-input__wrapper) {
  border-left: 0;
  border-radius: 0 4px 4px 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.dialog-footer :deep(.el-button) {
  margin-left: 0;
}
</style>
