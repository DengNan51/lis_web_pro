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
        ref="bloodFormRef"
        class="edit-form"
        :form-data="form"
        :form-config="bloodFormConfig"
        :form-rules="rules"
        :gutter="20"
      >
        <template #volume>
          <div class="volume-control">
            <el-input v-model="form.volume" placeholder="请输入" disabled />
            <el-select v-model="form.unit" class="volume-unit" aria-label="血量单位" disabled>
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
        <el-button type="primary" @click="handleConfirm">重新提交</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";

const emit = defineEmits(["saved"]);

const visible = ref(false);
const bloodFormRef = ref();
const returnFormRef = ref();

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

// 将当前时间格式化为日期选择器使用的值。
const getCurrentDateTime = () => {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

// 生成修改弹窗表单，打开时复制当前行避免直接修改表格数据。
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
  reportDate: row.reportDate || getCurrentDateTime(),
  auditOpinion: row.auditOpinion || ""
});

const form = ref(createForm());
const disabledAttrs = { disabled: true, clearable: false };

const bloodFormConfig = [
  { type: "input", label: "血袋号", prop: "bloodBagNo", span: 12, labelPosition: "right", attrs: { placeholder: "请输入", clearable: true } },
  { type: "input", label: "产品码", prop: "productCode", span: 12, labelPosition: "right", attrs: { placeholder: "请输入", clearable: true } },
  { type: "select", label: "血液成分", prop: "bloodType", span: 12, labelPosition: "right", options: bloodProductOptions, attrs: { ...disabledAttrs, placeholder: "请选择" } },
  { type: "slot", label: "血量", prop: "volume", span: 12, labelPosition: "right" },
  { type: "select", label: "ABO血型", prop: "abo", span: 12, labelPosition: "right", options: aboOptions, attrs: { ...disabledAttrs, placeholder: "请选择" } },
  { type: "select", label: "RhD血型", prop: "rh", span: 12, labelPosition: "right", options: rhOptions, attrs: { placeholder: "请选择", clearable: true } },
  { type: "date", label: "失效时间", prop: "expiryTime", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, type: "datetime", placeholder: "请选择" } },
  { type: "date", label: "入库时间", prop: "inboundTime", span: 12, labelPosition: "right", attrs: { ...disabledAttrs, type: "datetime", placeholder: "请选择" } },
  { type: "select", label: "血液来源", prop: "bloodSource", span: 12, labelPosition: "right", options: bloodSourceOptions, attrs: { placeholder: "请选择", clearable: true } }
];

const returnFormConfig = [
  { type: "select", label: "退回原因", prop: "returnReason", span: 12, labelPosition: "right", options: returnReasonOptions, attrs: { ...disabledAttrs, placeholder: "请选择" } },
  { type: "input", label: "退回说明", prop: "returnDescription", span: 12, labelPosition: "right", attrs: { placeholder: "请输入", clearable: true, maxlength: 200 } },
  { type: "select", label: "上报人", prop: "reporter", span: 12, labelPosition: "right", options: reporterOptions, attrs: { placeholder: "请选择", clearable: true } },
  { type: "date", label: "上报时间", prop: "reportDate", span: 12, labelPosition: "right", attrs: { type: "datetime", placeholder: "请选择" } }
];

const rules = {
  bloodBagNo: [{ required: true, message: "请输入血袋号", trigger: "blur" }],
  reportDate: [{ required: true, message: "请选择上报时间", trigger: "change" }]
};

// 打开修改弹窗并回填当前行数据。
const open = (row) => {
  form.value = createForm(row);
  visible.value = true;
};

const handleCancel = () => {
  visible.value = false;
};

// 校验修改信息并把结果交给父页面回写列表。
const handleConfirm = async () => {
  try {
    const bloodValid = await bloodFormRef.value?.validate?.();
    const returnValid = await returnFormRef.value?.validate?.();
    if (!bloodValid || !returnValid) return;
  } catch (error) {
    return;
  }
  visible.value = false;
  emit("saved", { ...form.value });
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

.volume-unit :deep(.el-select__wrapper) {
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
