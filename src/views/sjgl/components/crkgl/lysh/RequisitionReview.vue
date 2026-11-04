<script setup>
import { ref } from "vue";
import RequisitionFilters from "../lysq/RequisitionFilters.vue";
import RequisitionList from "../lysq/RequisitionList.vue";
import RequisitionDetailDialog from "./RequisitionDetailDialog.vue";
import { getRequisitionPage } from "@/api/server/sjgl/reagentRequisition";

const tab = ref("pending");
const tableRef = ref();
const detailRef = ref();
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
        <el-button link type="primary" @click="detailRef.open(row)">{{ row.status == '1' ? '审核' : '查看' }}</el-button>
      </template>
    </RequisitionList>
    <RequisitionDetailDialog ref="detailRef" @success="search" />
  </div>
</template>

<style scoped>
/* 标签栏与筛选区的间距由父容器统一控制。 */
.review-tabs :deep(.el-tabs__header) { margin-bottom: 0; }
</style>
