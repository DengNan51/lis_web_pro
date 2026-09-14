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
            <el-input v-model="form.volume" placeholder="请输入" clearable disabled />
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
import { computed, onBeforeMount, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { getBloodInboundDetailByCode } from "@/api/server/xkgl/xyrk/bloodInbound";
import { submitBloodReturn } from "@/api/server/xkgl/bloodReturn";
import { getEnabledBloodProductList } from "@/api/server/xkgl/xyjcsjsz/bloodBaseData";
import { useDicts } from "@/hooks/useDicts";

const emit = defineEmits(["saved"]);

const visible = ref(false);
const bloodFormRef = ref();
const returnFormRef = ref();
const querying = ref(false);
const bloodProducts = ref([]);
const { dicts } = useDicts(["blood_rhd_type", "blood_product_unit", "blood_abo_type", "blood_scrap_type", "blood_source"]);

// 读取当前登录用户，提交退回申请时作为上报人。
const getCurrentUser = () => {
  const userInfo = JSON.parse(localStorage.getItem("user-info"));
  return {
    id: userInfo.data.userId,
    name: userInfo.data.name
  };
};

const currentUser = ref(getCurrentUser());
const reporterOptions = computed(() => [{ label: currentUser.value.name, value: currentUser.value.id }]);

// 加载血液品种编码，用于把详情接口返回的血液品种编码转换为名称。
const getBloodProducts = async () => {
  const res = await getEnabledBloodProductList();
  bloodProducts.value = res.data;
};

onBeforeMount(() => {
  getBloodProducts();
});

// 将字典数据转换为 CustomForm 使用的下拉选项结构。
const getDictOptions = (dict) => dict.map((item) => ({ label: item.name, value: item.value }));

// 将血液品种接口数据转换为 CustomForm 使用的下拉选项结构。
const bloodProductOptions = computed(() => bloodProducts.value.map((item) => ({ label: item.bloodProduct, value: item.code })));

// 根据接口字典生成血量单位选项。
const unitOptions = computed(() => getDictOptions(dicts.value.blood_product_unit));

// 根据接口字典生成 ABO 血型选项。
const aboOptions = computed(() => getDictOptions(dicts.value.blood_abo_type));

// 根据接口字典生成 RhD 血型选项。
const rhOptions = computed(() => getDictOptions(dicts.value.blood_rhd_type));

// 根据接口字典生成血液来源选项。
const bloodSourceOptions = computed(() => getDictOptions(dicts.value.blood_source));

// 根据接口字典生成退回原因选项。
const returnReasonOptions = computed(() => getDictOptions(dicts.value.blood_scrap_type));

// 将当前时间格式化为日期选择器使用的值。
const getCurrentDateTime = () => {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

// 生成弹窗打开时的默认表单，避免上一次输入残留。
const createForm = () => ({
  inventoryIds: [],
  bloodBagNo: "",
  productCode: "",
  bloodType: "",
  volume: "",
  unit: "",
  abo: "",
  rh: "",
  expiryTime: "",
  inboundTime: "",
  bloodSource: "",
  returnReason: "",
  returnDescription: "",
  reportOperatorId: currentUser.value.id,
  reportTime: getCurrentDateTime()
});

const form = ref(createForm());

// 清除旧血袋详情，避免修改血袋号后仍提交上一次查询的库存 ID。
const clearBloodInfo = () => {
  form.value = {
    ...form.value,
    inventoryIds: [],
    productCode: "",
    bloodType: "",
    volume: "",
    unit: "",
    abo: "",
    rh: "",
    expiryTime: "",
    inboundTime: "",
    bloodSource: ""
  };
};

// 血袋号变化后清除旧库存 ID，要求用户重新回车查询。
const handleBloodBagInput = () => {
  form.value.inventoryIds = [];
};

// 回车查询血袋详情并回填血袋信息。
const queryBloodBag = async () => {
  const donationCode = form.value.bloodBagNo.trim();
  if (!donationCode) {
    ElMessage.warning("请输入血袋号");
    return;
  }

  querying.value = true;
  try {
    const res = await getBloodInboundDetailByCode(donationCode);
    if (!res.data) {
      clearBloodInfo();
      ElMessage.warning("未查询到血袋信息");
      return;
    }
    form.value = {
      ...form.value,
      inventoryIds: [res.data.id],
      bloodBagNo: res.data.donationCode,
      productCode: res.data.componentCode,
      bloodType: res.data.bloodProduct,
      volume: res.data.bloodVolume,
      unit: res.data.bloodUnit,
      abo: res.data.aboBloodType,
      rh: res.data.rhdBloodType,
      expiryTime: res.data.expiryTime,
      inboundTime: res.data.inboundTime,
      bloodSource: res.data.bloodSource
    };
    ElMessage.success("血袋信息查询成功");
  } catch (error) {
    clearBloodInfo();
  } finally {
    querying.value = false;
  }
};

// 仅响应回车，避免输入过程中的每次按键都触发查询。
const handleBloodBagInputKeyup = async (event) => {
  if (event.key != "Enter" || querying.value) return;
  await queryBloodBag();
};

// 血袋信息表单配置，控件交给 CustomForm 统一渲染。
const bloodFormConfig = computed(() => [
  { type: "input", label: "血袋号", prop: "bloodBagNo", span: 12, labelPosition: "right", attrs: { placeholder: "请扫码/输入", clearable: true }, events: { input: handleBloodBagInput, keyup: handleBloodBagInputKeyup } },
  { type: "input", label: "产品码", prop: "productCode", span: 12, labelPosition: "right", attrs: { disabled: true, clearable: false } },
  { type: "select", label: "血液成分", prop: "bloodType", span: 12, labelPosition: "right", options: bloodProductOptions.value, attrs: { disabled: true, clearable: false, placeholder: "请选择" } },
  { type: "slot", label: "血量", prop: "volume", span: 12, labelPosition: "right" },
  { type: "select", label: "ABO血型", prop: "abo", span: 12, labelPosition: "right", options: aboOptions.value, attrs: { disabled: true, clearable: false, placeholder: "请选择" } },
  { type: "select", label: "RhD血型", prop: "rh", span: 12, labelPosition: "right", options: rhOptions.value, attrs: { disabled: true, clearable: false, placeholder: "请选择" } },
  { type: "date", label: "失效时间", prop: "expiryTime", span: 12, labelPosition: "right", attrs: { disabled: true, type: "datetime", placeholder: "请选择" } },
  { type: "date", label: "入库时间", prop: "inboundTime", span: 12, labelPosition: "right", attrs: { disabled: true, type: "datetime", placeholder: "请选择" } },
  { type: "select", label: "血液来源", prop: "bloodSource", span: 12, labelPosition: "right", options: bloodSourceOptions.value, attrs: { disabled: true, clearable: false, placeholder: "请选择" } }
]);

// 退回信息表单配置，和血袋信息分开校验以保持原型分组。
const returnFormConfig = computed(() => [
  { type: "select", label: "退回原因", prop: "returnReason", span: 12, labelPosition: "right", options: returnReasonOptions.value, attrs: { placeholder: "请选择", clearable: true } },
  { type: "input", label: "退回说明", prop: "returnDescription", span: 12, labelPosition: "right", attrs: { placeholder: "请输入", clearable: true, maxlength: 500, showWordLimit: true } },
  { type: "select", label: "上报人", prop: "reportOperatorId", span: 12, labelPosition: "right", options: reporterOptions.value, attrs: { placeholder: "请选择", clearable: true } },
  { type: "date", label: "上报时间", prop: "reportTime", span: 12, labelPosition: "right", attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择" } }
]);

const requiredRule = (message, trigger = "change") => [{ required: true, message, trigger }];
const rules = {
  bloodBagNo: requiredRule("请输入血袋号", "blur"),
  returnReason: requiredRule("请选择退回原因"),
  returnDescription: requiredRule("请输入退回说明", "blur"),
  reportOperatorId: requiredRule("请选择上报人"),
  reportTime: requiredRule("请选择上报时间")
};

// 打开弹窗并恢复原型中的默认值。
const open = () => {
  currentUser.value = getCurrentUser();
  form.value = createForm();
  querying.value = false;
  visible.value = true;
};

// 取消新增并关闭弹窗。
const handleCancel = () => {
  visible.value = false;
};

// 校验表单后把新增退回记录交给父页面。
const handleConfirm = async () => {
  if (!form.value.inventoryIds.length) {
    ElMessage.warning("请输入血袋号并按回车查询");
    return;
  }

  try {
    const bloodValid = await bloodFormRef.value?.validate?.();
    const returnValid = await returnFormRef.value?.validate?.();
    if (!bloodValid || !returnValid) return;
  } catch (error) {
    return;
  }

  // 确认时校验上报时间不得早于入库时间。
  if (new Date(form.value.reportTime).getTime() < new Date(form.value.inboundTime).getTime()) {
    ElMessage.warning("上报时间不能早于入库时间");
    return;
  }

  await submitBloodReturn({
    inventoryIds: form.value.inventoryIds,
    returnReason: Number(form.value.returnReason),
    returnRemark: form.value.returnDescription,
    reportOperatorId: form.value.reportOperatorId,
    reportOperatorName: currentUser.value.name,
    reportTime: form.value.reportTime
  });
  visible.value = false;
  emit("saved");
  ElMessage.success("新增退回成功");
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
