<template>
  <div class="h-full w-full flex flex-col overflow-hidden min-h-0">
    <!-- 顶部工具栏 -->
    <div class="flex justify-between items-center gap-2 pb-2">
      <div class="flex gap-2">
        <el-button type="primary" @click="save">保存</el-button>
      </div>
    </div>
    <!-- 上：默认项表格（ShowTable），自适应高度 -->
    <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md overflow-hidden">
      <ShowTable ref="mainRef" class="h-full" :columns="mainColumns" :get-list-api="getMainList" :pagination-is-show="false">
        <template #showName="{ row }"><el-input v-model="row.showName" /></template>
        <template #useFlag="{ row }"><el-checkbox v-model="row.useFlag" :active-value="1" :inactive-value="0" /></template>
        <template #reportFlag="{ row }"><el-checkbox v-model="row.reportFlag" :active-value="1" :inactive-value="0" /></template>
        <template #tsort="{ row }"><el-input v-model="row.tsort" /></template>
        <template #commonFlag="{ row }"><el-checkbox v-model="row.commonFlag" :active-value="1" :inactive-value="0" /></template>
        <template #defaultValue="{ row }"><el-input v-model="row.defaultValue" /></template>
        <template #overResultFlag="{ row }"><el-checkbox v-model="row.overResultFlag" :active-value="1" :inactive-value="0" /></template>
        <template #emptyFlag="{ row }"><el-checkbox v-model="row.emptyFlag" :active-value="1" :inactive-value="0" /></template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { wswjygc_getDefaultList, wswjygc_updateDefault } from '@/api/server/wsw/wswjcsz/wswjcsz.js'
const props = defineProps({
  leftTableItem: { type: Object, default: () => ({}) },
  selectedId: { type: [String, Number], default: "" }
});
const emit = defineEmits(['save']);

// ShowTable 列
const mainColumns = [
  { prop: "tname", label: "默认项名称", minWidth: 140 },
  { prop: "showName", label: "默认项显示名称", minWidth: 160 },
  { prop: "useFlag", label: "使用", width: 80 },
  { prop: "reportFlag", label: "报告", width: 80 },
  { prop: "tsort", label: "显示次序", width: 100 },
  { prop: "commonFlag", label: "常用值", width: 90 },
  { prop: "defaultValue", label: "默认值", width: 120 },
  { prop: "overResultFlag", label: "结果叠加", width: 100 },
  { prop: "emptyFlag", label: "报告值不允许为空", width: 140 }
];
const mainRef = ref();
watch(
  () => props.selectedId,
  (v) => {
    if (v) {
      refreshTable(true);
    }
  },
  { immediate: true }
);

// ShowTable 数据函数
const getMainList = async (params) => {
  if (!props.selectedId) {
    return { code: 0, data: { records: [], total: 0 } };
  }
  const res = await wswjygc_getDefaultList({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 9999,
    offset: ((params?.currentPage || 1) - 1) * (params?.pageSize || 9999),
    keyword: params?.keyword || '',
    id: props.selectedId,
    commonFlag: 0
  });
  return res
};

const refreshTable = (reset = false) => mainRef.value?.getList({}, reset);

const save = async () => {
  try {
    const tableData = mainRef.value?.tableData || [];
    if (!tableData.length) {
      ElMessage.warning('没有数据可保存');
      return;
    }
    const payload = tableData.map(item => ({
      id: item.id,
      showName: item.showName,
      useFlag: item.useFlag,
      reportFlag: item.reportFlag,
      commonFlag: item.commonFlag,
      overResultFlag: item.overResultFlag,
      emptyFlag: item.emptyFlag,
      tsort: item.tsort,
      defaultValue: item.defaultValue
    }));
    const res = await wswjygc_updateDefault(payload);
    if (res.code === 0) {
      ElMessage.success('保存成功');
      emit('save');
      refreshTable();
    } else {
      ElMessage.error(res.message || '保存失败');
    }
  } catch (e) {
    console.error('保存失败', e);
  }
};
</script>

<style scoped></style>
