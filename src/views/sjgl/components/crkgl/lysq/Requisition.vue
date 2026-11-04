<script setup>
import { ref } from "vue";
import { Plus } from "@element-plus/icons-vue";
import RequisitionFilters from "../RequisitionFilters.vue";
import RequisitionList from "../RequisitionList.vue";
import RequisitionDialog from "./RequisitionDialog.vue";
import { getRequisitionPage } from "@/api/server/sjgl/reagentRequisition";

const dialogRef = ref();
const tableRef = ref();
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
        <!-- 后端没有修改、撤销接口，保留入口但不提交替代操作。 -->
        <el-button v-if="row.status == '1'" link type="primary" disabled>修改</el-button>
        <el-button v-if="row.status == '1'" link type="danger" disabled>撤销</el-button>
      </template>
    </RequisitionList>
    <RequisitionDialog ref="dialogRef" @submit="search" />
  </div>
</template>
