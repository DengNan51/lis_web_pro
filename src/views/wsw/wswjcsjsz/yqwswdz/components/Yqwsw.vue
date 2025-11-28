<template>
  <div class="h-full w-full flex flex-col overflow-hidden min-h-0">
    <!-- 工具栏 -->
    <div class="flex items-center justify-between pb-2">
      <el-input v-model="query.keyword" placeholder="请输入你需要搜索的微生物名称" clearable @change="refresh(true)" class="w-[360px]" />
      <div class="flex gap-2">
        <el-button type="danger" plain @click="onDelete">删除</el-button>
        <el-button type="primary" @click="onAutoMap">自动对照</el-button>
        <el-button type="primary" @click="onRelate">关联微生物</el-button>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md overflow-hidden">
      <ShowTable ref="tableRef" class="h-full" :columns="columns" :get-list-api="getList" :pagination-is-show="true" :is-show-selection="true" @handleSelectionChange="onSelectionChange">
      </ShowTable>
    </div>
    <Dialog_glwsw ref="dialogRef" :selectedId="props.selectedId" :selectedName="props.leftTableItem.tname" @success="refresh(true)" />
  </div>
</template>

<script setup>
import { reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_glwsw from "./Dialog_glwsw.vue";
import { yqwswdz_yqwsw_getTableList,yqwswdz_yqwsw_del_gl,yqwswdz_yqwsw_auto } from "@/api/server/wsw/wswjcsz/wswjcsz";
const props = defineProps({
  leftTableItem: { type: Object, default: () => ({}) },
  selectedId: { type: String, default: "" }
});

const query = reactive({ keyword: "" });
const dialogRef = ref();
const columns = [
  { prop: "tname", label: "微生物名称", minWidth: 160 },
  { prop: "enName", label: "英文名称", minWidth: 160 },
  { prop: "nameShort", label: "简称", minWidth: 100 },
  { prop: "tsort", label: "显示顺序", width: 120 },
  { prop: "instrumentCode", label: "对照码", width: 140 }
];

const tableRef = ref();
const getList = async (params) => {
  if (!props.selectedId) {
    return { code: 0, data: { records: [], total: 0 } };
  }
  const res = await yqwswdz_yqwsw_getTableList({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    offset: ((params?.currentPage || 1) - 1) * (params?.pageSize || 20),
    keyword: params?.keyword || query.keyword || "",
    id: props.selectedId
  });
  return res;
};

const refresh = (reset = false) => tableRef.value?.getList({ keyword: query.keyword }, reset);

// actions  
const selectedRows = ref([]);
const onSelectionChange = (rows) => {
  selectedRows.value = rows || [];
};

const onDelete = async () => {
  if (!selectedRows.value.length) return ElMessage.warning("请勾选需要删除的行");
  const ids = selectedRows.value.map((r) => r.id);
  await yqwswdz_yqwsw_del_gl({ ids });
  ElMessage.success("删除成功");
  selectedRows.value = [];
  refresh(true);
};

const onAutoMap = async () => {
  if (!selectedRows.value.length) return ElMessage.warning("请勾选需要对照的微生物");
  const ids = selectedRows.value.map((r) => r.id);
  await yqwswdz_yqwsw_auto({ ids });
  ElMessage.success("自动对照成功");
  selectedRows.value = [];
  refresh(true);
};
const onRelate = () => {
  dialogRef.value.open();
};


// refresh when instrument changes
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
