<template>
  <el-dialog v-model="visible" title="入库登记" width="1200px" destroy-on-close>
    <div class="entry-dialog-toolbar flex gap-2">
      <el-input v-model="form.scanCode" class="entry-scan-input w-[250px]" placeholder="扫描血码入库" :suffix-icon="Search" clearable maxlength="100" @keyup.enter="handleScanCode" />
      <el-button type="primary" @click="handleSave">保存</el-button>
      <el-button @click="handleRefresh">刷新</el-button>
    </div>

    <CustomForm
      ref="formRef"
      class="entry-form"
      :form-config="formConfig"
      :form-data="form"
      :form-rules="formRules"
      label-position="top"
      :gutter="16"
    >
      <template #bloodVolume>
        <div class="entry-volume-control">
          <el-input v-model="form.bloodVolume" placeholder="请输入" maxlength="100" />
          <el-select v-model="form.bloodUnit" class="entry-volume-unit" aria-label="血量单位">
            <el-option v-for="item in dicts.blood_product_unit" :key="item.value" :label="item.name" :value="item.value" />
          </el-select>
        </div>
      </template>
      <template #bagTemperature>
        <el-input v-model="form.bagTemperature" placeholder="请输入" maxlength="100">
          <template #append>°C</template>
        </el-input>
      </template>
    </CustomForm>
  </el-dialog>
</template>

<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { useDicts } from "@/hooks/useDicts";
import { getBloodProductPage } from "@/api/server/xkgl/xyjcsjsz/bloodBaseData";
import { saveBloodInbound } from "@/api/server/xkgl/xyrk/bloodInbound";
import { Search } from "@element-plus/icons-vue";

const visible = ref(false);
const formRef = ref(null);
const { dicts } = useDicts(["blood_abo_type", "blood_rhd_type", "blood_product_unit", "blood_source"]);

// 入库登记表单默认值。
const createForm = () => ({
  scanCode: "",
  donationCode: "",
  componentCode: "",
  bloodProduct: "",
  bloodVolume: "",
  bloodUnit: "",
  aboBloodType: "",
  rhdBloodType: "",
  price: "",
  bloodTypeCode: "",
  expiryCode: "",
  expiryTime: "",
  preparationTime: "",
  bagTemperature: "",
  bloodSource: "",
  remark: ""
});

const form = ref(createForm());

// 入库登记表单控件配置，按接口字段和血库字典生成。
const formConfig = computed(() => [
  { type: "input", label: "献血码", prop: "donationCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true, maxlength: 100 } },
  { type: "input", label: "成分码", prop: "componentCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true, maxlength: 100 } },
  { type: "slot", label: "血量", prop: "bloodVolume", span: 5 },
  {
    type: "select",
    label: "ABO血型",
    prop: "aboBloodType",
    span: 5,
    options: dicts.value.blood_abo_type,
    attrs: { placeholder: "请选择", clearable: true, valueKey: "value", labelKey: "name" }
  },
  {
    type: "select",
    label: "RhD血型",
    prop: "rhdBloodType",
    span: 4,
    options: dicts.value.blood_rhd_type,
    attrs: { placeholder: "请选择", clearable: true, valueKey: "value", labelKey: "name" }
  },
  { type: "input", label: "血型码", prop: "bloodTypeCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true, maxlength: 100 } },
  { type: "input", label: "失效码", prop: "expiryCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true, maxlength: 100 } },
  {
    type: "search-select-val",
    label: "血液品种",
    prop: "bloodProduct",
    span: 5,
    attrs: {
      placeholder: "请选择",
      clearable: true,
      httpFn: getBloodProductPage,
      label: "bloodProduct",
      value: "code",
      listName: "records",
      pageSizeKey: "pageSize",
      pageKey: "pageNum",
      sendData: { status: 1 }
    },
    events: {
      change: handleBloodProductChange
    }
  },
  {
    type: "date",
    label: "失效时间",
    prop: "expiryTime",
    span: 5,
    attrs: { type: "datetime", placeholder: "请选择", valueFormat: "YYYY-MM-DD HH:mm:ss" }
  },
  {
    type: "date",
    label: "制备时间",
    prop: "preparationTime",
    span: 4,
    attrs: { type: "datetime", placeholder: "请选择", valueFormat: "YYYY-MM-DD HH:mm:ss" }
  },
  { type: "slot", label: "血袋温度", prop: "bagTemperature", span: 5 },
  { type: "input", label: "价格", prop: "price", span: 5, attrs: { placeholder: "请输入", clearable: true, maxlength: 100 } },
  {
    type: "select",
    label: "血液来源",
    prop: "bloodSource",
    span: 5,
    options: dicts.value.blood_source,
    attrs: { placeholder: "请选择", clearable: true, valueKey: "value", labelKey: "name" }
  },
  { type: "input", label: "备注", prop: "remark", span: 9, attrs: { placeholder: "请输入", clearable: true, maxlength: 500 } }
]);

// 为入库登记必填字段生成统一校验规则。
const requiredRule = (label) => [{ required: true, message: `请输入${label}`, trigger: "blur" }];
const formRules = {
  donationCode: requiredRule("献血码"),
  componentCode: requiredRule("成分码"),
  bloodProduct: requiredRule("血液品种"),
  bloodVolume: requiredRule("血量"),
  bloodUnit: requiredRule("单位"),
  aboBloodType: requiredRule("ABO血型"),
  rhdBloodType: requiredRule("RhD血型"),
  price: requiredRule("价格"),
  bloodTypeCode: requiredRule("血型码"),
  expiryCode: requiredRule("失效码"),
  expiryTime: requiredRule("失效时间"),
  preparationTime: requiredRule("制备时间"),
  bagTemperature: requiredRule("血袋温度"),
  bloodSource: requiredRule("血液来源")
};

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

// 回车扫描后将扫描码填充到献血码字段。
const handleScanCode = () => {
  form.value.donationCode = form.value.scanCode;
};

// 选择血液品种后带入接口返回的血量单位，单位不允许手动修改。
const handleBloodProductChange = (value, data) => {
  console.log(data);
  form.value.bloodUnit = data?.unit || "";
};

// 保存前校验并组装入库登记接口参数。
const handleSave = async () => {
  try {
    await formRef.value?.validate?.();
    if (!form.value.bloodUnit) {
      ElMessage.warning("请选择单位");
      return;
    }
    await saveBloodInbound({
      ...form.value,
      price: Number(form.value.price),
      bagTemperature: Number(form.value.bagTemperature)
    });
    ElMessage.success("保存成功");
    visible.value = false;
    emit("saved");
  } catch (error) {}
};

const emit = defineEmits(["saved"]);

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
