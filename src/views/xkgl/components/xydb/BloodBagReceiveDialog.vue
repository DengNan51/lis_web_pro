<template>
  <el-dialog
    v-model="visible"
    class="blood-bag-receive-dialog"
    title="血袋接收"
    width="80vw"
    append-to-body
    destroy-on-close
  >
    <div class="receive-toolbar flex gap-2">
      <el-input v-model="searchCode" class="receive-search" placeholder="献血码入库" clearable maxlength="100" :suffix-icon="Search" @keyup.enter="handleSearch" />
      <el-button type="primary" @click="handleConfirm">保存</el-button>
      <el-button @click="handleRefresh">刷新</el-button>
    </div>

    <CustomForm ref="formRef" class="mt-[12px]" :form-data="form" :form-config="formConfig" :form-rules="formRules" label-position="top" :gutter="18">
      <template #bloodVolume>
        <div class="volume-control">
          <el-input v-model="form.bloodVolume" placeholder="请输入" clearable maxlength="100" />
          <el-select v-model="form.bloodUnit" class="volume-unit" aria-label="血量单位">
            <el-option v-for="item in dicts.blood_product_unit" :key="item.value" :label="item.name" :value="item.value" />
          </el-select>
        </div>
      </template>

      <template #bagTemperature>
        <el-input v-model="form.bagTemperature" placeholder="请输入" clearable maxlength="100">
          <template #append>°C</template>
        </el-input>
      </template>
    </CustomForm>
  </el-dialog>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { Check, Refresh, Search } from "@element-plus/icons-vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { useDicts } from "@/hooks/useDicts";
import { getBloodProductPage } from "@/api/server/xkgl/xyjcsjsz/bloodBaseData";
import { parseBloodExpiryCode } from "@/utils/bloodExpiryCode";

const emit = defineEmits(["confirm"]);

const visible = ref(false);
const formRef = ref();
const searchCode = ref("");
const currentBloodData = ref({});
const form = ref({});
const { dicts } = useDicts(["blood_abo_type", "blood_rhd_type", "blood_product_unit", "blood_source"]);

// 从字典中取得 RhD 阳性及默认血液来源对应的接口值。
const positiveRhdOption = computed(() => dicts.value.blood_rhd_type.find((item) => item.name == "阳性"));
const defaultBloodSourceOption = computed(() => dicts.value.blood_source.find((item) => item.name == "巴州中心血站"));

// 按当前选中的血袋生成接口接收表单。
const createForm = (bloodData, transferInId) => ({
  transferInId,
  donationCode: bloodData.donationCode,
  componentCode: bloodData.componentCode,
  bloodVolume: bloodData.bloodVolume,
  bloodUnit: bloodData.bloodUnit,
  aboBloodType: bloodData.aboBloodType,
  rhdBloodType: bloodData.rhdBloodType || positiveRhdOption.value?.value,
  bloodTypeCode: bloodData.bloodTypeCode,
  expiryCode: bloodData.expiryCode,
  bloodProduct: bloodData.bloodProduct,
  expiryTime: bloodData.expiryTime,
  preparationTime: bloodData.preparationTime,
  bagTemperature: bloodData.bagTemperature,
  price: bloodData.price || bloodData.price == 0 ? Number(bloodData.price).toFixed(2) : "",
  bloodSource: bloodData.bloodSource || defaultBloodSourceOption.value?.value,
  remark: bloodData.remark
});

// 字典异步加载后，仅为未填写的字段补上默认值。
watch(positiveRhdOption, (option) => {
  if (option && !form.value.rhdBloodType) form.value.rhdBloodType = option.value;
});
watch(defaultBloodSourceOption, (option) => {
  if (option && !form.value.bloodSource) form.value.bloodSource = option.value;
});

