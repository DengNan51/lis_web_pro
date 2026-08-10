<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex items-center gap-2 p-3 pb-0">
      <el-input class="w-[300px]" v-model="query.keyword" placeholder="项目名称/简码/简称/培养基名称" clearable @change="refreshTable(true)" @keyup.enter="refreshTable(true)" />
      <el-button type="primary" class="!ml-0" @click="openRelationDlg">设置项目与培养基关系</el-button>
      <el-button type="danger" class="!ml-0" :disabled="!selectedRows.length" @click="onBatchDelete">删除</el-button>
    </div>
    <div class="flex-1 min-h-0 p-3">
      <div class="h-full border border-[#e5e6eb] rounded-md overflow-hidden">
        <ShowTable ref="tableRef" class="h-full" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :is-show-selection="true" :get-list-api="getListApi" @handleSelectionChange="onSelectionChange">
          <template #actions="{ row }">
            <el-button type="primary" link @click="onEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="onDelete(row)">删除</el-button>
          </template>
        </ShowTable>
      </div>
    </div>
    <Dialog_config ref="relationDlgRef" @success="refreshTable(true)" :projectList="projectList" :sampleTypeList="sampleTypeList" :mediaList="mediaList" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { xmypyj_getTableList, xmypyj_save, xmypyj_changeStatus, xmypyj_del, dictListByType, pyjwh_getTableList } from "@/api/server/wsw/wswjcsz/wswjcsz.js";
import { xmsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_config from "./components/Dialog_config.vue";

const query = reactive({ keyword: "" });
const tableRef = ref();
const relationDlgRef = ref();
const selectedRows = ref([]);

const columns = [
  { prop: "itemName", label: "项目名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "itemCode", label: "项目编码", width: 110 },
  { prop: "cultureName", label: "培养基名称", width: 120 },
  { prop: "sampleTypeName", label: "样本类型", width: 110 },
  { prop: "defaultFlag", label: "默认", width: 80, format: (row) => (row?.defaultFlag == 1 ? "是" : "否") },
  { prop: "cultureTypeName", label: "培养种类", width: 110 },
  { prop: "cultureCondition", label: "培养条件", width: 100 },
  { prop: "cultureNum", label: "培养份数", width: 100 },
  { prop: "cultureDelay", label: "培养延时", width: 100 },
  { prop: "autoNegative", label: "自动报阴", width: 100 },
  { prop: "cultureRuluce", label: "培养结果", minWidth: 140, showOverflowTooltip: true },
  { prop: "cultureDesc", label: "培养描述", minWidth: 140, showOverflowTooltip: true },
  { prop: "actions", label: "操作", width: 120, slot: true }
];

const getListApi = async (params) => {
  const pageNum = params?.pageNum || params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;
  const payload = { pageNum, pageSize, offset: 0, keyword: query.keyword || "" };
  const res = await xmypyj_getTableList(payload);
  return res;
};

const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword }, reset);
};

const onEdit = (row) => {
  console.log(row, "row");
  row.itemIds = [row.itemId];
  row.sampleTypes = [row.sampleType];
  row.cultureIds = [row.cultureId];
  relationDlgRef.value.open("edit", row);
};

const onDelete = async (row) => {
  try {
    await ElMessageBox.confirm("确认删除该关系？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await xmypyj_del({ ids: [row.id] });
    if (res?.code == 0 || res?.code == 200) {
      ElMessage.success("删除成功");
      selectedRows.value = [];
      refreshTable(true);
    }
  } catch (e) {}
};

// 记录表格当前选中的关系
const onSelectionChange = (rows) => {
  selectedRows.value = rows;
};

// 批量删除选中的项目与培养基关系
const onBatchDelete = async () => {
  if (!selectedRows.value.length) {
    ElMessage.warning("请选择要删除的数据");
    return;
  }

  try {
    await ElMessageBox.confirm("确认删除选中的关系？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await xmypyj_del({ ids: selectedRows.value.map((row) => row.id) });
    if (res?.code == 0 || res?.code == 200) {
      ElMessage.success("删除成功");
      selectedRows.value = [];
      refreshTable(true);
    }
  } catch (e) {}
};

const openRelationDlg = () => {
  relationDlgRef.value.open("add");
};
// 项目名称/编码数据
const projectList = ref([]);
//样本类型表格数据
const sampleTypeList = ref([]);
// 培养基表格数据
const mediaList = ref([]);
//获取项目值
const getProjectList = () => {
  // 固定拉取 999 条，避免弹窗内项目表格只拿到接口默认 20 条
  xmsz_getTableList({ specialtyCode: 3, pageNum: 1, pageSize: 999 }).then((res) => {
    if (res.code == 200) {
      projectList.value = res.data.records;
    }
  });
};
//获取字典值
const getFixedDictDataFunc = async () => {
  const res = await dictListByType([
    "sample_type" //样本类型
  ]);
  sampleTypeList.value = res.data.sample_type;
};
//获取培养基表格数据
const getMediaList = () => {
  pyjwh_getTableList({
    pageNum: 1,
    pageSize: 999,
    keyword: ""
  }).then((res) => {
    mediaList.value = res.data.records || [];
  });
};
onMounted(() => {
  refreshTable(true);
  getProjectList();
  getFixedDictDataFunc();
  getMediaList();
});
</script>

<style scoped></style>
