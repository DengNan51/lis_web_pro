<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";

const props = defineProps({
  projects: { type: Array, required: true },
  reagents: { type: Array, required: true },
  relatedRows: { type: Array, required: true },
  loading: { type: Boolean, default: false }
});
const emit = defineEmits(["add", "remove", "select"]);
const view = ref("project");
const keyword = ref("");
const activeId = ref("");
const selectedRows = ref([]);
const sourceTableRef = ref();
const relationTableRef = ref();
const projectColumns = [
  { prop: "itemCode", label: "LIS编码", minWidth: 100 },
  { prop: "itemName", label: "项目名称", minWidth: 220 },
  { prop: "itemNameShort", label: "项目简称", minWidth: 100 },
  { prop: "enName", label: "英文名称", minWidth: 100 }
];
const reagentColumns = [
  { prop: "productCode", label: "商品编码", minWidth: 120 },
  { prop: "productName", label: "商品名称", minWidth: 180 },
  { prop: "packageUnit", label: "单位", minWidth: 70 },
  { prop: "spec", label: "规格", minWidth: 110 },
  { prop: "conversionRatio", label: "换算比", minWidth: 90 }
];
const relatedReagentColumns = [
  ...reagentColumns.slice(0, 4),
  { prop: "theoreticalTestCount", label: "理论测试量", minWidth: 100 },
  { prop: "singleDosage", label: "单次用量", minWidth: 90 },
  { prop: "instrumentChannel", label: "仪器通道", minWidth: 90 }
];

// 两个页签分别以仪器项目或仪器试剂作为查询入口。
const sourceRows = computed(() => view.value == "project" ? props.projects : props.reagents);

// 检索当前入口的名称、简称或编码。
const filteredRows = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  return sourceRows.value.filter((item) => {
    const values = view.value == "project" ? [item.itemCode, item.itemName, item.itemNameShort, item.enName] : [item.productCode, item.productName, item.shortName];
    return values.filter(Boolean).join(" ").toLowerCase().includes(text);
  });
});

// 当前入口选中后清空右表勾选，避免跨项目或试剂删除关联。
const selectSource = (row) => {
  activeId.value = view.value == "project" ? row.itemId : row.productId;
  selectedRows.value = [];
  relationTableRef.value.elTableRef.clearSelection();
  emit("select", { view: view.value, sourceId: activeId.value });
};

// 保存右表勾选状态供删除操作使用。
const selectRelated = (rows) => {
  selectedRows.value = rows;
};

// 切换页签时默认选中首项，并同步表格高亮。
const resetSource = async () => {
  keyword.value = "";
  selectedRows.value = [];
  activeId.value = "";
  await nextTick();
  relationTableRef.value.elTableRef.clearSelection();
  sourceTableRef.value.elTableRef.setCurrentRow(sourceRows.value[0]);
  if (sourceRows.value.length) selectSource(sourceRows.value[0]);
  else emit("select", { view: view.value, sourceId: "" });
};

// 将新增关联的入口上下文交给父组件处理。
const addRelation = () => {
  emit("add", { view: view.value, sourceId: activeId.value });
};

// 只提交当前入口下勾选的关系，不直接修改父组件数据。
const removeRelations = () => {
  emit("remove", { view: view.value, sourceId: activeId.value, ids: selectedRows.value.map((item) => item.id) });
  selectedRows.value = [];
  relationTableRef.value.elTableRef.clearSelection();
};

onMounted(resetSource);
</script>

<template>
  <div class="h-full flex flex-col min-w-0 px-[16px]">
    <el-tabs v-model="view" @tab-change="resetSource">
      <el-tab-pane label="仪器项目" name="project" />
      <el-tab-pane label="仪器试剂" name="reagent" />
    </el-tabs>
    <div class="flex flex-1 min-h-0 gap-[16px] pb-[8px]">
      <div class="flex-1 min-w-0 flex flex-col gap-[8px]">
        <el-input v-model="keyword" :placeholder="view == 'project' ? '请输入项目名称/简称' : '请输入商品名称/编码'" clearable />
        <div class="flex-1 min-h-0">
          <ShowTable ref="sourceTableRef" :key="view" :columns="view == 'project' ? projectColumns : reagentColumns" :data="filteredRows" :index-type="false" :pagination-is-show="false" :highlight-current-row="true" :row-key="view == 'project' ? 'itemId' : 'productId'" @handleRowClick="selectSource" />
        </div>
      </div>
      <div class="flex-1 min-w-0 flex flex-col gap-[8px]">
        <div class="h-[32px] flex items-center justify-between gap-[12px]">
          <span class="text-[14px] text-[#303133]">{{ view == 'project' ? '关联试剂' : '关联项目' }}</span>
          <div class="flex gap-2">
            <el-button type="primary" :disabled="!activeId || loading" @click="addRelation">新增</el-button>
            <el-button class="!ml-0" type="danger" plain :disabled="!selectedRows.length || loading" @click="removeRelations">删除</el-button>
          </div>
        </div>
        <div v-loading="loading" class="flex-1 min-h-0">
          <ShowTable ref="relationTableRef" :key="view" :columns="view == 'project' ? relatedReagentColumns : projectColumns" :data="relatedRows" :index-type="false" :is-show-selection="true" :pagination-is-show="false" row-key="id" @handleSelectionChange="selectRelated" />
        </div>
      </div>
    </div>
  </div>
</template>
