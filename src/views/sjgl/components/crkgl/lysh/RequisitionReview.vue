<script setup>
import { ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import RequisitionFilters from "../lysq/RequisitionFilters.vue";
import RequisitionList from "../lysq/RequisitionList.vue";
import RequisitionDetailDialog from "./RequisitionDetailDialog.vue";
import { getRequisitionPage, reopenRequisition, reviewRequisition } from "@/api/server/sjgl/reagentRequisition";

const tab = ref("pending");
const tableRef = ref();
const detailRef = ref();
const acting = ref(false);
const query = ref({ keyword: "", profession: "", date: "" });

// 待审核限定待审批状态，全部申领列表使用相同筛选条件。
const getListApi = (params) => getRequisitionPage({
  ...params,
  keyword: query.value.keyword,
  profession: query.value.profession,
  startDate: query.value.date?.[0],
  endDate: query.value.date?.[1],
  status: tab.value == "pending" ? "1" : undefined
});

// 切换列表或完成审核后重置分页。
const search = () => tableRef.value.getList(true);

// 行内直接驳回：弹窗填写必填驳回原因。
const rejectRow = async (row) => {
  if (acting.value || row.status != "1") return;
  let remark = "";
  try {
    const res = await ElMessageBox.prompt("请输入驳回原因", `驳回领用单 ${row.orderNo}`, {
      confirmButtonText: "确认驳回",
      cancelButtonText: "取消",
      inputType: "textarea",
      inputPlaceholder: "请填写驳回原因（必填）",
      inputValidator: (val) => (val && val.trim() ? true : "请填写驳回原因")
    });
    remark = res.value.trim();
  } catch {
    return;
  }
  acting.value = true;
  try {
    await reviewRequisition({ ids: [row.id], approved: false, remark });
    ElMessage.success("已驳回");
    search();
  } finally {
    acting.value = false;
  }
};

// 已审核未出库单据支持取消审核（二次确认），退回待审核状态。
const cancelReview = async (row) => {
  if (acting.value || row.status != "2") return;
  try {
    await ElMessageBox.confirm(`确认取消审核领用单 ${row.orderNo} 吗？取消后将退回待审核状态。`, "取消审核确认", {
      confirmButtonText: "确认取消审核",
      cancelButtonText: "取消",
      type: "warning"
    });
  } catch {
    return;
  }
  acting.value = true;
  try {
    await reopenRequisition(row.id);
    ElMessage.success("已取消审核，单据已退回待审核");
    search();
  } finally {
    acting.value = false;
  }
};
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] bg-white">
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="text-[14px] font-bold text-[#303133]">领用审批</div>
    </div>
    <el-tabs v-model="tab" class="review-tabs shrink-0 px-[16px]" @tab-change="search">
      <el-tab-pane label="待审核列表" name="pending" />
      <el-tab-pane label="全部申领列表" name="all" />
    </el-tabs>
    <RequisitionFilters v-model="query" @search="search" />
    <RequisitionList ref="tableRef" class="flex-1" :get-list-api="getListApi">
      <template #operation="{ row }">
        <template v-if="row.status == '1'">
          <el-button link type="primary" :disabled="acting" @click="detailRef.open(row)">审核</el-button>
          <el-button link type="danger" :disabled="acting" @click="rejectRow(row)">驳回</el-button>
        </template>
        <template v-else-if="row.status == '2'">
          <el-button link type="warning" :disabled="acting" @click="cancelReview(row)">取消审核</el-button>
          <el-button link type="primary" :disabled="acting" @click="detailRef.open(row)">查看</el-button>
        </template>
        <el-button v-else link type="primary" @click="detailRef.open(row)">查看</el-button>
      </template>
    </RequisitionList>
    <RequisitionDetailDialog ref="detailRef" @success="search" />
  </div>
</template>

<style scoped>
/* 标签栏与筛选区的间距由父容器统一控制。 */
.review-tabs :deep(.el-tabs__header) { margin-bottom: 0; }
</style>
