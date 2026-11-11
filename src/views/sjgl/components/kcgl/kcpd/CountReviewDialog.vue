<script setup>
import { ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage } from "element-plus";
import { countAccountPreview, countAccount } from "@/api/server/sjgl/reagentInventory";

const visible = ref(false);
const emit = defineEmits(["saved"]);
const orderId = ref();
const saving = ref(false);
const preview = ref({});
const reviewColumns = [
  { prop: "warehouseName", label: "仓库", minWidth: 180 },
  { prop: "orderTypeName", label: "单据类型", minWidth: 160 },
  { prop: "itemCount", label: "品项数", width: 100 },
  { prop: "totalQuantity", label: "数量", width: 100 }
];

// 后端入账预览按仓库及单据类型汇总，不伪造商品明细。
const open = async (row) => {
  const res = await countAccountPreview(row.id);
  if (res.code != 200) return;
  orderId.value = row.id;
  preview.value = res.data;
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
      <h4>盘盈 {{ preview.gainItemCount }} 项 / {{ preview.gainQuantity }}；盘亏 {{ preview.lossItemCount }} 项 / {{ preview.lossQuantity }}</h4>
      <div class="review-table"><ShowTable :columns="reviewColumns" :data="preview.items" :index-type="false" :pagination-is-show="false" /></div>
    </div>
    <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" :loading="saving" @click="save">确认生成单据并入账</el-button></template>
  </el-dialog>
</template>

<style scoped>
.count-dialog { color: #303133; }
.count-dialog h4 { font-size: 14px; margin: 18px 0 12px; }
.review-table { height: 120px; }
.review-notice { margin: 0; padding: 14px; color: #b88230; background: #fdf6ec; border: 1px solid #faecd8; line-height: 1.8; }
</style>
