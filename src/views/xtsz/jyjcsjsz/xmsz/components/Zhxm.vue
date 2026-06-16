<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-26 18:13:24
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-22 14:10:24
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\xmsz\components\Zhxm.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col">
    <div class="flex items-center gap-2 mb-2">
      <div class="mr-auto flex items-center gap-2">
        <el-button type="primary" @click="openAdd" :icon="Plus">新增</el-button>
        <el-button type="danger" plain @click="batchDelete" :disabled="!selection.length">删除</el-button>
      </div>
      <el-input v-model="query.keyword" class="w-[260px]" placeholder="请输入项目名称/编码/简称" clearable @keyup.enter.native="refresh(true)" />
    </div>
    <ShowTable ref="tblRef" :columns="columns" :is-show-selection="true" :pagination-is-show="false" :get-list-api="getListApi" @handleSelectionChange="onSelectionChange">
      <template #mergeReportFlag="{ row }">
        <el-switch v-model="row.mergeReportFlag" :active-value="1" :inactive-value="0" :before-change="() => beforeChangeMergeReport(row)" />
        <!--        {{ row.mergeReportFlag }}-->
      </template>
    </ShowTable>
    <Dialog_add_zhxm ref="dialogRef" :selectedId="props.selectedId" :selectedName="props.selectedRow?.tname" @success="refresh(true)" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed } from "vue";
import { ElMessageBox, ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_add_zhxm from "./Dialog_add_zhxm.vue";
import { xmsz_zhxm_del, xmsz_zhxm_getTableList, xmsz_zhxm_updateMergeReport } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { Plus } from "@element-plus/icons-vue";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});

const tblRef = ref(null);
const dialogRef = ref(null);
const selection = ref([]);

const query = reactive({ keyword: "" });

const columns = computed(() => [
  { prop: "code", label: "项目编码", width: 140 },
  { prop: "tname", label: "项目名称", minWidth: 180, showOverflowTooltip: true },
  { prop: "enName", label: "英文名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "nameShort", label: "快捷码", width: 120 },
  { prop: "sampleGroupName", label: "检验组", width: 120, hidden: props.selectedRow.splitFlag === 0 },
  { prop: "mergeReportFlag", label: "是否合并报告", width: 120, hidden: props.selectedRow.splitFlag === 0 }
]);
const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  // const pageSize = params?.pageSize || 10;
  const pageSize = 999;
  const keyword = query.keyword || "";
  const itemId = props.selectedId;
  const res = await xmsz_zhxm_getTableList({ pageNum, pageSize, keyword, itemId });
  return res;
};

const refresh = (reset = false) => tblRef.value?.getList({}, reset);
const onSelectionChange = (rows) => {
  selection.value = rows || [];
};

const batchDelete = async () => {
  if (!selection.value.length) return;
  try {
    await ElMessageBox.confirm(`确定删除选中的 ${selection.value.length} 条记录？`, "二次确认", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const ids = selection.value.map((r) => r.id);
    const res = await xmsz_zhxm_del({ ids });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      refresh(true);
    }
  } catch (e) {}
};
//switch 状态改变前的钩子， 返回 false 或者返回 Promise 且被 reject 则停止切换
//() => Promise<boolean> | boolean
//修改拆分项目
const beforeChangeMergeReport = (row) => {
  console.log("row", row);
  return new Promise(async (resolve, reject) => {
    try {
      await xmsz_zhxm_updateMergeReport([{ id: row.id, mergeReportFlag: row.mergeReportFlag == 1 ? 0 : 1 }]);
      ElMessage.success("修改成功");
      resolve(true);
    } catch (e) {
      reject(false);
    }
  });
};
const openAdd = () => {
  dialogRef.value?.open();
};
onMounted(() => {
  refresh(true);
});
watch(
  () => props.selectedId,
  (v) => {
    if (v) {
      refresh(true);
    }
  }
);
</script>

<style scoped></style>
