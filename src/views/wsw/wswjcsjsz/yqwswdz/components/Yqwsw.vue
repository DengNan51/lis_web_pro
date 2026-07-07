<template>
  <div class="h-full w-full flex flex-col overflow-hidden min-h-0">
    <!-- 工具栏 -->
    <div class="flex items-center justify-between pb-2">
      <el-input v-model="query.keyword" placeholder="请输入你需要搜索的微生物名称" clearable @change="refresh(true)" @keyup.enter="refresh(true)" class="w-[360px]" />
      <div class="flex gap-2">
        <el-button type="danger" plain @click="onDelete">删除</el-button>
        <!-- <el-button type="primary" @click="onAutoMap">自动对照</el-button> -->
        <el-button type="primary" @click="onRelate">关联微生物</el-button>
        <zy-button type="primary" @click="onSave">保存</zy-button>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md overflow-hidden">
      <ShowTable ref="tableRef" class="h-full" :columns="columns" :get-list-api="getList" :pagination-is-show="true" :is-show-selection="true" @handleSelectionChange="onSelectionChange">
        <template #tsort="{ row }"><el-input v-model="row.tsort" size="small" /></template>
        <template #instrumentCodes="{ row }"><el-input v-model="row.instrumentCodes" size="small" /></template>
      </ShowTable>
    </div>
    <Dialog_glwsw ref="dialogRef" :selectedId="props.selectedId" :selectedName="props.leftTableItem.tname" @success="refresh(true)" />
  </div>
</template>

<script setup>
import { reactive, ref, watch, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_glwsw from "./Dialog_glwsw.vue";
import { yqwswdz_yqwsw_getTableList, yqwswdz_yqwsw_del_gl, yqwswdz_yqwsw_auto, yqwswdz_yqwsw_update } from "@/api/server/wsw/wswjcsz/wswjcsz";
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
  { prop: "instrumentCodes", label: "对照码", width: 140 }
];

const tableRef = ref();
const getList = async (params) => {
  if (!props.selectedId) {
    return { code: 0, data: { records: [], total: 0 } };
  }
  const res = await yqwswdz_yqwsw_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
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
  try {
    await ElMessageBox.confirm("确认删除选中的微生物？", "提示", { type: "warning", cancelButtonText: "取消", confirmButtonText: "确定" });
    const ids = selectedRows.value.map((r) => r.id);
    await yqwswdz_yqwsw_del_gl({ ids });
    ElMessage.success("删除成功");
    selectedRows.value = [];
    refresh(true);
  } catch (e) {}
};

const onAutoMap = async () => {
  if (!selectedRows.value.length) return ElMessage.warning("请勾选需要对照的微生物");
  try {
    const ids = selectedRows.value.map((r) => r.id);
    await yqwswdz_yqwsw_auto({ ids });
    ElMessage.success("自动对照成功");
    selectedRows.value = [];
    refresh(true);
  } catch (e) {
    console.error("自动对照失败", e);
  }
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

    // tsort 校验只能是数字, 要提示第几行的错误, 改成for循环
    for (let i = 0; i < tableData.length; i++) {
      const r = tableData[i];
      if (r.tsort !== null && r.tsort !== undefined && r.tsort !== "" && !/^\d+$/.test(String(r.tsort))) {
        ElMessage.warning(`第${i + 1}行显示顺序只能是数字`);
        return;
      }
    }

    await yqwswdz_yqwsw_update(tableData);
    ElMessage.success("保存成功");
    refresh(true);
  } catch (e) {
    console.error("保存失败", e);
  }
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
onMounted(() => {
  refresh(true);
});
</script>

<style scoped></style>
