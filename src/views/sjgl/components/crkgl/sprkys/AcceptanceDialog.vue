<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { acceptStockIn } from "@/api/server/sjgl/reagentBaseData";

defineProps({ rejectActionOptions: { type: Array, required: true } });
const emit = defineEmits(["saved"]);
const accepting = ref(false);
const acceptanceVisible = ref(false);
const activeRow = ref({});
const checks = ref([]);
const remark = ref("");
const rejectedAction = ref("");
// 新增策略选择仅展示界面，不向既有验收接口猜测提交字段。
const barcodeStrategy = ref("batch");
const inspectionItems = ["外包装完好、无破损渗漏", "冷链温度符合 2-8℃ 要求", "合格证、说明书齐全", "注册证在效期内", "数量与入库登记一致"];

// 打开单据时重置验收草稿，取消不更改列表。
const open = (row) => {
  activeRow.value = { ...row };
  checks.value = [];
  remark.value = "";
  rejectedAction.value = "";
  barcodeStrategy.value = "batch";
  acceptanceVisible.value = true;
};

// 合格计入库存，不合格必须选择处理方式；成功后关闭并刷新页面。
const finishAcceptance = async (qualified) => {
  if (!qualified && !rejectedAction.value) {
    ElMessage.warning("请选择不合格处理方式");
    return;
  }
  accepting.value = true;
  try {
    await acceptStockIn({ id: activeRow.value.id, qualified, acceptItems: checks.value, acceptRemark: remark.value, rejectAction: qualified ? undefined : rejectedAction.value });
    ElMessage.success(qualified ? "验收合格，已计入库存" : "已记录验收不合格");
    acceptanceVisible.value = false;
    emit("saved");
  } finally {
    accepting.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="acceptanceVisible" :title="`验收入库 ${activeRow.orderNo}`" width="800px" append-to-body destroy-on-close :close-on-click-modal="false">
    <el-descriptions :column="2" border class="mb-[16px]">
      <el-descriptions-item label="商品">{{ activeRow.productName }}</el-descriptions-item><el-descriptions-item label="批号">{{ activeRow.batchNo }}</el-descriptions-item>
      <el-descriptions-item label="数量">{{ activeRow.quantity }}{{ activeRow.packageUnit }}</el-descriptions-item><el-descriptions-item label="入库单号">{{ activeRow.orderNo }}</el-descriptions-item>
      <el-descriptions-item label="仓库">{{ activeRow.warehouseName }}</el-descriptions-item><el-descriptions-item label="供应商">{{ activeRow.supplier }}</el-descriptions-item>
    </el-descriptions>
    <el-checkbox-group v-model="checks" class="flex flex-col gap-[8px] mb-[16px]">
      <el-checkbox v-for="item in inspectionItems" :key="item" :value="item">{{ item }}：合格</el-checkbox>
    </el-checkbox-group>
    <el-input v-model="remark" type="textarea" placeholder="备注" :rows="2" maxlength="500" />
    <div class="flex items-center gap-[16px] mt-[16px]">
      <span>条码策略：</span>
      <el-radio-group v-model="barcodeStrategy" aria-label="条码策略">
        <el-radio value="batch">批条码（整批入库）</el-radio>
        <el-radio value="box">盒条码（一盒一码）</el-radio>
      </el-radio-group>
    </div>
    <div class="flex items-center gap-[12px] mt-[16px]"><span>不合格处理</span><el-select v-model="rejectedAction" placeholder="请选择" class="!w-[160px]"><el-option v-for="item in rejectActionOptions" :key="item.value" :label="item.label" :value="item.value" /></el-select></div>
    <template #footer>
      <el-button @click="acceptanceVisible = false">返回</el-button>
      <el-button @click="acceptanceVisible = false">取消验收</el-button>
      <el-button type="danger" plain :loading="accepting" @click="finishAcceptance(false)">验收不合格</el-button>
      <el-button type="primary" :loading="accepting" :disabled="checks.length != inspectionItems.length" @click="finishAcceptance(true)">验收合格入库</el-button>
    </template>
  </el-dialog>
</template>