// 接收弹窗表单按接口字段和血库字典配置。
const formConfig = computed(() => [
  { type: "input", label: "献血码", prop: "donationCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true, maxlength: 100 } },
  { type: "input", label: "成分码", prop: "componentCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true, maxlength: 100 } },
  { type: "slot", label: "血量", prop: "bloodVolume", span: 5 },
  { type: "select", label: "ABO血型", prop: "aboBloodType", span: 5, options: dicts.value.blood_abo_type, attrs: { placeholder: "请选择", clearable: true, valueKey: "value", labelKey: "name" } },
  { type: "select", label: "RhD血型", prop: "rhdBloodType", span: 4, options: dicts.value.blood_rhd_type, attrs: { placeholder: "请选择", clearable: true, valueKey: "value", labelKey: "name" } },
  { type: "input", label: "血型码", prop: "bloodTypeCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true, maxlength: 100 } },
  { type: "input", label: "失效码", prop: "expiryCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true, maxlength: 100 }, events: { input: handleExpiryCodeInput } },
  {
    type: "search-select-val",
    label: "血液成分",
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
  { type: "date", label: "失效时间", prop: "expiryTime", span: 5, attrs: { type: "datetime", format: "YYYY-MM-DD HH:mm", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择", clearable: true } },
  { type: "date", label: "制备时间", prop: "preparationTime", span: 4, attrs: { type: "datetime", format: "YYYY-MM-DD HH:mm", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择", clearable: true } },
  { type: "slot", label: "血袋温度", prop: "bagTemperature", span: 5 },
  { type: "input", label: "价格", prop: "price", span: 5, attrs: { placeholder: "请输入", clearable: true, maxlength: 100 }, events: { blur: handlePriceBlur } },
  { type: "select", label: "血液来源", prop: "bloodSource", span: 5, options: dicts.value.blood_source, attrs: { placeholder: "请选择", clearable: true, valueKey: "value", labelKey: "name" } },
  { type: "input", label: "备注", prop: "remark", span: 9, attrs: { placeholder: "请输入", clearable: true, maxlength: 500, showWordLimit: true } }
]);

// 为接口必填字段生成统一校验规则。
const formRules = {
  donationCode: [{ required: true, message: "请输入献血码", trigger: "blur" }],
  componentCode: [{ required: true, message: "请输入成分码", trigger: "blur" }],
  bloodVolume: [{ required: true, message: "请输入血量", trigger: "blur" }],
  bloodUnit: [{ required: true, message: "请选择单位", trigger: "change" }],
  aboBloodType: [{ required: true, message: "请选择ABO血型", trigger: "change" }],
  rhdBloodType: [{ required: true, message: "请选择RhD血型", trigger: "change" }],
  bloodTypeCode: [{ required: true, message: "请输入血型码", trigger: "blur" }],
  expiryCode: [{ required: true, message: "请输入失效码", trigger: "blur" }],
  bloodProduct: [{ required: true, message: "请选择血液成分", trigger: "change" }],
  expiryTime: [{ required: true, message: "请选择失效时间", trigger: "change" }],
  preparationTime: [{ required: true, message: "请选择制备时间", trigger: "change" }],
  bagTemperature: [{ required: true, message: "请输入血袋温度", trigger: "blur" }],
  price: [{ required: true, message: "请输入价格", trigger: "blur" }],
  bloodSource: [{ required: true, message: "请选择血液来源", trigger: "change" }]
};

// 将扫码输入的献血码写入当前表单，后续可替换为接口查询血袋详情。
const handleSearch = () => {
  if (!searchCode.value.trim()) return;
  form.value.donationCode = searchCode.value.trim();
};

// 重置期间阻止字段校验，再恢复血袋数据及默认值。
const handleRefresh = () => {
  formRef.value.resetFields();
  form.value = createForm(currentBloodData.value, form.value.transferInId);
  searchCode.value = "";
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

// 校验接收信息并把接口表单交给父页面保存。
const handleConfirm = async () => {
  const valid = await formRef.value?.validate?.();
  if (!valid) return;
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
  emit("confirm", { ...form.value, price: Number(form.value.price), bagTemperature: Number(form.value.bagTemperature) });
};

// 由父组件通过 ref 调用，打开弹窗并加载当前选中的血袋。
const open = (bloodData, transferInId) => {
  currentBloodData.value = { ...bloodData };
  form.value = createForm(currentBloodData.value, transferInId);
  searchCode.value = "";
  visible.value = true;
};

defineExpose({ open, handleRefresh });
</script>

<style scoped lang="scss">
.blood-bag-receive-dialog :deep(.el-dialog__body) {
  padding: 0;
}

.receive-toolbar {
  display: flex;
  align-items: center;
  //padding: 8px 12px;
  //background: #f5f7fa;
}

.receive-search {
  width: 360px;
}

.receive-toolbar :deep(.el-button) {
  margin-left: 0;
}

.receive-form {
  padding: 28px 24px 12px;
}

.receive-form :deep(.el-form-item) {
  margin-bottom: 20px;
}

.receive-form :deep(.el-form-item__label) {
  padding-bottom: 6px;
  color: #303133;
  font-size: 14px;
  line-height: 22px;
}

.receive-form :deep(.el-input__wrapper),
.receive-form :deep(.el-select__wrapper),
.receive-form :deep(.el-date-editor.el-input) {
  min-height: 40px;
}

.receive-form :deep(.el-date-editor.el-input) {
  width: 100%;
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
  width: 72px;
  flex: 0 0 72px;
}

.volume-unit :deep(.el-select__wrapper) {
  border-left: 0;
  border-radius: 0 4px 4px 0;
}

.receive-form :deep(.el-input-group__append) {
  padding: 0 12px;
}

@media (max-width: 1000px) {
  .receive-form :deep(.el-col) {
    max-width: 50%;
    flex: 0 0 50%;
  }
}
</style>
