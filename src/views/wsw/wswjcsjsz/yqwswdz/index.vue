<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-21 13:42:53
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-28 16:38:42
 * @FilePath: \lis_web\src\views\wsw\wswjcsjsz\yqwswdz\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden p-3 gap-3">
      <div class="w-[36%] min-w-[420px] flex flex-col overflow-hidden border border-[#e5e6eb] rounded-md">
        <div class="p-2">
          <el-input v-model="query.keyword" placeholder="仪器名称/简称/编码" clearable @change="refreshLeft(true)"  class="w-[260px] ml-auto"/>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="leftRef" class="h-full" :columns="leftColumns" :get-list-api="getLeftList" :pagination-is-show="true" @row-click="handleRowClick" />
        </div>
      </div>

      <div class="h-full w-[50vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[2px] border-l-[#f2f3f5] flex flex-col min-h-0">
        <div class="flex items-center px-1 pb-3">
          <el-tabs v-model="activeName" class="flex-1">
            <el-tab-pane label="仪器微生物" name="Yqwsw" />
            <el-tab-pane label="仪器抗生素" name="Yqkss" />
            <el-tab-pane label="仪器药敏结果" name="Yqymjg" />
            <el-tab-pane label="仪器培养基" name="Yqpyj" />
          </el-tabs>
        </div>
        <div class="flex-1 min-h-0">
          <component :is="compMap[activeName]" v-if="isAdding || (selectedRow && selectedRow.id)" :left-table-item="selectedRow" :selectedId="selectedRow.id" class="h-full" />
          <div v-else class="h-full flex items-center justify-center text-[#999]">请选择左侧仪器或点击新增</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, defineAsyncComponent } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { yqwswdz_getTableList } from "@/api/server/wsw/wswjcsz/wswjcsz";

const query = reactive({ keyword: "" });
const leftColumns = [
  { prop: "tname", label: "仪器名称", minWidth: 160 },
  { prop: "code", label: "仪器编码", minWidth: 120 },
  { prop: "nameShort", label: "简称", minWidth: 120 }
];

const getLeftList = async (params) => {
  const res = await yqwswdz_getTableList({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    offset: ((params?.currentPage || 1) - 1) * (params?.pageSize || 20),
    keyword: params?.keyword || query.keyword || ""
  });
  return res;
};

const leftRef = ref();
const selectedRow = ref({});
const isAdding = ref(false);

const handleRowClick = (row) => {
  selectedRow.value = row;
  isAdding.value = false;
};

const refreshLeft = (reset = false) => leftRef.value?.getList({ keyword: query.keyword }, reset);

const handleAdd = () => {
  selectedRow.value = { id: undefined, name: "", code: "", group: "" };
  isAdding.value = true;
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前仪器及其对照配置吗？", "提示", { type: "warning" });
    // TODO: 调用删除接口
    selectedRow.value = {};
    ElMessage.success("删除成功");
    refreshLeft(true);
  } catch (e) {}
};

const activeName = ref("Yqwsw");
const compMap = {
  Yqwsw: defineAsyncComponent(() => import("./components/Yqwsw.vue")),
  Yqkss: defineAsyncComponent(() => import("./components/Yqkss.vue")),
  Yqymjg: defineAsyncComponent(() => import("./components/Yqymjg.vue")),
  Yqpyj: defineAsyncComponent(() => import("./components/Yqpyj.vue"))
};
</script>

<style scoped>
:deep(.el-tabs__content) {
  display: none;
}
</style>
