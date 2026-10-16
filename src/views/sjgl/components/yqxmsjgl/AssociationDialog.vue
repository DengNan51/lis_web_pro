<script setup>
import { computed, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";

const emit = defineEmits(["save"]);
const visible = ref(false);
const title = ref("");
const columns = ref([]);
const rows = ref([]);
const keyword = ref("");
const selectedRows = ref([]);
const tableRef = ref();

// 候选项目或试剂按本页已提供的编码、名称和简称进行检索。
const filteredRows = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  return rows.value.filter((item) => [item.lisCode, item.projectName, item.shortName, item.englishName, item.productCode, item.productName]
    .filter(Boolean).join(" ").toLowerCase().includes(text));
});

// 每次打开重新载入未关联候选，关闭弹窗不提交勾选内容。
const open = (dialogTitle, tableColumns, candidates) => {
  title.value = dialogTitle;
  columns.value = tableColumns;
  rows.value = candidates;
  keyword.value = "";
  selectedRows.value = [];
  visible.value = true;
};

// 保存当前勾选，表格不直接改变外部关联。
const selectRows = (items) => {
  selectedRows.value = items;
};

// 搜索变化后清空勾选，避免提交已被筛选隐藏的候选。
const clearSelection = () => {
  selectedRows.value = [];
  tableRef.value.elTableRef.clearSelection();
};

// 保存时提交所选候选，具体关联方向由父页面维护。
const save = () => {
  emit("save", selectedRows.value);
  visible.value = false;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" :title="title" width="900px" append-to-body destroy-on-close :close-on-click-modal="false">
    <div class="flex flex-col gap-[12px] h-[50vh] min-h-[300px]">
      <el-input v-model="keyword" placeholder="请输入名称/编码/简称" clearable @input="clearSelection" @clear="clearSelection" />
      <div class="flex-1 min-h-0">
        <ShowTable ref="tableRef" :columns="columns" :data="filteredRows" :index-type="false" :is-show-selection="true" :pagination-is-show="false" row-key="id" @handleSelectionChange="selectRows" />
      </div>
    </div>
    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
      <el-button type="primary" :disabled="!selectedRows.length" @click="save">保存</el-button>
    </template>
  </el-dialog>
</template>
