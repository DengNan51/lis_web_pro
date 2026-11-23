<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import { acceptStockIn } from "@/api/server/sjgl/reagentBaseData";
import { getBusinessPermissionByCode } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";

const props = defineProps({ resultOptions: { type: Array, required: true } });
const emit = defineEmits(["saved", "print"]);
const acceptanceVisible = ref(false);
const saving = ref(false);
const printEnabled = ref(false);
const paramLoading = ref(false);
const activeRow = ref({});
const details = ref([]);
const checks = ref([]);
const remark = ref("");
const inspectionItems = ["冷链温度符合 2-8℃ 要求", "合格证、说明书齐全"];
// 验收结果编码：1-验收合格
const QUALIFIED = "1";

// 任意整单质检项不合格时，全部商品拒收。
const wholeRejected = computed(() => checks.value.some((item) => item == "unqualified"));
// 整单拒收无需逐行重复选择；其余情况须完成全部商品验收。
const canConfirm = computed(() => details.value.length > 0 && inspectionItems.every((item, index) => checks.value[index]) && (wholeRejected.value || details.value.every((item) => item.acceptResult)));
// 汇总随通用质检与逐行结果实时更新。
const summary = computed(() => {
  let qualifiedCount = 0;
  let qualifiedQuantity = 0;
  let rejectedQuantity = 0;
  details.value.forEach((item) => {
    if (wholeRejected.value) {
      rejectedQuantity += item.quantity;
    } else if (item.acceptResult == QUALIFIED) {
      qualifiedCount++;
      qualifiedQuantity += item.quantity;
    } else if (item.acceptResult) {
      rejectedQuantity += item.quantity;
    }
  });
  return { qualifiedCount, qualifiedQuantity, rejectedQuantity };
});

// 验收草稿默认整单质检和逐行验收合格，关闭弹窗不会写回单据。
const open = async (row) => {
  activeRow.value = row;
  details.value = row.details.map((item) => ({ ...item, acceptResult: QUALIFIED }));
  checks.value = inspectionItems.map(() => "qualified");
  remark.value = "";
  acceptanceVisible.value = true;
  printEnabled.value = false;
  paramLoading.value = true;
  try {
    const res = await getBusinessPermissionByCode(["sjgl_001"]);
    if (res.code != 200) throw new Error("获取打印参数失败");
    printEnabled.value = String(res.data?.sjgl_001?.paramValue ?? "0") === "1";
  } catch (error) {
    acceptanceVisible.value = false;
    ElMessage.error(error?.message || "获取打印参数失败，请重试");
  } finally {
    paramLoading.value = false;
  }
};

// 只有验收合格的行计入库存；失败时保留弹窗。
const finishAcceptance = async () => {
  if (!canConfirm.value || saving.value || paramLoading.value) return;
  saving.value = true;
  try {
    await acceptStockIn({
      id: activeRow.value.id,
      coldChainQualified: checks.value[0] == "qualified",
      certificateQualified: checks.value[1] == "qualified",
      acceptRemark: remark.value,
      details: wholeRejected.value ? [] : details.value.map((item) => ({ id: item.id, acceptResult: item.acceptResult }))
    });
    ElMessage.success("验收成功");
    acceptanceVisible.value = false;
    emit("saved");
    if (printEnabled.value && summary.value.qualifiedCount) emit("print", activeRow.value.id);
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="acceptanceVisible" title="入库验收确认" width="1100px" append-to-body destroy-on-close :close-on-click-modal="false">
    <div class="max-h-[65vh] overflow-auto pr-[8px]">
      <div class="text-[#606266] mb-[20px]">单据号：{{ activeRow.orderNo }} | 供应商：{{ activeRow.supplier }}</div>
      <div class="font-bold mb-[12px]">1　整单通用质检项 <span class="font-normal text-[#f56c6c]">（有任何一项未通过，则整单拒收）</span></div>
      <div class="flex flex-col gap-[12px] mb-[20px]">
        <div v-for="(item, index) in inspectionItems" :key="item" class="flex items-center justify-between gap-[16px]">
          <span>{{ item }}</span>
          <el-radio-group v-model="checks[index]" :aria-label="item"><el-radio value="qualified">合格</el-radio><el-radio value="unqualified">不合格</el-radio></el-radio-group>
        </div>
      </div>
      <el-alert v-if="wholeRejected" title="整单通用质检未通过，本单全部商品拒收。" type="error" :closable="false" class="mb-[16px]" />
      <div class="font-bold mb-[12px]">2　商品逐行验收</div>
      <el-table :data="details" border max-height="300px" class="mb-[16px]">
        <el-table-column prop="productName" label="商品名称" min-width="220" show-overflow-tooltip />
        <el-table-column prop="batchNo" label="批号" width="130" show-overflow-tooltip />
        <el-table-column label="数量" width="100"><template #default="{ row }">{{ row.quantity }}{{ row.packageUnit }}</template></el-table-column>
        <el-table-column label="验收结果" min-width="400">
          <template #default="{ row }">
            <span v-if="wholeRejected" class="text-[#f56c6c]">整单拒收</span>
            <el-radio-group v-else v-model="row.acceptResult" :aria-label="`${row.productName} ${row.batchNo} 验收结果`"><el-radio v-for="item in props.resultOptions" :key="item.value" :value="item.value">{{ item.label }}</el-radio></el-radio-group>
          </template>
        </el-table-column>
      </el-table>
      <div class="mb-[8px]">验收备注</div>
      <el-input v-model="remark" type="textarea" placeholder="请输入验收备注" :rows="2" maxlength="500" />
      <div class="font-bold mt-[20px] mb-[12px]">验收结果汇总</div>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="合格商品数">{{ summary.qualifiedCount }}项</el-descriptions-item>
        <el-descriptions-item label="合格入库数量">{{ summary.qualifiedQuantity }}</el-descriptions-item>
        <el-descriptions-item label="拒收退回数">{{ summary.rejectedQuantity }}</el-descriptions-item>
      </el-descriptions>
    </div>
    <template #footer>
      <el-button @click="acceptanceVisible = false">取消</el-button>
      <el-button type="primary" :loading="saving || paramLoading" :disabled="!canConfirm || paramLoading" @click="finishAcceptance">{{ printEnabled ? '确认并打印标签' : '确认验收' }}</el-button>
    </template>
  </el-dialog>
</template>
