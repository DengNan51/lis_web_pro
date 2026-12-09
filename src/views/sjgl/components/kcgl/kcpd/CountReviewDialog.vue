<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import { countDifference, countAccount } from "@/api/server/sjgl/reagentInventory";

const visible = ref(false);
const emit = defineEmits(["saved"]);
const orderId = ref();
const saving = ref(false);
const details = ref([]);
const reviewColumns = [
  { prop: "batchNo", label: "批号", minWidth: 100 },
  { prop: "warehouseName", label: "库位", minWidth: 120 },
  { prop: "bookQuantity", label: "账面数", width: 90 },
  { prop: "actualQuantity", label: "实际数", width: 90 }
];

// 与入账规则一致，按差异数量的正负分别展示盘盈和盘亏。
const gainDetails = computed(() => details.value.filter((item) => item.differenceQuantity > 0));
const lossDetails = computed(() => details.value.filter((item) => item.differenceQuantity < 0));

// 读取当前盘点单的商品差异明细。
const open = async (row) => {
  const res = await countDifference(row.id);
  if (res.code != 200) return;
  orderId.value = row.id;
  details.value = res.data.details;
  visible.value = true;
};

// 确认后由后端生成单据并入账。
const save = async () => {
  saving.value = true;
  try {
    const res = await countAccount({ id: orderId.value });
    if (res.code != 200) return;
    ElMessage.success("入账成功");
    visible.value = false;
    emit("saved");
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="盘点差异审核入账" width="900px" append-to-body destroy-on-close>
    <div class="count-dialog">
      <p class="review-notice">确认入账后，系统将根据差异明细自动生成对应的出入库单据并过账，实时更新库房账面库存，操作不可逆。</p>
      <section v-for="group in [
        { type: 'gain', title: '将生成：【退库/盘盈入库单】', label: '入库数', rows: gainDetails },
        { type: 'loss', title: '将生成：【报损/盘亏出库单】', label: '出库数', rows: lossDetails }
      ]" :key="group.type" :class="['review-section', group.type]">
        <template v-if="group.rows.length">
          <h4>{{ group.title }}</h4>
          <el-table :data="group.rows" row-key="id" border max-height="240">
            <el-table-column label="商品名称/编码" min-width="180">
              <template #default="{ row }">{{ row.productName }}<br />{{ row.productCode }}</template>
            </el-table-column>
            <el-table-column v-for="column in reviewColumns" :key="column.prop" v-bind="column" />
            <el-table-column :label="group.label" width="90">
              <template #default="{ row }"><span class="review-quantity">{{ group.type == 'gain' ? '+' : '' }}{{ row.differenceQuantity }}</span></template>
            </el-table-column>
          </el-table>
        </template>
      </section>
      <p v-if="!gainDetails.length && !lossDetails.length">无盘盈或盘亏数量差异</p>
    </div>
    <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" :loading="saving" @click="save">确认生成单据并入账</el-button></template>
  </el-dialog>
</template>

<style scoped>
.count-dialog { color: #303133; }
.review-section h4 { font-size: 14px; margin: 18px 0 12px; padding: 10px 14px; }
.gain h4 { background: var(--el-color-success-light-9); }
.loss h4 { background: var(--el-color-danger-light-9); }
.gain h4, .gain .review-quantity { color: var(--el-color-success); }
.loss h4, .loss .review-quantity { color: var(--el-color-danger); }
.review-notice { margin: 0; padding: 14px; color: var(--el-color-primary); background: var(--el-color-primary-light-9); line-height: 1.8; }
</style>
