<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-18 09:23:40
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-09 13:48:46
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\jyzsz\components\Xzxm.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col">
    <div class="flex justify-end items-center mb-2">
      <!-- 勾选后整体上移 -->
      <el-button plain :disabled="!selectedRows.length" @click="moveSelectedRows('up')">上移</el-button>
      <!-- 勾选后整体下移 -->
      <el-button plain :disabled="!selectedRows.length" @click="moveSelectedRows('down')">下移</el-button>
      <!-- 删除 表格勾选的行 二次确认 -->
      <el-button type="danger" plain @click="deleteSelected">删除</el-button>
      <!-- 添加关联项目 -->
      <el-button type="primary" @click="oppenDialog_glxm">添加关联项目</el-button>
      <!-- 保存 -->
      <zy-button type="primary" @click="triggerSave">保存</zy-button>
    </div>
    <ShowTable ref="tblRef" class="flex-1" :columns="columns" :pagination-is-show="false" :data="tableData" :is-show-selection="true" :index-type="false" row-key="id" :reserve-selection="true" @handleSelectionChange="onSelectionChange">
      <template #defaultValue="{ row }">
        <el-input v-model="row.defaultValue" />
      </template>
    </ShowTable>
    <Dialog_glxm ref="dialogRef" :group-id="props.selectedId" :group-name="props.selectedRow?.tname" @success="reset" />
  </div>
</template>

<script setup>
import { nextTick, ref, watch } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_glxm from "./Dialog_glxm.vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { jyzgl_del, jyzgl_getTableList, jyzgl_update } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});
const emits = defineEmits(["save"]);

const tblRef = ref();
const dialogRef = ref();
const columns = [
  { prop: "itemCode", label: "项目编码", width: 120 },
  { prop: "itemName", label: "项目名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "itemEnName", label: "英文名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "defaultValue", label: "默认值", width: 120 }
  // { prop: "printSort", label: "拖拽排序", width: 120 }
];
const selectedRows = ref([]);
const tableData = ref([]);

// 按打印顺序整理列表，保证展示顺序与保存顺序一致
const normalizeTableData = (list = []) => {
  const sortedList = [...list].sort((a, b) => {
    const sortA = Number(a.printSort) || 0;
    const sortB = Number(b.printSort) || 0;
    return sortA - sortB;
  });
  tableData.value = sortedList;
  syncPrintSort();
};

// 查询列表数据，页面内自己维护数据源，保证移动后界面立即刷新
const fetchTableData = async () => {
  const res = await jyzgl_getTableList({ pageNum: 1, pageSize: 999, keyword: "", groupId: props.selectedId });
  if (res?.code === 0 || res?.code === 200) {
    const records = res?.data?.records || [];
    normalizeTableData(records);
    return;
  }
  tableData.value = [];
};

// 同步 printSort，保证保存时顺序和界面一致
const syncPrintSort = () => {
  tableData.value.forEach((item, index) => {
    item.printSort = index + 1;
  });
};

// 移动后按 id 恢复勾选，保证用户连续操作
const restoreSelection = async (selectedIds = []) => {
  await nextTick();
  const selectedIdMap = new Set(selectedIds);
  tblRef.value?.elTableRef?.clearSelection?.();
  tableData.value.forEach((item) => {
    if (selectedIdMap.has(item.id)) {
      tblRef.value?.elTableRef?.toggleRowSelection(item, true);
    }
  });
};

// 勾选多行后按块上移或下移，只调整前端顺序，保存时再提交
const moveSelectedRows = (direction) => {
  if (!selectedRows.value.length) return ElMessage.error(`请勾选要${direction == "up" ? "上移" : "下移"}的数据！`);
  const selectedIds = selectedRows.value.map((item) => item.id);
  const idMap = new Set(selectedRows.value.map((item) => item.id));
  const list = [...tableData.value];
  if (direction == "up") {
    for (let i = 1; i < list.length; i++) {
      if (idMap.has(list[i].id) && !idMap.has(list[i - 1].id)) {
        [list[i - 1], list[i]] = [list[i], list[i - 1]];
      }
    }
  } else {
    for (let i = list.length - 2; i >= 0; i--) {
      if (idMap.has(list[i].id) && !idMap.has(list[i + 1].id)) {
        [list[i], list[i + 1]] = [list[i + 1], list[i]];
      }
    }
  }
  tableData.value = list;
  syncPrintSort();
  restoreSelection(selectedIds);
};

// 保存当前调整后的排序和默认值
const triggerSave = async () => {
  const payload = (tableData.value || []).map((r) => ({ id: r.id, defaultValue: r.defaultValue, printSort: r.printSort }));
  if (!payload.length) return ElMessage.error("无可保存的数据");
  const res = await jyzgl_update(payload);
  if (res?.code === 0 || res?.code === 200) {
    ElMessage.success("保存成功");
    reset();
  }
};
const reset = () => {
  selectedRows.value = [];
  restoreSelection();
  fetchTableData();
};
const onSelectionChange = (rows) => {
  selectedRows.value = rows;
};
// 删除 表格勾选的行 二次确认
const deleteSelected = async () => {
  if (!selectedRows.value.length) return ElMessage.error("请勾选要删除的数据！");
  try {
    await ElMessageBox.confirm("确认删除选中的数据？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const ids = selectedRows.value.map((r) => r.id);
    const res = await jyzgl_del({ ids });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      reset();
    }
  } catch (e) {}
};
const oppenDialog_glxm = () => {
  dialogRef.value.open();
};

watch(
  () => props.selectedId,
  (v) => {
    if (v) {
      reset();
    }
  },
  { immediate: true }
);
</script>

<style scoped></style>
