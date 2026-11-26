<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { useSso } from "@/stores/sso.js";
import { createTransfer, getAvailableStock, getEnabledWarehouseList, getInstrumentList } from "@/api/server/sjgl/reagentBaseData";
import TransferItemsTable from "./TransferItemsTable.vue";

const emit = defineEmits(["saved"]);
const ssoStore = useSso();
const visible = ref(false);
const saving = ref(false);
const stockLoading = ref(false);
const sourceWarehouseId = ref();
const remark = ref("");
const stocks = ref([]);
const selectedStockId = ref();
const selectedStock = ref();
const warehouses = ref([]);
const instruments = ref([]);
const details = ref([]);
let searchVersion = 0;
let nextRowKey = 0;

// 只接受最近一次且属于当前源仓库的搜索结果。
const searchStock = async (keyword) => {
  const warehouseId = sourceWarehouseId.value;
  if (!warehouseId || !visible.value) return;
  const version = ++searchVersion;
  stockLoading.value = true;
  try {
    const res = await getAvailableStock({ warehouseId, keyword });
    if (version == searchVersion && visible.value) stocks.value = res.data;
  } finally {
    if (version == searchVersion) stockLoading.value = false;
  }
};

// 切换源仓库时清空商品选择，已有明细时禁止切换。
const changeWarehouse = () => {
  stocks.value = [];
  selectedStockId.value = undefined;
  selectedStock.value = undefined;
  return searchStock("");
};

// 同一批号在多个仪器位时，显示实际移出的库存位置。
const stockLabel = (stock) => {
  const location = stock.instrumentName || "仓库内";
  return stock.productName + " / 批号 " + stock.batchNo + " / " + location + " / 可用 " + stock.quantity + stock.packageUnit;
};

// 记录选择时的库存数据，后续搜索不会改变已选商品。
const selectStock = (id) => {
  selectedStock.value = stocks.value.find((stock) => stock.id == id);
};

// 同一库存行可拆给多个目标，所有明细共用该库存的可用数量。
const addStock = () => {
  const stock = selectedStock.value;
  if (!stock) return;
  const usedQuantity = details.value
    .filter((row) => row.stockId == stock.id)
    .reduce((total, row) => total + (row.quantity || 0), 0);
  if (usedQuantity >= stock.quantity) {
    ElMessage.warning("该批次的可用数量已全部分配");
    return;
  }
  details.value.push({
    key: ++nextRowKey,
    stockId: stock.id,
    productName: stock.productName,
    batchNo: stock.batchNo,
    expiryDate: stock.expiryDate,
    sourceInstrumentId: stock.instrumentId,
    sourceInstrumentName: stock.instrumentName,
    packageUnit: stock.packageUnit,
    availableQuantity: stock.quantity,
    quantity: 1,
    targetWarehouseId: undefined,
    targetInstrumentId: undefined
  });
  selectedStockId.value = undefined;
  selectedStock.value = undefined;
};

// 每次打开创建一张空单，并刷新启用仓库、仪器。
const open = async () => {
  const version = ++searchVersion;
  sourceWarehouseId.value = undefined;
  remark.value = "";
  stocks.value = [];
  selectedStockId.value = undefined;
  selectedStock.value = undefined;
  stockLoading.value = false;
  details.value = [];
  warehouses.value = [];
  instruments.value = [];
  visible.value = true;
  const [warehouseRes, instrumentRes] = await Promise.all([getEnabledWarehouseList(), getInstrumentList({ status: 1 })]);
  if (version != searchVersion || !visible.value) return;
  warehouses.value = warehouseRes.data;
  instruments.value = instrumentRes.data;
};

// 校验整单数量和目标库位，通过后一次提交所有明细。
const submit = async () => {
  if (saving.value) return;
  if (!details.value.length) {
    ElMessage.warning("请至少添加一条移库明细");
    return;
  }
  const quantities = new Map();
  for (const [index, row] of details.value.entries()) {
    const total = (quantities.get(row.stockId) || 0) + row.quantity;
    if (!Number.isInteger(row.quantity) || row.quantity < 1 || total > row.availableQuantity) {
      ElMessage.warning("第 " + (index + 1) + " 行的移库数量无效或超过可用数量");
      return;
    }
    quantities.set(row.stockId, total);
    if (!row.targetWarehouseId) {
      ElMessage.warning("请选择第 " + (index + 1) + " 行的目标仓库");
      return;
    }
    if (row.targetWarehouseId == sourceWarehouseId.value && row.targetInstrumentId == row.sourceInstrumentId) {
      ElMessage.warning("第 " + (index + 1) + " 行的目标库位与源库位相同");
      return;
    }
  }
  saving.value = true;
  try {
    const res = await createTransfer({
      sourceWarehouseId: sourceWarehouseId.value,
      remark: remark.value,
      details: details.value.map(({ stockId, quantity, targetWarehouseId, targetInstrumentId }) =>
        ({ stockId, quantity, targetWarehouseId, targetInstrumentId }))
    });
    ElMessage.success("提交成功，移库单号：" + res.data);
    visible.value = false;
    emit("saved");
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="新建移库单" width="min(1200px, 94vw)" append-to-body destroy-on-close
    :close-on-click-modal="false" :close-on-press-escape="!saving" :show-close="!saving">
    <el-form label-position="top" :disabled="saving">
      <el-row :gutter="16">
        <el-col :span="8">
          <el-form-item label="源仓库" required>
            <el-select v-model="sourceWarehouseId" filterable :disabled="details.length > 0" placeholder="请选择源仓库" @change="changeWarehouse">
              <el-option v-for="warehouse in warehouses" :key="warehouse.id" :label="warehouse.warehouseName" :value="warehouse.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="操作人">
            <el-input :model-value="ssoStore.ssoData.data?.name" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="10">
          <el-form-item label="移库备注">
            <el-input v-model="remark" maxlength="500" show-word-limit placeholder="请输入移库备注" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="扫码/选择商品">
        <div class="flex w-full gap-[12px]">
          <el-select v-model="selectedStockId" class="flex-1" filterable remote
            :remote-method="searchStock" :loading="stockLoading" :disabled="!sourceWarehouseId"
            placeholder="扫码或输入商品名称/简称/编码/批号" @change="selectStock">
            <el-option v-for="stock in stocks" :key="stock.id" :label="stockLabel(stock)" :value="stock.id" />
          </el-select>
          <el-button type="primary" :disabled="!selectedStock" @click="addStock">添加商品</el-button>
        </div>
      </el-form-item>
      <div class="mb-[8px] font-bold">已选商品明细</div>
      <TransferItemsTable v-model="details" :warehouses="warehouses" :instruments="instruments" />
    </el-form>
    <template #footer>
      <el-button :disabled="saving" @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="saving" @click="submit">提交移库单</el-button>
    </template>
  </el-dialog>
</template>
