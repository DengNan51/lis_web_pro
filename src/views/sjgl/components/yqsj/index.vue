<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import ReagentDialog from "./ReagentDialog.vue";

const instrumentTableRef = ref();
const reagentTableRef = ref();
const dialogRef = ref();
const keyword = ref("");
const page = ref(1);
const pageSize = ref(20);
const selectedRows = ref([]);
const instruments = [
  { instrumentCode: "1001", instrumentName: "BS-2000M" },
  { instrumentCode: "1002", instrumentName: "ELISA300" },
  { instrumentCode: "1003", instrumentName: "C3510" }
];
const activeInstrument = ref(instruments[0]);
const instrumentColumns = [
  { prop: "instrumentCode", label: "仪器编码", width: 100 },
  { prop: "instrumentName", label: "仪器名称", minWidth: 150 }
];
const columns = [
  { prop: "productCode", label: "商品编码", minWidth: 140 },
  { prop: "productName", label: "商品名称", minWidth: 300 },
  { prop: "manufacturer", label: "厂商", minWidth: 120 },
  { prop: "unit", label: "单位", width: 80 },
  { prop: "specification", label: "规格", minWidth: 150 },
  { prop: "conversionRatio", label: "换算比", minWidth: 100 }
];

// 使用主列表的试剂作为关联候选，第八条原型未填写的内容保持空白。
const reagents = [
  { id: "1", productCode: "SH-SJ-01", productName: "谷丙转氨酶测定试剂盒", manufacturer: "迈瑞", unit: "盒", specification: "4×40mL", conversionRatio: "1：600" },
  { id: "2", productCode: "SH-SJ-02", productName: "谷草转氨酶测定试剂盒", manufacturer: "迈瑞", unit: "盒", specification: "4×40mL", conversionRatio: "1：600" },
  { id: "3", productCode: "SH-SJ-03", productName: "肌酐测定试剂盒", manufacturer: "迈瑞", unit: "盒", specification: "500人份/盒", conversionRatio: "1：500" },
  { id: "4", productCode: "SH-SJ-04", productName: "尿酸测定试剂盒", manufacturer: "迈瑞", unit: "盒", specification: "100人份/盒", conversionRatio: "1：100" },
  { id: "5", productCode: "SH-SJ-05", productName: "甘油三酯测定试剂盒", manufacturer: "迈瑞", unit: "盒", specification: "4×50mL", conversionRatio: "1：600" },
  { id: "6", productCode: "SH-SJ-06", productName: "总胆红素测定试剂盒", manufacturer: "迈瑞", unit: "盒", specification: "4×40mL", conversionRatio: "1：600" },
  { id: "7", productCode: "SH-SJ-07", productName: "C反应蛋白测定试剂盒(免疫比浊法)", manufacturer: "迈瑞", unit: "盒", specification: "2×40mL", conversionRatio: "1：600" },
  { id: "8", productCode: "SH-SJ-08", productName: "", manufacturer: "", unit: "", specification: "", conversionRatio: "" }
];

// 每台仪器单独保存页面内关联，未提供示例的仪器不预设试剂。
const relations = ref({ "1001": reagents.map((item) => ({ ...item })), "1002": [], "1003": [] });

// 静态仪器仅提供编码和名称，搜索这两个已知字段。
const filteredInstruments = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  return instruments.filter((item) => `${item.instrumentCode} ${item.instrumentName}`.toLowerCase().includes(text));
});

// 当前仪器的关联列表先分页再传入通用表格。
const currentRows = computed(() => relations.value[activeInstrument.value.instrumentCode]);
const pageRows = computed(() => currentRows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));

// 切换仪器时清空勾选和页码，防止删除其他仪器的关联。
const selectInstrument = (row) => {
  activeInstrument.value = row;
  page.value = 1;
  selectedRows.value = [];
  reagentTableRef.value.elTableRef.clearSelection();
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
const deleteRelations = () => {
  const ids = selectedRows.value.map((item) => item.id);
  relations.value[activeInstrument.value.instrumentCode] = currentRows.value.filter((item) => !ids.includes(item.id));
  page.value = 1;
  selectedRows.value = [];
  reagentTableRef.value.elTableRef.clearSelection();
  ElMessage.success("删除成功");
};

// 将弹窗保存的草稿替换为当前仪器的关联列表。
const saveRelations = (rows) => {
  relations.value[activeInstrument.value.instrumentCode] = rows;
  page.value = 1;
  selectedRows.value = [];
  reagentTableRef.value.elTableRef.clearSelection();
  ElMessage.success("保存成功");
};

// 首次进入高亮原型中的第一台仪器。
onMounted(async () => {
  await nextTick();
  instrumentTableRef.value.elTableRef.setCurrentRow(activeInstrument.value);
});
</script>

<template>
  <div class="h-full flex flex-col bg-white">
    <div class="px-[16px] py-[8px] border-b border-[#e5e6eb] text-[14px] font-bold text-[#303133]">仪器试剂</div>
    <div class="flex flex-1 min-h-0">
      <div class="w-[280px] shrink-0 flex flex-col gap-[8px] p-[8px] border-r border-[#e5e6eb]">
        <el-input v-model="keyword" placeholder="请输入仪器名称/编码" clearable />
        <div class="flex-1 min-h-0">
          <ShowTable ref="instrumentTableRef" :columns="instrumentColumns" :data="filteredInstruments" :index-type="false" :pagination-is-show="false" :highlight-current-row="true" row-key="instrumentCode" @handleRowClick="selectInstrument" />
        </div>
      </div>
      <div class="flex-1 min-w-0 flex flex-col gap-[8px] pt-[8px] px-[16px]">
        <div class="flex items-center justify-between gap-[16px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="dialogRef.open(activeInstrument, currentRows)">新增</el-button>
            <el-button class="!ml-0" type="danger" plain :disabled="!selectedRows.length" @click="deleteRelations">删除</el-button>
          </div>
          <span class="text-[14px] text-[#606266]">{{ activeInstrument.instrumentName }}关联试剂</span>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="reagentTableRef" :columns="columns" :data="pageRows" :index-type="false" :is-show-selection="true" :pagination-is-show="false" row-key="id" @handleSelectionChange="selectReagents" />
        </div>
        <Pagination :total="currentRows.length" :page="page" :size="pageSize" @onChange="changePage" />
      </div>
    </div>
    <ReagentDialog ref="dialogRef" :reagents="reagents" @save="saveRelations" />
  </div>
</template>
