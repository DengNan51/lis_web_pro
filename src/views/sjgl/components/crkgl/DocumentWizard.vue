<script setup>
import { computed, ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";

const props = defineProps({
  title: { type: String, required: true },
  direction: { type: String, default: "入库" },
  types: { type: Array, required: true },
  receipt: { type: Boolean, default: false },
  reasons: { type: Array, default: () => [] }
});
const emit = defineEmits(["submit"]);
const visible = ref(false);
const step = ref(0);
const detailRef = ref();
const form = ref({});

// 入库及调整单据共用原型中的信息、商品明细和确认信息三步。
const infoConfig = computed(() => [
  { type: "select", prop: "type", label: `${props.direction}类型`, span: 12, labelPosition: "right", options: props.types.map((value) => ({ label: value, value })) },
  { type: "select", prop: "warehouse", label: `${props.direction}仓库`, span: 12, labelPosition: "right", options: ["二级", "三级", "四级"].map((value) => ({ label: value, value })) },
  { type: "input", prop: "keeper", label: "库管员", span: 12, labelPosition: "right", attrs: { placeholder: "请输入" } },
  { type: props.reasons.length ? "select" : "input", prop: "reason", label: "原因", span: 12, labelPosition: "right", hidden: props.receipt, options: props.reasons.map((value) => ({ label: value, value })) }
]);
// 只校验原型明确标星的批号、有效期和数量。
const detailRules = {
  batchNo: [{ required: true, message: "请输入批号", trigger: "blur" }],
  expiryDate: [{ required: true, message: "请选择有效期", trigger: "change" }],
  quantity: [{ required: true, message: "请输入数量", trigger: "change" }]
};
const detailConfig = [
  { type: "input", prop: "productName", label: "商品名称", span: 12, labelPosition: "right", attrs: { placeholder: "商品名称 + 批号" } },
  { type: "input", prop: "batchNo", label: "批号", span: 12, labelPosition: "right" },
  { type: "date", prop: "productionDate", label: "生成日期", span: 12, labelPosition: "right", attrs: { type: "date", valueFormat: "YYYY-MM-DD" } },
  { type: "date", prop: "expiryDate", label: "有效期", span: 12, labelPosition: "right", attrs: { type: "date", valueFormat: "YYYY-MM-DD" } },
  { type: "input-number", prop: "quantity", label: "数量", span: 12, labelPosition: "right", attrs: { min: 1, controlsPosition: "right" } }
];

// 打开时清空上次草稿，取消不影响外部列表。
const open = () => {
  form.value = { type: "", warehouse: "", keeper: "", reason: "", productName: "", batchNo: "", productionDate: "", expiryDate: "", quantity: undefined };
  step.value = 0;
  visible.value = true;
};

// 商品明细通过原型标星校验后进入确认页。
const next = () => {
  if (step.value == 0) {
    step.value = 1;
    return;
  }
  detailRef.value.validate((valid) => {
    if (valid) step.value = 2;
  });
};

// 提交普通调整单据；未定义的标签生成流程保留禁用入口。
const submit = () => {
  emit("submit", { ...form.value });
  visible.value = false;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" :title="title" width="840px" append-to-body destroy-on-close :close-on-click-modal="false">
    <el-steps :active="step" finish-status="success" align-center class="mb-[24px]">
      <el-step :title="`${direction}信息`" /><el-step title="商品明细" /><el-step title="确认信息" />
    </el-steps>
    <div class="min-h-[250px]">
      <CustomForm v-if="step == 0" :form-data="form" :form-config="infoConfig" :gutter="24" />
      <CustomForm v-if="step == 1" ref="detailRef" :form-data="form" :form-config="detailConfig" :form-rules="detailRules" :gutter="24" />
      <el-descriptions v-if="step == 2" :column="2" border>
        <el-descriptions-item :label="`${direction}类型`">{{ form.type }}</el-descriptions-item>
        <el-descriptions-item :label="`${direction}仓库`">{{ form.warehouse }}</el-descriptions-item>
        <el-descriptions-item label="库管员">{{ form.keeper }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ form.productName }}</el-descriptions-item>
        <el-descriptions-item label="批号">{{ form.batchNo }}</el-descriptions-item>
        <el-descriptions-item label="有效期">{{ form.expiryDate }}</el-descriptions-item>
        <el-descriptions-item label="数量">{{ form.quantity }}</el-descriptions-item>
        <el-descriptions-item v-if="!receipt" label="原因">{{ form.reason }}</el-descriptions-item>
      </el-descriptions>
    </div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button v-if="step > 0" @click="step--">上一步</el-button>
      <el-button v-if="step < 2" type="primary" @click="next">下一步</el-button>
      <el-button v-else-if="receipt" type="primary" disabled>提交并生成标签</el-button>
      <el-button v-else type="primary" @click="submit">提交</el-button>
    </template>
  </el-dialog>
</template>
