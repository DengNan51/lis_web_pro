<script setup>
import { computed, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import ReagentDialog from "./ReagentDialog.vue";
import { getAllInstrumentProducts, getInstrumentList, removeInstrumentProducts } from "@/api/server/sjgl/instrumentReagent";

const reagentTableRef = ref();
const dialogRef = ref();
const keyword = ref("");
const page = ref(1);
const pageSize = ref(20);
const selectedRows = ref([]);
const instruments = ref([]);
const activeInstrument = ref({});
const loading = ref(false);
const instrumentColumns = [
  { prop: "code", label: "仪器编码", width: 100 },
  { prop: "tname", label: "仪器名称", minWidth: 150 }
];
const columns = [
  { prop: "productCode", label: "商品编码", minWidth: 140 },
  { prop: "productName", label: "商品名称", minWidth: 300 },
  { prop: "manufacturer", label: "厂商", minWidth: 120 },
  { prop: "packageUnit", label: "单位", width: 80 },
  { prop: "spec", label: "规格", minWidth: 150 },
  { prop: "conversionRatio", label: "换算比", minWidth: 100 }
];

const currentRows = ref([]);

// 按接口返回的仪器编码和名称检索。
const filteredInstruments = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  return instruments.value.filter((item) => `${item.code} ${item.tname}`.toLowerCase().includes(text));
});

// 仪器高亮与右侧关联列表共用当前仪器，避免表格内部选中状态与业务状态分离。
const instrumentRowStyle = ({ row }) => ({ backgroundColor: row.id == activeInstrument.value.id ? "#d7e0fb" : "" });

// 当前仪器的关联列表先分页再传入通用表格。
const pageRows = computed(() => currentRows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));

// 刷新当前仪器关联，切换仪器期间不写入上一次请求的结果。
const loadRelations = async () => {
  const instrumentId = activeInstrument.value.id;
  loading.value = true;
  try {
    const rows = await getAllInstrumentProducts(instrumentId);
    if (instrumentId == activeInstrument.value.id) currentRows.value = rows;
  } finally {
    if (instrumentId == activeInstrument.value.id) loading.value = false;
  }
};

// 切换仪器时清空勾选和页码，防止删除其他仪器的关联。
const selectInstrument = (row) => {
  activeInstrument.value = row;
  currentRows.value = [];
  page.value = 1;
  selectedRows.value = [];
  reagentTableRef.value.elTableRef.clearSelection();
  loadRelations();
};

// 记录当前页勾选的试剂。
const selectReagents = (rows) => {
  selectedRows.value = rows;
};

// 分页切换时清空勾选，删除操作只针对当前页。
const changePage = ({ page: nextPage, size }) => {
  page.value = nextPage;
  pageSize.value = size;
  selectedRows.value = [];
  reagentTableRef.value.elTableRef.clearSelection();
};

// 删除当前仪器勾选的关联，不删除试剂候选商品。
const deleteRelations = async () => {
  const ids = selectedRows.value.map((item) => item.id);
  await removeInstrumentProducts({ ids });
  page.value = 1;
  selectedRows.value = [];
  reagentTableRef.value.elTableRef.clearSelection();
  ElMessage.success("删除成功");
  await loadRelations();
};

// 弹窗保存成功后重新读取接口，获取新增关联记录ID。
const saveRelations = async () => {
  page.value = 1;
  selectedRows.value = [];
  reagentTableRef.value.elTableRef.clearSelection();
  ElMessage.success("保存成功");
  await loadRelations();
};

// 首次进入加载仪器列表并选择第一台仪器。
onMounted(async () => {
  const res = await getInstrumentList({ status: 1 });
  instruments.value = res.data;
  activeInstrument.value = instruments.value[0] || {};
  if (activeInstrument.value.id) loadRelations();
});
</script>

<template>
  <div class="h-full flex flex-col bg-white">
    <!-- 基础数据页标题栏统一高度、间距和文字行高。 -->
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <span class="text-[14px] font-bold text-[#303133]">仪器试剂</span>
    </div>
    <div class="flex flex-1 min-h-0">
      <div class="w-[280px] shrink-0 flex flex-col gap-[8px] p-[8px] border-r border-[#e5e6eb]">
        <el-input v-model="keyword" placeholder="请输入仪器名称/编码" clearable />
        <div class="flex-1 min-h-0">
          <ShowTable class="instrument-table" :columns="instrumentColumns" :data="filteredInstruments" :index-type="false" :pagination-is-show="false" :row-style="instrumentRowStyle" row-key="id" @handleRowClick="selectInstrument" />
        </div>
      </div>
      <div class="flex-1 min-w-0 flex flex-col gap-[8px] pt-[8px] px-[16px]">
        <div class="flex items-center justify-between gap-[16px]">
          <div class="flex gap-2">
            <el-button type="primary" :disabled="!activeInstrument.id || loading" @click="dialogRef.open(activeInstrument, currentRows)">新增</el-button>
            <el-button class="!ml-0" type="danger" plain :disabled="!selectedRows.length" @click="deleteRelations">删除</el-button>
          </div>
          <span class="text-[14px] text-[#606266]">{{ activeInstrument.tname }}关联试剂</span>
        </div>
        <div v-loading="loading" class="flex-1 min-h-0">
          <ShowTable ref="reagentTableRef" :columns="columns" :data="pageRows" :index-type="false" :is-show-selection="true" :pagination-is-show="false" row-key="id" @handleSelectionChange="selectReagents" />
        </div>
        <Pagination :total="currentRows.length" :page="page" :size="pageSize" @onChange="changePage" />
      </div>
    </div>
    <ReagentDialog ref="dialogRef" @save="saveRelations" />
  </div>
</template>

<style scoped>
/* 单元格继承业务选中行的背景，悬浮时不额外显示另一条选中色。 */
:deep(.instrument-table .el-table__body tr > td.el-table__cell) {
  background: inherit !important;
}
</style>
