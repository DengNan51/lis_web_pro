<template>
  <el-dialog v-model="visible" title="入库登记" width="1200px" destroy-on-close>
    <div class="entry-dialog-toolbar flex gap-2">
      <el-input v-model="form.scanCode" class="entry-scan-input" placeholder="扫描血码入库" :suffix-icon="Search" clearable />
      <el-button type="primary" @click="handleSave">保存</el-button>
      <el-button @click="handleRefresh">刷新</el-button>
    </div>

    <CustomForm ref="formRef" class="entry-form" :form-config="formConfig" :form-data="form" :form-rules="formRules" label-position="top" :gutter="16">
      <template #volume>
        <div class="entry-volume-control">
          <el-input v-model="form.volume" placeholder="请输入" />
          <el-select v-model="form.volumeUnit" class="entry-volume-unit" aria-label="血量单位">
            <el-option v-for="item in volumeUnitOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>
      </template>
      <template #temperature>
        <el-input v-model="form.temperature" placeholder="请输入">
          <template #append>°C</template>
        </el-input>
      </template>
    </CustomForm>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import { Search } from "@element-plus/icons-vue";
import CustomForm from "@/components/CustomForm/index.vue";

const visible = ref(false);
const formRef = ref(null);

// 入库登记表单默认值，保留原型中展示的 RhD 和血液来源。
const createForm = () => ({
  scanCode: "",
  donationCode: "",
  componentCode: "",
  volume: "",
  volumeUnit: "U",
  abo: "",
  rhd: "阳性",
  bloodTypeCode: "",
  expiryCode: "",
  bloodProduct: "",
  expiryTime: "",
  preparationTime: "",
  temperature: "",
  price: "",
  source: "巴州中心血站",
  remark: ""
});

const form = ref(createForm());

const volumeUnitOptions = [{ label: "U", value: "U" }];
// 选项数据待字典接口接入，当前仅保留原型中已展示的默认值。
const aboOptions = [];
const rhdOptions = [{ label: "阳性", value: "阳性" }];
const sourceOptions = [{ label: "巴州中心血站", value: "巴州中心血站" }];

// 入库登记表单控件配置，按业务字段划分为三行。
const formConfig = [
  { type: "input", label: "献血码", prop: "donationCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true } },
  { type: "input", label: "成分码", prop: "componentCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true } },
  { type: "slot", label: "血量", prop: "volume", span: 5 },
  { type: "select", label: "ABO血型", prop: "abo", span: 5, options: aboOptions, attrs: { placeholder: "请选择", clearable: true } },
  { type: "select", label: "RhD血型", prop: "rhd", span: 4, options: rhdOptions, attrs: { placeholder: "请选择", clearable: true } },
  { type: "input", label: "血型码", prop: "bloodTypeCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true } },
  { type: "input", label: "失效码", prop: "expiryCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true } },
  { type: "select", label: "血液品种", prop: "bloodProduct", span: 5, options: [], attrs: { placeholder: "请选择", clearable: true } },
  { type: "date", label: "失效时间", prop: "expiryTime", span: 5, attrs: { type: "date", placeholder: "请选择", valueFormat: "YYYY-MM-DD" } },
  { type: "date", label: "制备时间", prop: "preparationTime", span: 4, attrs: { type: "date", placeholder: "请选择", valueFormat: "YYYY-MM-DD" } },
  { type: "slot", label: "血袋温度", prop: "temperature", span: 5 },
  { type: "input", label: "价格", prop: "price", span: 5, attrs: { placeholder: "请输入", clearable: true } },
  { type: "select", label: "血液来源", prop: "source", span: 5, options: sourceOptions, attrs: { placeholder: "请选择", clearable: true } },
  { type: "input", label: "备注", prop: "remark", span: 9, attrs: { placeholder: "请输入", clearable: true } }
];

const formRules = {};

// 打开弹窗并恢复默认表单。
const open = () => {
  form.value = createForm();
  visible.value = true;
};

// 刷新表单并清理校验状态。
const handleRefresh = () => {
  form.value = createForm();
  formRef.value?.clearValidate?.();
};

// 保存前执行 CustomForm 校验，具体入库接口待接入。
const handleSave = async () => {
  await formRef.value?.validate?.();
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.entry-dialog-toolbar {
  display: flex;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid #e7e7e7;
}

.entry-dialog-toolbar :deep(.el-button) {
  margin-left: 0;
}

.entry-scan-input {
  width: 300px;
}

.entry-form {
  padding-top: 16px;
}

.entry-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

.entry-form :deep(.el-form-item__label) {
  padding-bottom: 4px;
  font-size: 14px;
  line-height: 22px;
}

.entry-form :deep(.el-input__wrapper),
.entry-form :deep(.el-select__wrapper) {
  min-height: 32px;
}

.entry-form :deep(.el-date-editor.el-input) {
  width: 100%;
}

.entry-volume-control {
  display: flex;
  width: 100%;
}

.entry-volume-control :deep(.el-input) {
  min-width: 0;
  flex: 1 1 auto;
}

.entry-volume-control :deep(.el-input__wrapper) {
  border-radius: 4px 0 0 4px;
}

.entry-volume-unit {
  width: 70px;
  flex: 0 0 70px;
}

.entry-volume-unit :deep(.el-select__wrapper) {
  border-left: 0;
  border-radius: 0 4px 4px 0;
}

.entry-form :deep(.el-input-group__append) {
  padding: 0 12px;
}
</style>
