<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-21 13:49:05
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-28 14:45:19
 * @FilePath: \lis_web\src\views\wsw\wswjcsjsz\yqwswdz\components\Yqkss.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden min-h-0">
    <div class="flex items-center justify-between pb-2">
      <el-input v-model="query.keyword" placeholder="请输入抗生素名称/英文名/简称" clearable @change="refresh(true)" class="w-[360px]" />
      <div class="flex gap-2">
        <el-button type="danger" plain @click="onDelete">删除</el-button>
        <el-button type="primary" @click="onRelate">关联抗生素</el-button>
        <el-button type="primary" @click="onSave">保存</el-button>
      </div>
    </div>
    <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md overflow-hidden">
      <ShowTable ref="tableRef" class="h-full" :columns="columns" :get-list-api="getList" :pagination-is-show="true" :is-show-selection="true" @handleSelectionChange="onSelectionChange">
        <template #expType="{ row }">
          <el-select v-model="row.expType" size="small" class="w-full" placeholder="请选择">
            <el-option v-for="s in selectOptions.sylxOptions" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </template>
        <template #tsort="{ row }"><el-input v-model="row.tsort" size="small" /></template>
        <template #instrumentCode="{ row }"><el-input v-model="row.instrumentCode" size="small" /></template>
      </ShowTable>
    </div>
    <Dialog_glkss ref="dialogRef" :selectedId="props.selectedId" :selectedName="props.leftTableItem.tname" @success="refresh(true)" />
  </div>
</template>

<script setup>
import { reactive, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_glkss from "./Dialog_glkss.vue";
import { yqwswdz_yqkss_getTableList, yqwswdz_yqkss_del_gl, yqwswdz_yqkss_update } from "@/api/server/wsw/wswjcsz/wswjcsz";

const props = defineProps({
  leftTableItem: { type: Object, default: () => ({}) },
  selectedId: { type: [String, Number], default: "" }
});

const query = reactive({ keyword: "" });
const dialogRef = ref();
const columns = [
  { prop: "tname", label: "抗生素名称", minWidth: 160 },
  { prop: "enName", label: "英文名称", minWidth: 160 },
  { prop: "nameShort", label: "简称", minWidth: 100 },
  { prop: "tsort", label: "显示顺序", width: 120 },
  { prop: "expType", label: "药敏实验类型", width: 120 },
  { prop: "instrumentCode", label: "对照码", width: 140 }
];
const selectOptions = reactive({
  sylxOptions: [
    { id: 1, name: "MIC" },
    { id: 2, name: "K-B" },
    { id: 3, name: "ETest" },
    { id: 4, name: "稀释法" }
  ] //实验类型
});
const tableRef = ref();
const selectedRows = ref([]);

const getList = async (params) => {
  if (!props.selectedId) {
    return { code: 0, data: { records: [], total: 0 } };
  }
  const res = await yqwswdz_yqkss_getTableList({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    offset: ((params?.currentPage || 1) - 1) * (params?.pageSize || 20),
    keyword: params?.keyword || query.keyword || "",
    id: props.selectedId
  });
  return res;
};

const refresh = (reset = false) => tableRef.value?.getList({ keyword: query.keyword }, reset);

const onSelectionChange = (rows) => {
  selectedRows.value = rows || [];
};

const onDelete = async () => {
  if (!selectedRows.value.length) return ElMessage.warning("请勾选需要删除的行");
  try {
    await ElMessageBox.confirm("确认删除选中的抗生素？", "提示", { type: "warning" });
    const ids = selectedRows.value.map((r) => r.id);
    await yqwswdz_yqkss_del_gl({ ids });
    ElMessage.success("删除成功");
    selectedRows.value = [];
    refresh(true);
  } catch (e) {}
};

const onRelate = () => {
  dialogRef.value.open();
};

const onSave = async () => {
  try {
    const tableData = tableRef.value?.tableData || [];
    if (!tableData.length) {
      ElMessage.warning("没有数据可保存");
      return;
    }
    const payload = tableData.map((item) => ({
      id: item.id || 0,
      antibioticId: item.antibioticId,
      instrumentId: props.selectedId,
      expType: item.expType,
      tsort: item.tsort,
      instrumentCode: item.instrumentCode
    }));
    await yqwswdz_yqkss_update(payload);
    ElMessage.success("保存成功");
    refresh(true);
  } catch (e) {
    console.error("保存失败", e);
  }
};
watch(
  () => props.selectedId,
  (v) => {
    if (v) {
      query.keyword = "";
      refresh(true);
    }
  },
  { immediate: true }
);
</script>

<style scoped></style>
