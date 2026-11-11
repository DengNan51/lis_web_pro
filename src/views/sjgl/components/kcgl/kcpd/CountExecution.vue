<script setup>
import { computed, onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage } from "element-plus";
import { countDetail, countDetailPage, countSave, countSubmit } from "@/api/server/sjgl/reagentInventory";

const props = defineProps({ order: { type: Object, required: true } });
const emit = defineEmits(["back"]);
const rows = ref([]);
const changed = ref(new Set());
const detail = ref({});
const saving = ref(false);
// 当前单据进度按后端已盘数量计算。
const progress = computed(() => detail.value.totalItemCount ? Math.round(detail.value.countedItemCount / detail.value.totalItemCount * 100) : 0);
const columns = [
  { prop: "productName", label: "商品", minWidth: 260 }, { prop: "batchNo", label: "批号", width: 100 },
  { prop: "warehouseName", label: "库位", width: 100 }, { prop: "expiryDate", label: "有效期至", minWidth: 210 },
  { prop: "packageStatus", label: "包装/质量状态", width: 150 }, { prop: "bookQuantity", label: "账面数量", width: 100 },
  { prop: "actualQuantity", label: "实际数量", width: 140 }, { prop: "differenceQuantity", label: "差异", width: 80 }
];
const tableRef = ref();

// 翻页前先保存当前页，避免已填写结果丢失。
const getListApi = async (params) => {
  if (rows.value.length && !await save()) throw new Error("盘点结果保存失败");
  const res = await countDetailPage({ countOrderId: props.order.id, pageNum: params.pageNum, pageSize: params.pageSize });
  if (res.code == 200) rows.value = res.data.records;
  return res;
};

// 只提交用户改动的行，零数量是有效盘点结果。
const save = async () => {
  const editedRows = rows.value.filter((row) => changed.value.has(row.id));
  if (editedRows.some((row) => !Number.isInteger(row.actualQuantity) || !row.packageStatus)) {
    ElMessage.warning("请填写实际数量和包装状态");
    return false;
  }
  const details = editedRows.map((row) => ({ detailId: row.id, actualQuantity: row.actualQuantity, packageStatus: row.packageStatus, remark: row.remark }));
  if (!details.length) return true;
  const res = await countSave({ countOrderId: props.order.id, details });
  if (res.code == 200) changed.value.clear();
  return res.code == 200;
};

// 返回前保存当前页已修改的结果。
const back = async () => {
  if (await save()) emit("back");
};

// 暂存后刷新单据进度，提交成功返回列表。
const saveCount = async (submit = false) => {
  saving.value = true;
  try {
    if (!await save()) return;
    if (submit) {
      const res = await countSubmit({ id: props.order.id });
      if (res.code != 200) return;
      ElMessage.success("提交成功");
      emit("back");
    } else {
      await loadDetail();
      ElMessage.success("暂存成功");
    }
  } finally {
    saving.value = false;
  }
};

// 获取最新盘点进度。
const loadDetail = async () => {
  const res = await countDetail(props.order.id);
  if (res.code == 200) detail.value = res.data;
};

// 初始化明细与进度。
const search = () => {
  tableRef.value.getList({}, true);
  loadDetail();
};

onMounted(search);
</script>

<template>
  <section class="inventory-page">
    <header class="page-header">
      <h2>盘点执行 · {{ order.countNo }}</h2>
      <div class="header-actions"><el-button :disabled="saving" @click="back">返回盘点单列表</el-button><el-button :loading="saving" @click="saveCount()">暂存</el-button><el-button type="primary" :loading="saving" @click="saveCount(true)">完成盘点并提交审核</el-button></div>
    </header>
    <div class="execution-summary"><div class="progress-box"><span>盘点进度</span><el-progress :percentage="progress" :stroke-width="12" /></div><div>应盘品项<strong>{{ detail.totalItemCount }}</strong></div><div>已盘<strong>{{ detail.countedItemCount }}</strong></div><div>差异项<strong class="danger">{{ detail.differenceItemCount }}</strong></div></div>
    <div class="page-content">
      <div class="table-area"><ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id"><template #packageStatus="{ row }"><el-select v-model="row.packageStatus" placeholder="请选择" :disabled="saving" @change="changed.add(row.id)"><el-option v-for="item in [{ value: '1', label: '正常' }, { value: '2', label: '破损' }]" :key="item.value" :label="item.label" :value="item.value" /></el-select></template><template #actualQuantity="{ row }"><el-input-number v-model="row.actualQuantity" :min="0" :precision="0" :disabled="saving" :controls="false" class="!w-[100px]" @change="changed.add(row.id)" /></template><template #differenceQuantity="{ row }"><span class="danger">{{ Number.isInteger(row.actualQuantity) ? row.actualQuantity - row.bookQuantity : row.differenceQuantity }}</span></template></ShowTable></div>
    </div>
  </section>
</template>

<style scoped>
.inventory-page { height: 100%; display: flex; flex-direction: column; gap: 8px; padding: 0 16px 8px; background: #fff; color: #303133; overflow: hidden; }
.page-header { box-sizing: border-box; height: 49px; margin: 0 -16px; padding: 8px 16px; border-bottom: 1px solid #e5e6eb; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-shrink: 0; line-height: 20px; }
.page-header h2 { margin: 0; font-size: 14px; font-weight: bold; color: #303133; line-height: 20px; }
.header-actions { display: flex; align-items: center; gap: 12px; }
.page-content { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; overflow: auto; }
.table-area { flex: 1; min-height: 220px; }
.danger { color: #f56c6c; }
.execution-summary { display: flex; align-items: center; gap: 48px; padding: 20px; background: #f5f7fa; border-radius: 6px; font-size: 14px; }
.execution-summary strong { display: block; margin-top: 12px; font-size: 26px; }
.progress-box { width: 35%; }
.progress-box > span { display: block; margin-bottom: 16px; }
</style>
