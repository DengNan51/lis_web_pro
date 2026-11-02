<script setup>
import { computed, ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { ElMessage } from "element-plus";
import { getEnabledWarehouseList, getInstrumentList } from "@/api/server/sjgl/reagentBaseData";
import { getUserPage } from "@/api/server/xtsz/jcsjsz/yhgl";
import { getDirectOutStockBatch, saveDirectOut } from "@/api/server/sjgl/reagentAdjustment";

const emit = defineEmits(["submit"]);
const visible = ref(false);
const form = ref({});
const items = ref([]);
const warehouses = ref([]);
const users = ref([]);
const instruments = ref([]);
const availableBatches = ref([]);
const saving = ref(false);

// 切换库房清空已选批号，避免保留上一个库房的待出库内容。
const clearItems = async () => {
  items.value = [];
  availableBatches.value = [];
  const warehouseId = form.value.warehouseId;
  if (!warehouseId) return;
  const res = await getDirectOutStockBatch(warehouseId);
  if (res.code == 200 && warehouseId == form.value.warehouseId) availableBatches.value = res.data;
};

// 下拉选项使用真实仓库、人员数据，提交字段与接口一致。
const formConfig = computed(() => [
  { type: "select", prop: "outType", label: "出库方式", span: 12, labelPosition: "right", options: ["使用出库", "报损出库", "盘亏出库"].map((label, index) => ({ label, value: String(index + 1) })) },
  { type: "select", prop: "warehouseId", label: "出库库房", span: 12, labelPosition: "right", options: warehouses.value, events: { change: clearItems } },
  { type: "select", prop: "receiverId", label: "领用人", span: 12, labelPosition: "right", options: users.value, attrs: { filterable: true, clearable: true, placeholder: "不选则取当前登录人" } },
  { type: "input", prop: "deptName", label: "使用部门", span: 12, labelPosition: "right" },
  { type: "input", prop: "remark", label: "出库说明", labelPosition: "right" }
]);

// 新建时清空信息与待出库明细。
const open = async () => {
  form.value = { outType: "1", warehouseId: undefined, receiverId: undefined, deptName: "", remark: "" };
  items.value = [];
  availableBatches.value = [];
  visible.value = true;
  const [warehouseRes, userRes, instrumentRes] = await Promise.all([getEnabledWarehouseList(), getUserPage({ pageNum: 1, pageSize: 1000, status: 1 }), getInstrumentList({ status: 1 })]);
  if (warehouseRes.code == 200) warehouses.value = warehouseRes.data.map((item) => ({ label: item.warehouseName, value: item.id }));
  if (userRes.code == 200) users.value = userRes.data.records.map((item) => ({ label: item.name, value: item.id }));
  if (instrumentRes.code == 200) instruments.value = instrumentRes.data;
};

// 双击或按钮加入批号，同一批号只出现一次。
const addBatch = (row) => {
  if (items.value.some((item) => item.id == row.id)) return;
  items.value.push({ ...row, quantity: 1, instrumentId: undefined, warehouseName: warehouses.value.find((item) => item.value == form.value.warehouseId)?.label });
};

// 从本次草稿中移除批号。
const removeBatch = (row) => {
  items.value = items.value.filter((item) => item.id != row.id);
};

// 后端确认出库成功后关闭弹窗并刷新记录。
const submit = async () => {
  if (!form.value.outType || !form.value.warehouseId || !items.value.length) return;
  if (items.value.some((item) => !item.quantity || item.quantity < 0 || item.quantity > item.stockQuantity)) {
    ElMessage.warning("出库数量须大于0且不能超过现有库存");
    return;
  }
  saving.value = true;
  try {
    const res = await saveDirectOut({ ...form.value, receiverName: users.value.find((item) => item.value == form.value.receiverId)?.label, details: items.value.map((item) => ({ stockId: item.id, quantity: item.quantity, instrumentId: item.instrumentId })) });
    if (res.code != 200) return;
    ElMessage.success("出库成功");
    visible.value = false;
    emit("submit");
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="新增出库单（直接出库）" width="1200px" append-to-body destroy-on-close :close-on-click-modal="false">
    <div class="max-h-[70vh] overflow-auto pr-[8px]">
      <div class="text-[14px] font-bold mb-[12px]">填写出库信息</div>
      <CustomForm :form-data="form" :form-config="formConfig" :gutter="24" />
      <div class="text-[14px] font-bold my-[12px]">在库批号，双击加入待出库</div>
      <el-table :data="availableBatches" border height="190px" @row-dblclick="addBatch">
        <el-table-column prop="productName" label="商品名称" min-width="240" /><el-table-column prop="batchNo" label="批号" width="100" /><el-table-column prop="expiryDate" label="效期" width="120" />
        <el-table-column prop="stockQuantity" label="库存量" width="90" /><el-table-column prop="unit" label="单位" width="70" /><el-table-column prop="registrationNo" label="注册证" min-width="210" />
        <el-table-column prop="expiryDays" label="距效期天数" width="110" /><el-table-column label="操作" width="110" fixed="right"><template #default="{ row }"><el-button link type="primary" :disabled="items.some(item => item.id == row.id)" @click="addBatch(row)">加入出库</el-button></template></el-table-column>
      </el-table>
      <div class="text-[14px] font-bold my-[12px]">出库明细（填出库数量 / 单位 / 使用仪器）</div>
      <el-table :data="items" border height="210px">
        <el-table-column prop="productName" label="商品名称" min-width="230" /><el-table-column prop="batchNo" label="批号" width="100" /><el-table-column prop="stockQuantity" label="现有库存" width="100" />
        <el-table-column label="出库数量" width="145"><template #default="{ row }"><el-input-number v-model="row.quantity" :min="1" :max="row.stockQuantity" :controls="false" class="!w-full" /></template></el-table-column>
        <el-table-column prop="unit" label="单位" width="80" /><el-table-column label="使用仪器" min-width="170"><template #default="{ row }"><el-select v-model="row.instrumentId" placeholder="请选择仪器" clearable><el-option v-for="item in instruments" :key="item.id" :label="item.tname" :value="item.id" /></el-select></template></el-table-column>
        <el-table-column prop="warehouseName" label="库房" width="110" /><el-table-column label="操作" width="80" fixed="right"><template #default="{ row }"><el-button link type="danger" @click="removeBatch(row)">移除</el-button></template></el-table-column>
      </el-table>
    </div>
    <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" :loading="saving" :disabled="!items.length" @click="submit">确认出库</el-button></template>
  </el-dialog>
</template>
