<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 17:44:55
 * @Description: 试剂校准主页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：试剂列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="mr-auto flex gap-2 items-center">
            <searchSelectVal v-model="query.instrumentId" placeholder="请选择仪器" clearable class="!w-[240px]" :httpFn="yqsz_getTableList" :sendData="{ status: 1 }" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" @change="refreshLeft" />
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="leftRef" class="h-full" :columns="leftColumns" :highlight-current-row="true" :get-list-api="getLeftList" :pagination-is-show="true" @handleCurrentChange="handleRowClick" />
        </div>
      </div>

      <!-- 右侧：试剂和校准液配置 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[1px] border-l-[#f2f3f5] flex flex-col min-h-0">
        <el-tabs v-model="activeName" class="px-1">
          <el-tab-pane label="试剂" name="Sj" />
          <el-tab-pane label="校准液" name="Jzy" />
        </el-tabs>
        <div class="flex-1 min-h-0">
          <template v-if="selectedRow && selectedRow.itemId">
            <component :is="compMap[activeName]" :selected-id="selectedRow.itemId" :selected-row="selectedRow" :instrument-id="query.instrumentId" class="h-full" />
          </template>
          <template v-else>
            <el-empty description="请选择左侧仪器项目" />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, defineAsyncComponent, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { yqsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { sjjzy_getTableList } from "@/api/server/zk/Zkjcsjwh";
const query = reactive({ instrumentId: "" });
const leftColumns = [
  { prop: "instrumentName", label: "仪器", minWidth: 160 },
  { prop: "itemName", label: "项目名称", minWidth: 120 },
  { prop: "itemNameShort", label: "项目简称", minWidth: 120 }
];

/**
 * 获取左侧仪器项目列表
 */
const getLeftList = async (params) => {
  const res = await sjjzy_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    instrumentId: query.instrumentId || undefined
  });
  return res;
};

const leftRef = ref();
const selectedRow = ref(null);
const activeName = ref("Sj");

const handleRowClick = (row) => {
  selectedRow.value = row;
};

const refreshLeft = async (reset = false) => {
  await leftRef.value?.getList({}, reset);
  // 默认选中第一行
  if (leftRef.value?.tableData?.length > 0) {
    leftRef.value?.elTableRef?.setCurrentRow(leftRef.value?.tableData?.[0]);
    selectedRow.value = leftRef.value?.tableData?.[0];
  } else {
    selectedRow.value = null;
  }
};

const compMap = {
  Sj: defineAsyncComponent(() => import("./components/Sj.vue")),
  Jzy: defineAsyncComponent(() => import("./components/Jzy.vue"))
};

onMounted(() => {
  refreshLeft(true);
});
</script>

<style scoped lang="scss">
:deep(.el-tabs__content) {
  display: none;
}
</style>
