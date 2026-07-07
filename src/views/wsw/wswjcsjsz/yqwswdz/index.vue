<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-21 13:42:53
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-03 14:42:08
 * @FilePath: \lis_web\src\views\wsw\wswjcsjsz\yqwswdz\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：仪器列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="ml-auto flex gap-2 items-center">
            <el-input v-model="query.keyword" placeholder="仪器名称/简称/编码" clearable @change="refreshLeft(true)" @keyup.enter="refreshLeft(true)" class="w-[200px]" />
            <!-- <el-button type="primary" @click="refreshLeft(true)">查询</el-button>
            <el-button plain @click="resetQuery">重置</el-button> -->
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="leftRef" class="h-full" :columns="leftColumns" :highlight-current-row="true" :get-list-api="getLeftList" :pagination-is-show="true" @handleCurrentChange="handleRowClick" />
        </div>
      </div>

      <!-- 右侧：仪器对照配置 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[1px] border-l-[#f2f3f5] flex flex-col min-h-0">
        <el-tabs v-model="activeName" class="px-1">
          <el-tab-pane label="仪器微生物" name="Yqwsw" />
          <el-tab-pane label="仪器抗生素" name="Yqkss" />
          <el-tab-pane label="仪器药敏结果" name="Yqymjg" />
          <el-tab-pane label="仪器培养基" name="Yqpyj" />
        </el-tabs>
        <div class="flex-1 min-h-0">
          <template v-if="isAdding || (selectedRow && selectedRow.id)">
            <component :is="compMap[activeName]" :left-table-item="selectedRow" :selectedId="selectedRow.id" class="h-full" />
          </template>
          <template v-else>
            <el-empty description="请选择左侧仪器" />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, defineAsyncComponent, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { yqwswdz_getTableList } from "@/api/server/wsw/wswjcsz/wswjcsz";

const query = reactive({ keyword: "" });
const leftColumns = [
  { prop: "tname", label: "仪器名称", minWidth: 160 },
  { prop: "code", label: "仪器编码", minWidth: 120 },
  { prop: "groupName", label: "仪器小组", minWidth: 120 }
];

const getLeftList = async (params) => {
  const res = await yqwswdz_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    keyword: params?.keyword || query.keyword || "",
    isMicrobe:1
  });
  return res;
};

const leftRef = ref();
const selectedRow = ref(null);
const isAdding = ref(false);
const activeName = ref("Yqwsw");

const handleRowClick = (row) => {
  selectedRow.value = row;
  isAdding.value = false;
};

const refreshLeft = (reset = false) => leftRef.value?.getList({ keyword: query.keyword }, reset);

const resetQuery = () => {
  query.keyword = "";
  refreshLeft(true);
};

const handleAdd = () => {
  selectedRow.value = { id: null, tname: "", code: "", groupName: "" };
  isAdding.value = true;
  activeName.value = "Yqwsw";
};

const compMap = {
  Yqwsw: defineAsyncComponent(() => import("./components/Yqwsw.vue")),
  Yqkss: defineAsyncComponent(() => import("./components/Yqkss.vue")),
  Yqymjg: defineAsyncComponent(() => import("./components/Yqymjg.vue")),
  Yqpyj: defineAsyncComponent(() => import("./components/Yqpyj.vue"))
};
onMounted(() => {
  refreshLeft(true);
});
</script>

<style scoped>
:deep(.el-tabs__content) {
  display: none;
}
</style>
