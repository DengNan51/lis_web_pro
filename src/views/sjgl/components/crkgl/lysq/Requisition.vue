<script setup>
import { ref } from "vue";
import { Plus } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import RequisitionFilters from "./RequisitionFilters.vue";
import RequisitionList from "./RequisitionList.vue";
import RequisitionDialog from "./RequisitionDialog.vue";
import RequisitionDetailDialog from "../lysh/RequisitionDetailDialog.vue";
import { cancelRequisition, getRequisitionPage } from "@/api/server/sjgl/reagentRequisition";

const dialogRef = ref();
const detailRef = ref();
const tableRef = ref();
const cancelling = ref(false);
const query = ref({ keyword: "", profession: "", instrumentId: "", date: "" });

// 筛选字段与接口一致，日期控件拆为开始、结束日期。
const getListApi = (params) => getRequisitionPage({
  ...params,
  keyword: query.value.keyword,
  profession: query.value.profession,
  instrumentId: query.value.instrumentId || undefined,
  startDate: query.value.date?.[0],
  endDate: query.value.date?.[1]
});

// 查询及申请成功后回到第一页，明细恢复收起。
const search = () => tableRef.value.getList(true);

// 待审批和已驳回单允许撤销，提交前再次确认。
const cancel = async (row) => {
  if (cancelling.value || (row.status != "1" && row.status != "3")) return;
  cancelling.value = true;
  try {
    try {
      await ElMessageBox.confirm(`确认撤销领用单 ${row.orderNo} 吗？`, "提示", { type: "warning" });
    } catch {
      return;
    }
    await cancelRequisition(row.id);
    ElMessage.success("撤销成功");
    search();
  } finally {
    cancelling.value = false;
  }
};
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] bg-white">
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="text-[14px] font-bold text-[#303133]">商品申领</div>
      <el-button type="primary" :icon="Plus" @click="dialogRef.open()">领用申请</el-button>
    </div>
    <RequisitionFilters v-model="query" show-instrument @search="search" />
    <RequisitionList ref="tableRef" class="flex-1" :get-list-api="getListApi">
      <template #operation="{ row }">
        <template v-if="row.status == '1' || row.status == '3'">
          <el-button link type="primary" @click="dialogRef.open(row)">修改</el-button>
          <el-button link type="danger" :disabled="cancelling" @click="cancel(row)">撤销</el-button>
        </template>
        <el-button v-else link type="primary" @click="detailRef.open(row)">查看</el-button>
      </template>
    </RequisitionList>
    <RequisitionDialog ref="dialogRef" @submit="search" />
    <RequisitionDetailDialog ref="detailRef" />
  </div>
</template>
