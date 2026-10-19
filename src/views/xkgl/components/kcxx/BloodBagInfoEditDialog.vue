<template>
  <el-dialog
    v-model="visible"
    class="blood-info-edit-dialog"
    title="血袋信息修改"
    width="1200px"
    append-to-body
    destroy-on-close
  >
    <div class="blood-info-summary">
      <span>入库单号：{{ props.bloodData.inboundNo }}</span>
      <span>入库人：{{ props.bloodData.inboundOperatorName }}</span>
      <span>入库时间：{{ props.bloodData.inboundTime }}</span>
    </div>

    <CustomForm
      class="blood-info-form"
      :form-config="formConfig"
      :form-data="form"
      :form-rules="formRules"
      ref="formRef"
      label-position="top"
      :gutter="16"
    >
      <template #bloodVolume>
        <div class="volume-control">
          <el-input v-model="form.bloodVolume" placeholder="请输入" />
          <el-select v-model="form.bloodUnit" class="volume-unit" aria-label="血量单位">
            <el-option v-for="item in volumeUnitOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>
      </template>

      <template #bagTemperature>
        <el-input v-model="form.bagTemperature" placeholder="请输入">
          <template #append>°C</template>
        </el-input>
      </template>
    </CustomForm>

    <template #footer>
      <div class="dialog-actions flex justify-end gap-2">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, onBeforeMount, ref } from "vue";
import { ElMessage } from "element-plus";
import { getBloodProductPage, getEnabledBloodProductList } from "@/api/server/xkgl/xyjcsjsz/bloodBaseData";
import { updateBloodInventory } from "@/api/server/xkgl/bloodInventory";
import { useDicts } from "@/hooks/useDicts";
import CustomForm from "@/components/CustomForm/index.vue";
import { parseBloodExpiryCode } from "@/utils/bloodExpiryCode";

