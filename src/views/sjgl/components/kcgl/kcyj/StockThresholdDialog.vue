<script setup>
import { nextTick, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage } from "element-plus";
import { alertThresholdPage, alertThresholdSave } from "@/api/server/sjgl/reagentInventory";

const visible = ref(false);
const warehouse = ref("");
const keyword = ref("");
const changed = ref(new Map());
const tableRef = ref();
const saving = ref(false);
defineProps({ warehouses: { type: Array, required: true } });
const emit = defineEmits(["saved"]);
const columns = [
  { prop: "productName", label: "商品名称", minWidth: 240 }, { prop: "productCode", label: "商品编码", minWidth: 120 },
  { prop: "batchNo", label: "批号", minWidth: 120 }, { prop: "unit", label: "单位", width: 70 },
  { prop: "specification", label: "规格", width: 90 }, { prop: "quantity", label: "当前库存", width: 90 },
  { prop: "upperLimit", label: "上限", width: 120 }, { prop: "lowerLimit", label: "下限", width: 120 }
];

// 筛选条件变更时从第一页查询，保留已修改的阈值。
const search = () => {
  tableRef.value.getList({}, true);
};

// 打开弹窗时沿用预警页面选中的仓库。
const open = async (warehouseId) => {
  warehouse.value = warehouseId;
  keyword.value = "";
  changed.value.clear();
  visible.value = true;
  await nextTick();
  search();
};

// 翻页时保留已修改的批次配置。
const getListApi = async (params) => {
  const res = await alertThresholdPage({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    warehouseIds: warehouse.value ? [warehouse.value] : [],
    keyword: keyword.value
  });
  if (res.code == 200) {
    res.data.records = res.data.records.map((row) => changed.value.has(row.stockId) ? { ...row, ...changed.value.get(row.stockId) } : row);
  }
  return res;
};

// 按库存 ID 记录用户修改，保存时仅提交变更项。
const change = (row) => {
  changed.value.set(row.stockId, { stockId: row.stockId, upperLimit: row.upperLimit, lowerLimit: row.lowerLimit });
};

// 批量保存跨页修改的上下限。
const save = async () => {
  const items = [...changed.value.values()];
  if (!items.length) return ElMessage.warning("请先修改阈值");
  // 提交前检查所有已修改批次，包括其他分页的修改。
  if (items.some(({ upperLimit, lowerLimit }) => Number.isFinite(upperLimit) && upperLimit == lowerLimit)) {
    return ElMessage.warning("库存上限和下限不能相同");
  }
  saving.value = true;
  try {
    const res = await alertThresholdSave({ items });
    if (res.code != 200) return;
    ElMessage.success("保存成功");
    visible.value = false;
    emit("saved");
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="配置商品库存上下阈值" width="1100px" append-to-body destroy-on-close>
    <div class="mb-2 flex gap-3">
      <el-select v-model="warehouse" placeholder="全部仓库" clearable class="!w-[180px]" @change="search">
        <el-option v-for="item in warehouses" :key="item.id" :label="item.warehouseName" :value="item.id" />
      </el-select>
      <el-input v-model.trim="keyword" placeholder="搜索商品名称/编码" clearable class="!w-[240px]" @change="search" @keyup.enter="$event.target.blur()" />
    </div>
    <div class="stock-settings-table"><ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="stockId"><template #upperLimit="{ row }"><el-input-number v-model="row.upperLimit" :controls="false" :min="0" :precision="0" class="!w-[90px]" @change="change(row)" /></template><template #lowerLimit="{ row }"><el-input-number v-model="row.lowerLimit" :controls="false" :min="0" :precision="0" class="!w-[90px]" @change="change(row)" /></template></ShowTable></div>
    <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" :loading="saving" @click="save">保存配置</el-button></template>
  </el-dialog>
</template>

<style scoped>
.stock-settings-table { height: 280px; }
</style>
