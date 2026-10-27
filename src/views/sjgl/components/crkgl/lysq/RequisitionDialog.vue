<script setup>
import { ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";

const emit = defineEmits(["submit"]);
const visible = ref(false);
const mode = ref("product");
const form = ref({});
const productKeyword = ref("");
const items = ref([]);
const formConfig = [
  { type: "input", prop: "applicant", label: "申领人", span: 12, labelPosition: "right" },
  { type: "select", prop: "group", label: "专业组", span: 12, labelPosition: "right", options: ["生化组", "免疫组", "临检组"].map((value) => ({ label: value, value })) },
  { type: "input", prop: "purpose", label: "用途", labelPosition: "right" }
];

// 保留原型明确的商品示例，不推断套餐商品组成。
const open = (row) => {
  form.value = { applicant: "", group: "", purpose: "", packageName: "" };
  mode.value = "product";
  productKeyword.value = "";
  items.value = row ? [{ productName: row.productName, productCode: "", expiryDate: "", availableQuantity: undefined, unit: "", quantity: undefined, instrument: "" }]
    : [{ productName: "甲胎蛋白测定试剂盒", productCode: "SJ-IMM-0012", expiryDate: "", availableQuantity: 10, unit: "盒", quantity: 0, instrument: "" }];
  visible.value = true;
};

// 仅按商品申领提交已填写的本地明细，套餐展开按确认范围保留入口。
const submit = () => {
  emit("submit", { ...form.value, items: items.value.map((item) => ({ ...item })) });
  visible.value = false;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="新建领用申请" width="1200px" append-to-body destroy-on-close :close-on-click-modal="false">
    <CustomForm :form-data="form" :form-config="formConfig" :gutter="24" />
    <el-tabs v-model="mode">
      <el-tab-pane label="按商品申领" name="product" />
      <el-tab-pane label="按套餐申领" name="package" />
    </el-tabs>
    <el-input v-if="mode == 'product'" v-model="productKeyword" placeholder="扫码/选择商品" class="mb-[16px]" />
    <el-select v-else v-model="form.packageName" placeholder="请选择项目套餐" class="mb-[16px] !w-[300px]">
      <el-option v-for="item in ['乙肝两对半', '肾功三项', '甲功五项']" :key="item" :label="item" :value="item" />
    </el-select>
    <div class="text-[14px] font-bold mb-[8px]">申领明细（{{ mode == 'product' ? items.length : 0 }}）</div>
    <el-table :data="mode == 'product' ? items : []" border height="260px">
      <el-table-column prop="productName" label="商品名称" min-width="210" />
      <el-table-column prop="productCode" label="商品编码" min-width="140" />
      <el-table-column prop="expiryDate" label="有效期" min-width="120" />
      <el-table-column prop="availableQuantity" label="实时可用库存" width="120" />
      <el-table-column label="申领数量" width="150"><template #default="{ row }"><el-input-number v-model="row.quantity" :min="0" :controls="false" class="!w-full" /></template></el-table-column>
      <el-table-column prop="unit" label="单位" width="70" />
      <el-table-column label="申领仪器" min-width="150"><template #default="{ row }"><el-select v-model="row.instrument" placeholder="请选择仪器"><el-option v-for="item in ['1', '2', '3', '4']" :key="item" :label="item" :value="item" /></el-select></template></el-table-column>
    </el-table>
    <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" :disabled="mode == 'package' || !items.length || items.some(item => !item.quantity)" @click="submit">提交申领单</el-button></template>
  </el-dialog>
</template>
