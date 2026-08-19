<template>
  <el-dialog
    v-model="visible"
    class="xyth-add-dialog"
    title="新增退回"
    width="60%"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="form-section">
      <div class="section-title">血袋信息</div>
      <CustomForm
        ref="bloodFormRef"
        class="add-return-form"
        :form-data="form"
        :form-config="bloodFormConfig"
        :form-rules="rules"
        :gutter="20"
      >
        <template #volume>
          <div class="volume-control">
            <el-input v-model="form.volume" placeholder="请输入" clearable />
            <el-select v-model="form.unit" class="volume-unit" aria-label="血量单位">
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
        class="add-return-form"
        :form-data="form"
        :form-config="returnFormConfig"
        :form-rules="rules"
        :gutter="20"
      />
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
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
const returnReasonOptions = ["临床未使用", "患者病情变化", "其他"].map((item) => ({ label: item, value: item }));
const reporterOptions = [{ label: "张艳", value: "张艳" }];

// 将当前时间格式化为日期选择器使用的值。
const getCurrentDateTime = () => {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

// 生成弹窗打开时的默认表单，避免上一次输入残留。
const createForm = () => ({
  bloodBagNo: "",
  productCode: "",
  bloodType: "",
  volume: "",
  unit: "U",
  abo: "",
  rh: "阳性",
  expiryTime: "",
  inboundTime: "",
  bloodSource: "巴州中心血站",
  returnReason: "",
  returnDescription: "",
  reporter: "张艳",
  reportDate: getCurrentDateTime()
});

const form = ref(createForm());

const createInputConfig = (label, prop, placeholder = "请输入") => ({
  type: "input",
  label,
  prop,
  span: 12,
  labelPosition: "right",
  attrs: { placeholder, clearable: true }
});

const createSelectConfig = (label, prop, options) => ({
  type: "select",
  label,
  prop,
  span: 12,
  labelPosition: "right",
  options,
  attrs: { placeholder: "请选择", clearable: true }
});

const createDateConfig = (label, prop) => ({
  type: "date",
  label,
  prop,
  span: 12,
  labelPosition: "right",
  attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择" }
});

// 血袋信息表单配置，控件交给 CustomForm 统一渲染。
const bloodFormConfig = [
  createInputConfig("血袋号", "bloodBagNo", "请扫码/输入"),
  createInputConfig("产品码", "productCode"),
  createSelectConfig("血液成分", "bloodType", bloodProductOptions),
  { type: "slot", label: "血量", prop: "volume", span: 12, labelPosition: "right" },
  createSelectConfig("ABO血型", "abo", aboOptions),
  createSelectConfig("RhD血型", "rh", rhOptions),
  createDateConfig("失效时间", "expiryTime"),
  createDateConfig("入库时间", "inboundTime"),
  createSelectConfig("血液来源", "bloodSource", bloodSourceOptions)
];

// 退回信息表单配置，和血袋信息分开校验以保持原型分组。
const returnFormConfig = [
  createSelectConfig("退回原因", "returnReason", returnReasonOptions),
  createInputConfig("退回说明", "returnDescription"),
  createSelectConfig("上报人", "reporter", reporterOptions),
  createDateConfig("上报时间", "reportDate")
];

const requiredRule = (message, trigger = "change") => [{ required: true, message, trigger }];
const rules = {
  bloodBagNo: requiredRule("请输入血袋号", "blur"),
  productCode: requiredRule("请输入产品码", "blur"),
  bloodType: requiredRule("请选择血液成分"),
  volume: requiredRule("请输入血量", "blur"),
  abo: requiredRule("请选择ABO血型"),
  rh: requiredRule("请选择RhD血型"),
  expiryTime: requiredRule("请选择失效时间"),
  inboundTime: requiredRule("请选择入库时间"),
  bloodSource: requiredRule("请选择血液来源"),
  returnReason: requiredRule("请选择退回原因"),
  reporter: requiredRule("请选择上报人"),
  reportDate: requiredRule("请选择上报时间")
};

// 打开弹窗并恢复原型中的默认值。
const open = () => {
  form.value = createForm();
  visible.value = true;
};

// 取消新增并关闭弹窗。
const handleCancel = () => {
  visible.value = false;
};

// 校验表单后把新增退回记录交给父页面。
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
.xyth-add-dialog :deep(.el-dialog__header) {
  margin-right: 0;
  padding: 16px 20px 12px;
  border-bottom: 1px solid #e7e7e7;
}

.xyth-add-dialog :deep(.el-dialog__body) {
  padding: 16px 20px 0;
}

.add-return-form :deep(.el-form-item) {
  margin-bottom: 14px;
}

.add-return-form :deep(.el-form-item__label) {
  color: rgba(0, 0, 0, 0.72);
  font-size: 13px;
}

.add-return-form :deep(.el-input__wrapper),
.add-return-form :deep(.el-select__wrapper),
.add-return-form :deep(.el-date-editor.el-input) {
  min-height: 32px;
}

.add-return-form :deep(.el-select),
.add-return-form :deep(.el-date-editor.el-input) {
  width: 100%;
}
//
.section-title {
  margin-bottom: 14px;
  padding-bottom: 9px;
  border-bottom: 1px solid #e7e7e7;
  color: #1677ff;
  font-size: 13px;
  line-height: 20px;
}
//
.return-section {
  margin-top: 2px;
}
//
.volume-control {
  display: flex;
  width: 100%;
}

.volume-control :deep(.el-input) {
  min-width: 0;
  flex: 1;
}
//
.volume-control :deep(.el-input__wrapper) {
  border-radius: 4px 0 0 4px;
}

.volume-unit {
  width: 64px;
  flex: 0 0 64px;
}
//
.volume-unit :deep(.el-select__wrapper) {
  border-left: 0;
  border-radius: 0 4px 4px 0;
}
//
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
//
.dialog-footer :deep(.el-button) {
  margin-left: 0;
}
</style>
