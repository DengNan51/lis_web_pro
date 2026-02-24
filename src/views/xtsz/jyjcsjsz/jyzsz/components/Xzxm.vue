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
      <!-- 删除 表格勾选的行 二次确认 -->
      <el-button type="danger" plain @click="deleteSelected">删除</el-button>
      <!-- 添加关联项目 -->
      <el-button type="primary" @click="oppenDialog_glxm">添加关联项目</el-button>
      <!-- 保存 -->
      <zy-button type="primary" @click="triggerSave">保存</zy-button>
    </div>
    <ShowTable ref="tblRef" class="flex-1" :columns="columns" :pagination-is-show="false" :get-list-api="getListApi" :is-show-selection="true" @handleSelectionChange="onSelectionChange">
      <template #defaultValue="{ row }">
        <el-input v-model="row.defaultValue" />
      </template>
      <template #printSort="{ row }">
        <el-input v-model="row.printSort" />
      </template>
    </ShowTable>
    <Dialog_glxm ref="dialogRef" :group-id="props.selectedId" :group-name="props.selectedRow?.tname" @success="tblRef?.getList({}, true)" />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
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
  { prop: "defaultValue", label: "默认值", width: 120 },
  { prop: "printSort", label: "显示打印顺序", width: 140 }
];
const selectedRows = ref([]);
const tableData = ref([]);

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = 999;
  const res = await jyzgl_getTableList({ pageNum, pageSize, keyword: params?.keyword || "", groupId: props.selectedId });
  if (res?.code === 0 || res?.code === 200) {
    const records = res?.data?.records || [];
    tableData.value = records;
    return { code: 200, data: { records, total: res?.data?.total || 0 } };
  }
  return { code: 200, data: { records: [], total: 0 } };
};

const triggerSave = async () => {
  const payload = (tableData.value || []).map((r) => ({ id: r.id, defaultValue: r.defaultValue, printSort: r.printSort }));
  if (!payload.length) return ElMessage.error("无可保存的数据");
  const res = await jyzgl_update(payload);
  if (res?.code === 0 || res?.code === 200) {
    ElMessage.success("保存成功");
    tblRef.value?.getList({}, false);
  }
};
const reset = () => {
  tblRef.value?.getList({}, true);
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
      tblRef.value?.getList({}, true);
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
  }
);
onMounted(() => {
  reset();
});
</script>

<style scoped></style>
