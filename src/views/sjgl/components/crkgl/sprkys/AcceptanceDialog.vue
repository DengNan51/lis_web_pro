<script setup>
import { ref } from "vue";

const emit = defineEmits(["submit"]);
const acceptanceVisible = ref(false);
const activeRow = ref({});
const checks = ref([]);
const remark = ref("");
const rejectedAction = ref("");
const inspectionItems = ["外包装完好、无破损渗漏", "冷链温度符合 2-8℃ 要求", "合格证、说明书齐全", "注册证在效期内", "数量与入库登记一致"];

// 打开单据时重置验收草稿，取消不更改列表。
const open = (row) => {
  activeRow.value = { ...row };
  checks.value = [];
  remark.value = "";
  rejectedAction.value = "";
  acceptanceVisible.value = true;
};

// 将验收结果交回页面更新对应单据。
const finishAcceptance = (qualified) => {
  emit("submit", { id: activeRow.value.id, qualified, remark: remark.value, rejectedAction: rejectedAction.value });
  acceptanceVisible.value = false;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="acceptanceVisible" :title="`验收入库 ${activeRow.orderNo}`" width="800px" append-to-body destroy-on-close :close-on-click-modal="false">
    <el-descriptions :column="2" border class="mb-[16px]">
      <el-descriptions-item label="商品">{{ activeRow.productName }}</el-descriptions-item><el-descriptions-item label="批号">{{ activeRow.batchNo }}</el-descriptions-item>
      <el-descriptions-item label="数量">{{ activeRow.quantity }}</el-descriptions-item><el-descriptions-item label="入库单号">{{ activeRow.orderNo }}</el-descriptions-item>
      <el-descriptions-item label="仓库">{{ activeRow.warehouse }}</el-descriptions-item><el-descriptions-item label="供应商">{{ activeRow.supplier }}</el-descriptions-item>
    </el-descriptions>
    <el-checkbox-group v-model="checks" class="flex flex-col gap-[8px] mb-[16px]">
      <el-checkbox v-for="item in inspectionItems" :key="item" :value="item">{{ item }}：合格</el-checkbox>
    </el-checkbox-group>
    <el-input v-model="remark" type="textarea" placeholder="备注" :rows="2" />
    <div class="flex items-center gap-[12px] mt-[16px]"><span>不合格处理</span><el-select v-model="rejectedAction" placeholder="请选择" class="!w-[160px]"><el-option label="退货" value="退货" /><el-option label="报损" value="报损" /></el-select></div>
    <template #footer>
      <el-button @click="acceptanceVisible = false">返回</el-button>
      <el-button @click="acceptanceVisible = false">取消验收</el-button>
      <el-button type="danger" plain @click="finishAcceptance(false)">验收不合格</el-button>
      <el-button type="primary" :disabled="checks.length != inspectionItems.length" @click="finishAcceptance(true)">验收合格入库</el-button>
    </template>
  </el-dialog>
</template>
