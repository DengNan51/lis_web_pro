<script setup>
import { computed, ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { ElMessage } from "element-plus";

const emit = defineEmits(["submit"]);
const visible = ref(false);
const form = ref({});
const items = ref([]);

// 切换库房清空已选批号，避免保留上一个库房的待出库内容。
const clearItems = () => {
  items.value = [];
};

const formConfig = [
  { type: "select", prop: "type", label: "出库方式", span: 12, labelPosition: "right", options: ["使用出库", "报损出库", "盘亏出库"].map((value) => ({ label: value, value })) },
  { type: "select", prop: "warehouse", label: "出库库房", span: 12, labelPosition: "right", options: ["二级库房", "三级库房"].map((value) => ({ label: value, value })), events: { change: clearItems } },
  { type: "select", prop: "applicant", label: "领用人", span: 12, labelPosition: "right", options: ["测试1", "测试2", "测试3"].map((value) => ({ label: value, value })) },
  { type: "select", prop: "group", label: "使用部门", span: 12, labelPosition: "right", options: ["专业组1", "专业组2"].map((value) => ({ label: value, value })) },
  { type: "input", prop: "remark", label: "出库说明", labelPosition: "right" }
];
// 原型提供两个在库批号，示例未按库房拆分，不推断实际归属。
const batches = [
  { id: "1", productName: "C反应蛋白测定试剂盒", batchNo: "250120", expiryDate: "2026-11-18", stock: 20, unit: "盒", registrationNo: "国械注准20243401299", batchStatus: "临期20天" },
  { id: "2", productName: "谷丙转氨酶测定试剂盒", batchNo: "250315", expiryDate: "2026-12-20", stock: 20, unit: "盒", registrationNo: "国械注准20243400477", batchStatus: "正常" }
];

// 选定库房后展示原型的批号选择区域，不生成跨库房库存变化。
const availableBatches = computed(() => form.value.warehouse ? batches : []);

// 新建时清空信息与待出库明细。
const open = () => {
  form.value = { type: "使用出库", warehouse: "", applicant: "", group: "", remark: "" };
  items.value = [];
  visible.value = true;
};

// 双击或按钮加入批号，同一批号只出现一次。
const addBatch = (row) => {
  if (items.value.some((item) => item.id == row.id)) return;
  items.value.push({ ...row, quantity: 1, instrument: "", warehouse: form.value.warehouse });
};

// 从本次草稿中移除批号，不改变在库示例。
const removeBatch = (row) => {
  items.value = items.value.filter((item) => item.id != row.id);
};

// 检查数量后提交本地记录，不操作后台库存。
const submit = () => {
  if (items.value.some((item) => !item.quantity || item.quantity > item.stock)) {
    ElMessage.warning("出库数量须大于0且不能超过现有库存");
    return;
  }
  emit("submit", { ...form.value, items: items.value.map((item) => ({ ...item })) });
  visible.value = false;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="新增出库单（直接出库）" width="90%" append-to-body destroy-on-close :close-on-click-modal="false">
    <div class="max-h-[70vh] overflow-auto pr-[8px]">
      <div class="text-[14px] font-bold mb-[12px]">填写出库信息</div>
      <CustomForm :form-data="form" :form-config="formConfig" :gutter="24" />
      <div class="text-[14px] font-bold my-[12px]">{{ form.warehouse }} 在库批号，双击加入待出库</div>
      <el-table :data="availableBatches" border height="190px" @row-dblclick="addBatch">
        <el-table-column prop="productName" label="商品名称" min-width="240" /><el-table-column prop="batchNo" label="批号" width="100" /><el-table-column prop="expiryDate" label="效期" width="120" />
        <el-table-column prop="stock" label="库存量" width="90" /><el-table-column prop="unit" label="单位" width="70" /><el-table-column prop="registrationNo" label="注册证" min-width="210" />
        <el-table-column prop="batchStatus" label="批号状态" width="110" /><el-table-column label="操作" width="110" fixed="right"><template #default="{ row }"><el-button link type="primary" :disabled="items.some(item => item.id == row.id)" @click="addBatch(row)">加入出库</el-button></template></el-table-column>
      </el-table>
      <div class="text-[14px] font-bold my-[12px]">出库明细（填出库数量 / 单位 / 使用仪器）</div>
      <el-table :data="items" border height="210px">
        <el-table-column prop="productName" label="商品名称" min-width="230" /><el-table-column prop="batchNo" label="批号" width="100" /><el-table-column prop="stock" label="现有库存" width="100" />
        <el-table-column label="出库数量" width="145"><template #default="{ row }"><el-input-number v-model="row.quantity" :min="1" :max="row.stock" :controls="false" class="!w-full" /></template></el-table-column>
        <el-table-column prop="unit" label="单位" width="80" /><el-table-column label="使用仪器" min-width="170"><template #default="{ row }"><el-select v-model="row.instrument" placeholder="请选择仪器"><el-option v-for="item in ['仪器名称1', '仪器名称2', '仪器名称3', '仪器名称4']" :key="item" :label="item" :value="item" /></el-select></template></el-table-column>
        <el-table-column prop="warehouse" label="库房" width="110" /><el-table-column label="操作" width="80" fixed="right"><template #default="{ row }"><el-button link type="danger" @click="removeBatch(row)">移除</el-button></template></el-table-column>
      </el-table>
    </div>
    <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" :disabled="!items.length" @click="submit">确认出库</el-button></template>
  </el-dialog>
</template>
