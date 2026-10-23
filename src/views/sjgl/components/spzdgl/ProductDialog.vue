<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { saveOrUpdateProduct } from "@/api/server/sjgl/reagentBaseData";

const props = defineProps({
  categoryOptions: { type: Array, required: true },
  professionOptions: { type: Array, required: true },
  storageOptions: { type: Array, required: true }
});
const emit = defineEmits(["saved"]);
const visible = ref(false);
const saving = ref(false);
const formRef = ref();
const form = ref({});

// 按原型的四个信息分组配置表单，分类、专业、存储条件来自后端枚举。
const formConfig = computed(() => [
  { type: "section", prop: "basicTitle", label: "", labelWidth: "0px" },
  { type: "input", prop: "productName", label: "商品名称", span: 12, labelPosition: "right", attrs: { placeholder: "请输入商品名称", maxlength: 200 } },
  { type: "input", prop: "productCode", label: "商品编码", span: 12, labelPosition: "right", attrs: { placeholder: "请输入商品编码", maxlength: 50 } },
  { type: "input", prop: "shortName", label: "简称", span: 12, labelPosition: "right", attrs: { placeholder: "请输入简称", maxlength: 50 } },
  { type: "select", prop: "category", label: "分类", span: 12, labelPosition: "right", options: props.categoryOptions, attrs: { placeholder: "请选择分类" } },
  { type: "select", prop: "profession", label: "专业", span: 12, labelPosition: "right", options: props.professionOptions, attrs: { placeholder: "请选择专业" } },
  { type: "input", prop: "specification", label: "规格", span: 12, labelPosition: "right", attrs: { placeholder: "如 200人份/盒", maxlength: 100 } },
  { type: "input", prop: "packageUnit", label: "包装单位", span: 12, labelPosition: "right", attrs: { placeholder: "如 盒", maxlength: 20 } },
  { type: "input", prop: "conversionRatio", label: "换算比", span: 12, labelPosition: "right", attrs: { placeholder: "如 1:200", maxlength: 50 } },
  { type: "section", prop: "complianceTitle", label: "", labelWidth: "0px" },
  { type: "input", prop: "manufacturer", label: "生产厂家", span: 12, labelPosition: "right", attrs: { placeholder: "请输入生产厂家", maxlength: 200 } },
  { type: "input", prop: "supplier", label: "供应商", span: 12, labelPosition: "right", attrs: { placeholder: "请输入供应商", maxlength: 200 } },
  { type: "input", prop: "registrationNo", label: "注册证号", span: 12, labelPosition: "right", attrs: { placeholder: "请输入注册证号", maxlength: 100 } },
  { type: "date", prop: "registrationExpiry", label: "注册证效期", span: 12, labelPosition: "right", attrs: { type: "date", valueFormat: "YYYY-MM-DD", placeholder: "请选择注册证效期" } },
  { type: "section", prop: "storageTitle", label: "", labelWidth: "0px" },
  { type: "select", prop: "storageCondition", label: "存储条件", span: 12, labelPosition: "right", options: props.storageOptions, attrs: { placeholder: "请选择存储条件" } },
  { type: "input", prop: "openBottleExpiry", label: "开瓶后效期", span: 12, labelPosition: "right", attrs: { placeholder: "如 28天", maxlength: 50 } },
  { type: "input-number", prop: "expiryWarningDays", label: "效期预警阈值(天)", span: 12, labelPosition: "right", attrs: { min: 0, precision: 0, controlsPosition: "right" } },
  { type: "section", prop: "businessTitle", label: "", labelWidth: "0px" },
  { type: "input-number", prop: "stockUpperLimit", label: "库存上限", span: 12, labelPosition: "right", attrs: { min: 0, precision: 0, controlsPosition: "right" } },
  { type: "input-number", prop: "stockLowerLimit", label: "库存下限", span: 12, labelPosition: "right", attrs: { min: 0, precision: 0, controlsPosition: "right" } },
  { type: "input-number", prop: "theoreticalTestCount", label: "理论测试量", span: 12, labelPosition: "right", attrs: { min: 0, precision: 0, controlsPosition: "right" } }
]);
const formRules = {
  productName: [{ required: true, message: "请输入商品名称", trigger: "blur" }],
  productCode: [{ required: true, message: "请输入商品编码", trigger: "blur" }],
  category: [{ required: true, message: "请选择分类", trigger: "change" }],
  profession: [{ required: true, message: "请选择专业", trigger: "change" }],
  specification: [{ required: true, message: "请输入规格", trigger: "blur" }],
  packageUnit: [{ required: true, message: "请输入包装单位", trigger: "blur" }],
  conversionRatio: [{ required: true, message: "请输入换算比", trigger: "blur" }],
  manufacturer: [{ required: true, message: "请输入生产厂家", trigger: "blur" }],
  registrationNo: [{ required: true, message: "请输入注册证号", trigger: "blur" }],
  registrationExpiry: [{ required: true, message: "请选择注册证效期", trigger: "change" }],
  storageCondition: [{ required: true, message: "请选择存储条件", trigger: "change" }],
  openBottleExpiry: [{ required: true, message: "请输入开瓶后效期", trigger: "blur" }]
};

const emptyForm = () => ({
  id: undefined, productName: "", productCode: "", shortName: "", category: "", profession: "",
  specification: "", packageUnit: "", conversionRatio: "", manufacturer: "", supplier: "", registrationNo: "",
  registrationExpiry: "", storageCondition: "", openBottleExpiry: "", expiryWarningDays: undefined,
  stockUpperLimit: undefined, stockLowerLimit: undefined, theoreticalTestCount: undefined
});

// 新建时默认带上左侧目录选中的分类和专业，编辑时复制行数据，取消不修改原商品。
const open = (row, defaults = {}) => {
  if (row) {
    const data = emptyForm();
    Object.keys(data).forEach((key) => {
      data[key] = row[key] ?? data[key];
    });
    form.value = data;
  } else {
    form.value = { ...emptyForm(), category: defaults.category || "", profession: defaults.profession || "" };
  }
  visible.value = true;
};

// 校验必填项后提交，编码唯一性由后端校验，保存失败时保留弹窗。
const save = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    if (form.value.stockUpperLimit != null && form.value.stockLowerLimit != null && form.value.stockLowerLimit > form.value.stockUpperLimit) {
      ElMessage.warning("库存下限不能大于库存上限");
      return;
    }
    saving.value = true;
    try {
      await saveOrUpdateProduct({ ...form.value });
      ElMessage.success("保存成功");
      visible.value = false;
      emit("saved");
    } finally {
      saving.value = false;
    }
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
      <el-button type="primary" :loading="saving" @click="save">保存</el-button>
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
