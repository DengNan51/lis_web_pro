<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import AssociationPanel from "./AssociationPanel.vue";
import AssociationDialog from "./AssociationDialog.vue";

const instrumentTableRef = ref();
const dialogRef = ref();
const keyword = ref("");
const pendingRelation = ref({});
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
const projectColumns = [
  { prop: "lisCode", label: "LIS编码", minWidth: 100 },
  { prop: "projectName", label: "项目名称", minWidth: 220 },
  { prop: "shortName", label: "项目简称", minWidth: 100 },
  { prop: "englishName", label: "英文名称", minWidth: 100 }
];
const reagentColumns = [
  { prop: "productCode", label: "商品编码", minWidth: 130 },
  { prop: "productName", label: "商品名称", minWidth: 220 },
  { prop: "unit", label: "单位", minWidth: 80 },
  { prop: "specification", label: "规格", minWidth: 120 }
];

// 按原型分别提供生化和免疫仪器项目，未填写的编码及名称字段保持空白。
const projects = {
  "1001": [
    { id: "globulin", lisCode: "", projectName: "球蛋白", shortName: "", englishName: "" },
    { id: "albumin", lisCode: "", projectName: "白蛋白", shortName: "", englishName: "" },
    { id: "protein", lisCode: "", projectName: "总蛋白", shortName: "", englishName: "" }
  ],
  "1002": [
    { id: "hbeab", lisCode: "", projectName: "乙型肝炎e抗体测定", shortName: "HBeAb", englishName: "HBeAb" },
    { id: "hbsab", lisCode: "", projectName: "乙型肝炎表面抗体测定", shortName: "HBsAb", englishName: "HBsAb" }
  ],
  "1003": []
};

// 按确认结果统一商品编码，不与上一页的试剂示例进行推断映射。
const reagents = {
  "1001": [
    { id: "reagent1", productCode: "SJ-SH-01", productName: "球蛋白试剂", unit: "", specification: "", conversionRatio: "" },
    { id: "reagent2", productCode: "SJ-SH-02", productName: "白蛋白试剂", unit: "", specification: "", conversionRatio: "" }
  ],
  "1002": [],
  "1003": []
};
const relations = ref({
  "1001": [{ projectId: "globulin", reagentId: "reagent1" }, { projectId: "albumin", reagentId: "reagent2" }],
  "1002": [],
  "1003": []
});

// 按已提供的仪器名称或编码检索。
const filteredInstruments = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  return instruments.filter((item) => `${item.instrumentCode} ${item.instrumentName}`.toLowerCase().includes(text));
});

// 切换仪器后子面板重新初始化选中项，各仪器关联分别保存。
const selectInstrument = (row) => {
  activeInstrument.value = row;
};

// 根据查看方向打开本仪器的未关联试剂或项目候选列表。
const openAssociation = (context) => {
  pendingRelation.value = context;
  const code = activeInstrument.value.instrumentCode;
  const projectView = context.view == "project";
  const linkedIds = relations.value[code].filter((item) => (projectView ? item.projectId : item.reagentId) == context.sourceId)
    .map((item) => projectView ? item.reagentId : item.projectId);
  const rows = (projectView ? reagents[code] : projects[code]).filter((item) => !linkedIds.includes(item.id));
  dialogRef.value.open(projectView ? "新增关联试剂" : "新增关联项目", projectView ? reagentColumns : projectColumns, rows);
};

// 两个方向都写入相同的项目与试剂关系，保存后立即同步双向列表。
const addRelations = (rows) => {
  const context = pendingRelation.value;
  const links = rows.map((item) => context.view == "project"
    ? { projectId: context.sourceId, reagentId: item.id }
    : { projectId: item.id, reagentId: context.sourceId });
  relations.value[activeInstrument.value.instrumentCode].push(...links);
  ElMessage.success("新增关联成功");
};

// 删除仅作用于当前仪器、当前入口中勾选的关系，不删除项目或试剂。
const removeRelations = ({ view, sourceId, ids }) => {
  const code = activeInstrument.value.instrumentCode;
  relations.value[code] = relations.value[code].filter((item) => view == "project"
    ? !(item.projectId == sourceId && ids.includes(item.reagentId))
    : !(item.reagentId == sourceId && ids.includes(item.projectId)));
  ElMessage.success("删除关联成功");
};

// 初始化高亮原型中的第一台仪器。
onMounted(async () => {
  await nextTick();
  instrumentTableRef.value.elTableRef.setCurrentRow(activeInstrument.value);
});
</script>

<template>
  <div class="h-full flex flex-col bg-white">
    <div class="flex items-center justify-between px-[16px] py-[8px] border-b border-[#e5e6eb]">
      <span class="text-[14px] font-bold text-[#303133]">仪器项目试剂关联</span>
      <span class="text-[14px] text-[#606266]">{{ activeInstrument.instrumentName }}</span>
    </div>
    <div class="flex flex-1 min-h-0">
      <div class="w-[280px] shrink-0 flex flex-col gap-[8px] p-[8px] border-r border-[#e5e6eb]">
        <el-input v-model="keyword" placeholder="请输入仪器名称/编码" clearable />
        <div class="flex-1 min-h-0">
          <ShowTable ref="instrumentTableRef" :columns="instrumentColumns" :data="filteredInstruments" :index-type="false" :pagination-is-show="false" :highlight-current-row="true" row-key="instrumentCode" @handleRowClick="selectInstrument" />
        </div>
      </div>
      <div class="flex-1 min-w-0">
        <AssociationPanel :key="activeInstrument.instrumentCode" :projects="projects[activeInstrument.instrumentCode]" :reagents="reagents[activeInstrument.instrumentCode]" :relations="relations[activeInstrument.instrumentCode]" @add="openAssociation" @remove="removeRelations" />
      </div>
    </div>
    <AssociationDialog ref="dialogRef" @save="addRelations" />
  </div>
</template>
