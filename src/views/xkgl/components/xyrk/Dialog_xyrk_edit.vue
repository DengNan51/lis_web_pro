<template>
  <el-dialog v-model="visible" title="编辑" width="1200px" destroy-on-close>
    <CustomForm ref="formRef" class="edit-form" :form-config="formConfig" :form-data="form" :form-rules="formRules" label-position="top" :gutter="16">
      <template #bloodVolume>
        <div class="edit-volume-control">
          <el-input v-model="form.bloodVolume" placeholder="请输入" maxlength="100" />
          <el-select v-model="form.bloodUnit" class="edit-volume-unit" aria-label="血量单位">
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

    <template #footer>
      <div class="edit-dialog-footer flex justify-end gap-2">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { useDicts } from "@/hooks/useDicts";
import { getBloodProductPage } from "@/api/server/xkgl/xyjcsjsz/bloodBaseData";
import { saveBloodInbound } from "@/api/server/xkgl/xyrk/bloodInbound";
import { parseBloodExpiryCode } from "@/utils/bloodExpiryCode";

const emit = defineEmits(["saved"]);

const visible = ref(false);
const formRef = ref(null);
const { dicts } = useDicts(["blood_abo_type", "blood_rhd_type", "blood_product_unit", "blood_source"]);

// 根据当前行数据生成编辑表单，保存时携带原记录主键。
const createForm = (row) => ({
  ...row,
  id: row.id,
  donationCode: row.donationCode || "",
  componentCode: row.componentCode || "",
  bloodProduct: row.bloodProduct || "",
  bloodVolume: row.bloodVolume || row.bloodVolume == 0 ? row.bloodVolume : "",
  bloodUnit: row.bloodUnit || "",
  aboBloodType: row.aboBloodType || "",
  rhdBloodType: row.rhdBloodType || "",
  price: row.price || row.price == 0 ? Number(row.price).toFixed(2) : "",
  bloodTypeCode: row.bloodTypeCode || "",
  expiryCode: row.expiryCode || "",
  expiryTime: row.expiryTime || "",
  preparationTime: row.preparationTime || "",
  bagTemperature: row.bagTemperature || row.bagTemperature == 0 ? row.bagTemperature : "",
  bloodSource: row.bloodSource || "",
  remark: row.remark || ""
});

const form = ref({});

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
  { type: "input", label: "失效码", prop: "expiryCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true, maxlength: 100 }, events: { input: handleExpiryCodeInput } },
  (data) => ({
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
      sendData: { status: 1 },
      defaults: [{ bloodProduct: data.bloodProductName, code: data.bloodProduct }]
    },
    events: {
      change: handleBloodProductChange
    }
  }),
  {
    type: "date",
    label: "失效时间",
    prop: "expiryTime",
    span: 5,
    attrs: { type: "datetime", placeholder: "请选择", format: "YYYY-MM-DD HH:mm", valueFormat: "YYYY-MM-DD HH:mm:ss" }
  },
  {
    type: "date",
    label: "制备时间",
    prop: "preparationTime",
    span: 4,
    attrs: { type: "datetime", placeholder: "请选择", format: "YYYY-MM-DD HH:mm", valueFormat: "YYYY-MM-DD HH:mm:ss" }
  },
  { type: "slot", label: "血袋温度", prop: "bagTemperature", span: 5 },
  { type: "input", label: "价格", prop: "price", span: 5, attrs: { placeholder: "请输入", clearable: true, maxlength: 100 }, events: { blur: handlePriceBlur } },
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

// 打开编辑弹窗并回填当前行数据。
const open = (row) => {
  form.value = createForm(row);
  visible.value = true;
};

// 关闭编辑弹窗，不保存当前修改内容。
const handleCancel = () => {
  visible.value = false;
};

// 选择血液品种后带入接口返回的血量单位，单位不允许手动修改。
const handleBloodProductChange = (value, data) => {
  form.value.bloodUnit = data?.unit || "";
};

// 输入有效失效码时填入失效时间，无效或清空时保留原值。
const handleExpiryCodeInput = (value) => {
  const expiryTime = parseBloodExpiryCode(value);
  if (expiryTime) form.value.expiryTime = expiryTime;
};

// 价格输入完成后统一显示两位小数。
const handlePriceBlur = () => {
  const price = String(form.value.price).trim();
  if (!price || !Number.isFinite(Number(price))) return;
  form.value.price = Number(price).toFixed(2);
};

// 校验编辑数据并保存当前入库记录。
const handleConfirm = async () => {
  try {
    await formRef.value?.validate?.();
    if (!form.value.bloodUnit) {
      ElMessage.warning("请选择单位");
      return;
    }
    // 提交前校验血量、价格和血袋温度，阻止无效数字发送到接口。
    if (!String(form.value.bloodVolume).trim() || !Number.isFinite(Number(form.value.bloodVolume))) {
      ElMessage.warning("血量请输入有效数字");
      return;
    }
    if (!String(form.value.price).trim() || !Number.isFinite(Number(form.value.price))) {
      ElMessage.warning("价格请输入有效数字");
      return;
    }
    if (!String(form.value.bagTemperature).trim() || !Number.isFinite(Number(form.value.bagTemperature))) {
      ElMessage.warning("血袋温度请输入有效数字");
      return;
    }
    await saveBloodInbound({ ...form.value, price: Number(form.value.price), bagTemperature: Number(form.value.bagTemperature) });
    ElMessage.success("保存成功");
    visible.value = false;
    emit("saved");
  } catch (error) {}
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.edit-form {
  padding-top: 16px;
}

.edit-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

.edit-form :deep(.el-form-item__label) {
  padding-bottom: 4px;
  font-size: 14px;
  line-height: 22px;
}

.edit-form :deep(.el-input__wrapper),
.edit-form :deep(.el-select__wrapper) {
  min-height: 32px;
}

.edit-form :deep(.el-date-editor.el-input) {
  width: 100%;
}

.edit-volume-control {
  display: flex;
  width: 100%;
}

.edit-volume-control :deep(.el-input) {
  min-width: 0;
  flex: 1 1 auto;
}

.edit-volume-control :deep(.el-input__wrapper) {
  border-radius: 4px 0 0 4px;
}

.edit-volume-unit {
  width: 70px;
  flex: 0 0 70px;
}

.edit-volume-unit :deep(.el-select__wrapper) {
  border-left: 0;
  border-radius: 0 4px 4px 0;
}

.edit-form :deep(.el-input-group__append) {
  padding: 0 12px;
}

.edit-dialog-footer :deep(.el-button) {
  margin-left: 0;
}
</style>
