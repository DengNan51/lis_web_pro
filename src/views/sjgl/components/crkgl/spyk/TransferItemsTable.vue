<script setup>
import { getTransferInstrumentOptions } from "@/api/server/sjgl/reagentBaseData";

const details = defineModel({ type: Array, required: true });
defineProps({
  warehouses: { type: Array, required: true }
});

// 可编辑上限扣除同一库存行已分配给其他目标的数量。
const maxQuantity = (row) => {
  const otherQuantity = details.value
    .filter((item) => item.key != row.key && item.stockId == row.stockId)
    .reduce((total, item) => total + (item.quantity || 0), 0);
  return row.availableQuantity - otherQuantity;
};

// 表格内编辑与删除通过同一个明细模型更新弹窗。
const updateRow = (key, changes) => {
  details.value = details.value.map((row) => row.key == key ? { ...row, ...changes } : row);
};

// 切换目标仓库时清空已选仪器，只接受当前行最新一次查询的结果。
const changeTargetWarehouse = async ({ key, productId }, targetWarehouseId) => {
  const instrumentRequest = Symbol();
  updateRow(key, {
    targetWarehouseId,
    targetInstrumentId: undefined,
    instruments: [],
    instrumentsLoading: true,
    instrumentRequest
  });
  const changes = { instrumentsLoading: false };
  try {
    const res = await getTransferInstrumentOptions(productId);
    changes.instruments = res.data;
  } finally {
    const row = details.value.find((item) => item.key == key);
    if (row?.instrumentRequest == instrumentRequest) updateRow(key, changes);
  }
};

const removeRow = (key) => {
  details.value = details.value.filter((row) => row.key != key);
};
</script>

<template>
  <el-table :data="details" row-key="key" border max-height="360" empty-text="请添加商品">
    <el-table-column prop="productName" label="商品" min-width="160" show-overflow-tooltip />
    <el-table-column prop="batchNo" label="批号" min-width="100" show-overflow-tooltip />
    <el-table-column prop="expiryDate" label="效期" width="110" />
    <el-table-column prop="sourceInstrumentName" label="源仪器位" min-width="100" show-overflow-tooltip />
    <el-table-column label="可用数量" width="85">
      <template #default="{ row }">{{ row.availableQuantity }}{{ row.packageUnit }}</template>
    </el-table-column>
    <el-table-column label="移库数量" width="112">
      <template #default="{ row }">
        <el-input-number class="!w-full" :model-value="row.quantity" :min="1" :max="maxQuantity(row)"
          :precision="0" controls-position="right" @update:model-value="updateRow(row.key, { quantity: $event })" />
      </template>
    </el-table-column>
    <el-table-column label="目标仓库" min-width="150">
      <template #default="{ row }">
        <el-select :model-value="row.targetWarehouseId" filterable placeholder="请选择目标仓库"
          @update:model-value="changeTargetWarehouse(row, $event)">
          <el-option v-for="warehouse in warehouses" :key="warehouse.id" :label="warehouse.warehouseName" :value="warehouse.id" />
        </el-select>
      </template>
    </el-table-column>
    <el-table-column label="目标仪器位" min-width="130">
      <template #default="{ row }">
        <el-select :model-value="row.targetInstrumentId" filterable clearable :disabled="!row.targetWarehouseId"
          :loading="row.instrumentsLoading"
          placeholder="仓库内" @update:model-value="updateRow(row.key, { targetInstrumentId: $event || undefined })">
          <el-option v-for="instrument in row.instruments" :key="instrument.id" :label="instrument.tname" :value="instrument.id" />
        </el-select>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="64">
      <template #default="{ row }"><el-button link type="danger" @click="removeRow(row.key)">删除</el-button></template>
    </el-table-column>
  </el-table>
</template>