const props = defineProps({
  bloodData: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(["saved"]);
const visible = ref(false);
const formRef = ref();
const bloodProducts = ref([]);
const { dicts } = useDicts(["blood_abo_type", "blood_rhd_type", "blood_product_unit", "blood_source"]);

// 读取已启用的血液品种，提交血液品种编码。
const loadBloodProducts = async () => {
  const res = await getEnabledBloodProductList();
  bloodProducts.value = res.data;
};

// 将通用字典转换为 CustomForm 下拉选项。
const getDictOptions = (dict) => dict.map((item) => ({ label: item.name, value: item.value }));

const volumeUnitOptions = computed(() => getDictOptions(dicts.value.blood_product_unit));
const aboOptions = computed(() => getDictOptions(dicts.value.blood_abo_type));
const rhdOptions = computed(() => getDictOptions(dicts.value.blood_rhd_type));
const sourceOptions = computed(() => getDictOptions(dicts.value.blood_source));

// 修改血液品种后同步设置血量单位。
const handleBloodProductChange = (value, data) => {
  form.value.bloodUnit = data?.unit;
};

// 生成弹窗表单初始值，按品种 ID 匹配回显所需的品种编码。
const createForm = (row = props.bloodData) => ({
  id: row.id,
  bagCode: row.bagCode,
  componentCode: row.componentCode,
  bloodVolume: row.bloodVolume,
  bloodUnit: row.bloodUnit,
  aboBloodType: row.aboBloodType,
  rhdBloodType: row.rhdBloodType,
  bloodTypeCode: row.bloodTypeCode,
  expiryCode: row.expiryCode,
  bloodProduct: row.bloodProductId,
  expiryTime: row.expiryTime,
  preparationTime: row.preparationTime,
  bagTemperature: row.bagTemperature,
  price: row.price || row.price == 0 ? Number(row.price).toFixed(2) : "",
  bloodSource: row.bloodSource,
  remark: row.remark
});

const form = ref(createForm());

// 表单控件配置，按参考图的三行字段组织并复用项目 CustomForm。
const formConfig = computed(() => [
  {
    type: "input",
    label: "血袋号",
    prop: "bagCode",
    span: 5,
    attrs: { placeholder: "请扫码/输入", clearable: true }
  },
  {
    type: "input",
    label: "产品码",
    prop: "componentCode",
    span: 5,
    attrs: { placeholder: "请扫码/输入", clearable: true }
  },
  { type: "slot", label: "血量", prop: "bloodVolume", span: 5 },
  {
    type: "select",
    label: "ABO血型",
    prop: "aboBloodType",
    span: 5,
    options: aboOptions.value,
    attrs: { placeholder: "请选择", clearable: true, valueKey: "value", labelKey: "label" }
  },
  {
    type: "select",
    label: "RhD血型",
    prop: "rhdBloodType",
    span: 4,
    options: rhdOptions.value,
    attrs: { placeholder: "请选择", clearable: true, valueKey: "value", labelKey: "label" }
  },
  {
    type: "input",
    label: "血型码",
    prop: "bloodTypeCode",
    span: 5,
    attrs: { placeholder: "请扫码/输入", clearable: true }
  },
  {
    type: "input",
    label: "失效码",
    prop: "expiryCode",
    span: 5,
    attrs: { placeholder: "请扫码/输入", clearable: true },
    events: { input: handleExpiryCodeInput }
  },
  // 血液品种使用远程分页查询，并回显当前库存的品种名称和编码。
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
      defaults: [{ bloodProduct: props.bloodData.bloodProductName, code: props.bloodData.bloodProductId }]
    },
    events: { change: handleBloodProductChange }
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
  { type: "input", label: "价格", prop: "price", span: 5, attrs: { placeholder: "请输入", clearable: true }, events: { blur: handlePriceBlur } },
  {
    type: "select",
    label: "血液来源",
    prop: "bloodSource",
    span: 5,
    options: sourceOptions.value,
    attrs: { placeholder: "请选择", clearable: true, valueKey: "value", labelKey: "label" }
  },
  { type: "input", label: "备注", prop: "remark", span: 9, attrs: { placeholder: "请输入", clearable: true } }
]);

// 血袋信息修改与入库登记保持相同的必填字段。
const requiredRule = (label) => [{ required: true, message: `请输入${label}`, trigger: "blur" }];
const formRules = {
  bagCode: requiredRule("血袋号"),
  componentCode: requiredRule("产品码"),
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

// 打开弹窗时恢复当前库存行的编辑值。
const open = (row = props.bloodData) => {
  form.value = createForm(row);
  visible.value = true;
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

// 校验并提交库存血袋修改。
const handleConfirm = async () => {
  try {
    await formRef.value?.validate?.();
    if (!form.value.bloodUnit) {
      ElMessage.warning("请选择单位");
      return;
    }
  } catch (error) {
    return;
  }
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
  await updateBloodInventory({ ...form.value, price: Number(form.value.price), bagTemperature: Number(form.value.bagTemperature) });
  visible.value = false;
  ElMessage.success("血袋信息修改成功");
  emit("saved");
};

onBeforeMount(loadBloodProducts);

defineExpose({ open });
</script>

<style scoped lang="scss">
.blood-info-edit-dialog :deep(.el-dialog__body) {
  padding: 20px 24px 8px;
}

.blood-info-edit-dialog :deep(.el-dialog__footer) {
  padding: 12px 24px 20px;
}

.blood-info-summary {
  display: flex;
  align-items: center;
  gap: 32px;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 8px;
  background: #f2f3ff;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
}

.blood-info-form {
  padding-top: 20px;
}

.blood-info-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

.blood-info-form :deep(.el-form-item__label) {
  padding-bottom: 4px;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
}

.blood-info-form :deep(.el-input__wrapper),
.blood-info-form :deep(.el-select__wrapper) {
  min-height: 32px;
}

.blood-info-form :deep(.el-date-editor.el-input) {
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

.blood-info-form :deep(.el-input-group__append) {
  padding: 0 12px;
}

.blood-info-edit-dialog :deep(.el-dialog__footer .el-button) {
  height: 32px;
  margin-left: 0;
  padding: 5px 16px;
  border-radius: 4px;
  font-size: 14px;
  line-height: 22px;
}
</style>
