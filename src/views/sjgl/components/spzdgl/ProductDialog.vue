<script setup>
import { computed, ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";

const props = defineProps({ professionOptions: { type: Array, required: true } });
const emit = defineEmits(["save"]);
const visible = ref(false);
const formRef = ref();
const form = ref({});
const categoryOptions = ["试剂", "耗材", "质控品", "校准品"].map((value) => ({ label: value, value }));
const storageOptions = ["常温/阴凉储存", "常温避光", "2-8°", "-20°"].map((value) => ({ label: value, value }));

// 按原型的四个信息分组配置表单，专业选项由页面传入。
const formConfig = computed(() => [
  { type: "section", prop: "basicTitle", label: "", labelWidth: "0px" },
  { type: "input", prop: "productName", label: "商品名称", span: 12, labelPosition: "right", attrs: { placeholder: "请输入商品名称" } },
  { type: "input", prop: "productCode", label: "商品编码", span: 12, labelPosition: "right", attrs: { placeholder: "请输入商品编码" } },
  { type: "input", prop: "shortName", label: "简称", span: 12, labelPosition: "right", attrs: { placeholder: "请输入简称" } },
  { type: "select", prop: "category", label: "分类", span: 12, labelPosition: "right", options: categoryOptions, attrs: { placeholder: "请选择分类" } },
  { type: "select", prop: "profession", label: "专业", span: 12, labelPosition: "right", options: props.professionOptions, attrs: { placeholder: "请选择专业" } },
  { type: "input", prop: "specification", label: "规格", span: 12, labelPosition: "right", attrs: { placeholder: "请输入规格" } },
  { type: "input", prop: "packageUnit", label: "包装单位", span: 12, labelPosition: "right", attrs: { placeholder: "请输入包装单位" } },
  { type: "input", prop: "conversionRatio", label: "换算比", span: 12, labelPosition: "right", attrs: { placeholder: "请输入换算比" } },
  { type: "section", prop: "complianceTitle", label: "", labelWidth: "0px" },
  { type: "input", prop: "manufacturer", label: "生成厂家", span: 12, labelPosition: "right", attrs: { placeholder: "请输入厂家" } },
  { type: "input", prop: "registrationNo", label: "注册证号", span: 12, labelPosition: "right", attrs: { placeholder: "请输入注册证号" } },
  { type: "date", prop: "registrationExpiry", label: "注册证效期", span: 12, labelPosition: "right", attrs: { type: "date", valueFormat: "YYYY-MM-DD", placeholder: "请选择注册证效期" } },
  { type: "section", prop: "storageTitle", label: "", labelWidth: "0px" },
  { type: "select", prop: "storageCondition", label: "存储条件", span: 12, labelPosition: "right", options: storageOptions, attrs: { placeholder: "请选择存储条件" } },
  { type: "input", prop: "openBottleExpiry", label: "开瓶后效期", span: 12, labelPosition: "right", attrs: { placeholder: "请输入开瓶后效期" } },
  { type: "input-number", prop: "expiryWarningDays", label: "效期预警阈值(天)", span: 12, labelPosition: "right", attrs: { min: 0, precision: 0, controlsPosition: "right" } },
  { type: "section", prop: "businessTitle", label: "", labelWidth: "0px" },
  { type: "input-number", prop: "stockUpperLimit", label: "库存上限", span: 12, labelPosition: "right", attrs: { min: 0, controlsPosition: "right" } },
  { type: "input-number", prop: "stockLowerLimit", label: "库存下限", span: 12, labelPosition: "right", attrs: { min: 0, controlsPosition: "right" } },
  { type: "input-number", prop: "theoreticalTestCount", label: "理论测试量", span: 12, labelPosition: "right", attrs: { min: 0, controlsPosition: "right" } }
]);
const formRules = {
  productName: [{ required: true, message: "请输入商品名称", trigger: "blur" }],
  category: [{ required: true, message: "请选择分类", trigger: "change" }],
  profession: [{ required: true, message: "请选择专业", trigger: "change" }],
  specification: [{ required: true, message: "请输入规格", trigger: "blur" }],
  packageUnit: [{ required: true, message: "请输入包装单位", trigger: "blur" }],
  conversionRatio: [{ required: true, message: "请输入换算比", trigger: "blur" }],
  manufacturer: [{ required: true, message: "请输入厂家", trigger: "blur" }],
  registrationNo: [{ required: true, message: "请输入注册证号", trigger: "blur" }],
  registrationExpiry: [{ required: true, message: "请选择注册证效期", trigger: "change" }],
  storageCondition: [{ required: true, message: "请选择存储条件", trigger: "change" }],
  openBottleExpiry: [{ required: true, message: "请输入开瓶后效期", trigger: "blur" }]
};

// 新建时清空字段，编辑时复制行数据，取消不修改原商品。
const open = (row) => {
  const emptyForm = {
    id: "", productName: "", productCode: "", shortName: "", category: "", profession: "",
    specification: "", packageUnit: "", conversionRatio: "", manufacturer: "", registrationNo: "",
    registrationExpiry: "", storageCondition: "", openBottleExpiry: "", expiryWarningDays: undefined,
    stockUpperLimit: undefined, stockLowerLimit: undefined, theoreticalTestCount: undefined, enabled: true
  };
  form.value = row ? { ...emptyForm, ...row } : emptyForm;
  visible.value = true;
};

// 校验原型标记的必填项后提交商品数据，保留现有启用状态。
const save = () => {
  formRef.value.validate((valid) => {
    if (!valid) return;
    emit("save", { ...form.value });
    visible.value = false;
  });
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" :title="form.id ? '编辑商品' : '新建商品'" width="900px" append-to-body destroy-on-close :close-on-click-modal="false">
    <div class="max-h-[65vh] overflow-y-auto pr-[12px]">
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-rules="formRules" :gutter="24" :label-width="140">
        <template #basicTitle><div class="product-section-title">基本信息</div></template>
        <template #complianceTitle><div class="product-section-title">合规性</div></template>
        <template #storageTitle><div class="product-section-title">存储</div></template>
        <template #businessTitle><div class="product-section-title">业务设置</div></template>
      </CustomForm>
    </div>
    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
      <el-button type="primary" @click="save">保存</el-button>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.product-section-title {
  width: 100%;
  padding-left: 8px;
  border-left: 3px solid var(--el-color-primary);
  font-weight: 600;
  line-height: 20px;
  color: #303133;
}
</style>
