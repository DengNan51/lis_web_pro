<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";

const props = defineProps({
  projects: { type: Array, required: true },
  reagents: { type: Array, required: true },
  relations: { type: Array, required: true }
});
const emit = defineEmits(["add", "remove"]);
const view = ref("project");
const keyword = ref("");
const activeId = ref("");
const selectedRows = ref([]);
const sourceTableRef = ref();
const relationTableRef = ref();
const projectColumns = [
  { prop: "lisCode", label: "LIS编码", minWidth: 100 },
  { prop: "projectName", label: "项目名称", minWidth: 220 },
  { prop: "shortName", label: "项目简称", minWidth: 100 },
  { prop: "englishName", label: "英文名称", minWidth: 100 }
];
const reagentColumns = [
  { prop: "productCode", label: "商品编码", minWidth: 120 },
  { prop: "productName", label: "商品名称", minWidth: 180 },
  { prop: "unit", label: "单位", minWidth: 70 },
  { prop: "specification", label: "规格", minWidth: 110 },
  { prop: "conversionRatio", label: "换算比", minWidth: 90 }
];

// 两个页签分别以仪器项目或仪器试剂作为查询入口。
const sourceRows = computed(() => view.value == "project" ? props.projects : props.reagents);

// 检索当前入口的名称、简称或编码，保留原型未填写字段的空白。
const filteredRows = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  return sourceRows.value.filter((item) => {
    const values = view.value == "project" ? [item.lisCode, item.projectName, item.shortName, item.englishName] : [item.productCode, item.productName];
    return values.filter(Boolean).join(" ").toLowerCase().includes(text);
  });
});

// 双向查看共用同一份关系，避免正向和反向列表的数据不一致。
const relatedRows = computed(() => {
  const projectView = view.value == "project";
  const ids = props.relations.filter((item) => (projectView ? item.projectId : item.reagentId) == activeId.value)
    .map((item) => projectView ? item.reagentId : item.projectId);
  return (projectView ? props.reagents : props.projects).filter((item) => ids.includes(item.id));
});

// 当前入口选中后清空右表勾选，避免跨项目或试剂删除关联。
const selectSource = (row) => {
  activeId.value = row.id;
  selectedRows.value = [];
  relationTableRef.value.elTableRef.clearSelection();
};

// 保存右表勾选状态供删除操作使用。
const selectRelated = (rows) => {
  selectedRows.value = rows;
};

// 切换页签时默认选中首项，并同步表格高亮。
const resetSource = async () => {
  keyword.value = "";
  selectedRows.value = [];
  activeId.value = sourceRows.value.length ? sourceRows.value[0].id : "";
  await nextTick();
  relationTableRef.value.elTableRef.clearSelection();
  sourceTableRef.value.elTableRef.setCurrentRow(sourceRows.value[0]);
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
          <ShowTable ref="sourceTableRef" :key="view" :columns="view == 'project' ? projectColumns : reagentColumns" :data="filteredRows" :index-type="false" :pagination-is-show="false" :highlight-current-row="true" row-key="id" @handleRowClick="selectSource" />
        </div>
      </div>
      <div class="flex-1 min-w-0 flex flex-col gap-[8px]">
        <div class="h-[32px] flex items-center justify-between gap-[12px]">
          <span class="text-[14px] text-[#303133]">{{ view == 'project' ? '关联试剂' : '关联项目' }}</span>
          <div class="flex gap-2">
            <el-button type="primary" :disabled="!activeId" @click="addRelation">新增</el-button>
            <el-button class="!ml-0" type="danger" plain :disabled="!selectedRows.length" @click="removeRelations">删除</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="relationTableRef" :key="view" :columns="view == 'project' ? reagentColumns : projectColumns" :data="relatedRows" :index-type="false" :is-show-selection="true" :pagination-is-show="false" row-key="id" @handleSelectionChange="selectRelated" />
        </div>
      </div>
    </div>
  </div>
</template>
