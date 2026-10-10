<template>
  <div class="h-full w-full overflow-hidden" v-loading="loading">
    <el-auto-resizer>
      <template #default="{ height, width }">
        <el-table-v2
          ref="tableV2Ref"
          :columns="tableColumns"
          :data="tableData"
          :width="width - 11"
          :height="height - 11"
          fixed
          scrollbar-always-on
          :v-scrollbar-size="0"
          :h-scrollbar-size="0"
          :row-height="28"
          :header-height="28"
          row-key="id"
          :row-class="getRowClass"
          :row-event-handlers="rowEventHandlers"
        >
          <template #header-cell="{ column }">
            <el-checkbox v-if="column.key == 'selection'" :model-value="allSelected" :indeterminate="partlySelected" @change="toggleAllSelection" />
            <span v-else>{{ column.title }}</span>
          </template>
          <template #cell="{ column, rowData, rowIndex }">
            <el-checkbox v-if="column.key == 'selection'" :model-value="selectedIds.has(rowData.id)" @click.stop @change="toggleRowSelection(rowData)" />
            <div v-else class="sample-table-cell" :title="column.key == 'statusList' ? '' : column.format ? column.format(rowData) : rowData[column.key]">
              <slot :name="column.key" :row="rowData" :index="rowIndex">{{ column.format ? column.format(rowData) : rowData[column.key] }}</slot>
            </div>
          </template>
          <template #empty><el-empty description="暂无数据" /></template>
        </el-table-v2>
      </template>
    </el-auto-resizer>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { useTable } from "@/components/showTable/useTable.js";

const props = defineProps({
  columns: { type: Array, required: true },
  getListApi: { type: Function, required: true }
});
const emit = defineEmits(["handleRowClick", "handleSelectionChange", "row-contextmenu"]);
const { tableData, loading, getList } = useTable(props.getListApi, false, "", null);
const tableV2Ref = ref();
const currentRow = ref();
const selectedIds = ref(new Set());

// TableV2 使用列配置和确定的数值宽度，不读取 el-table-column。
const tableColumns = computed(() => [
  { key: "selection", dataKey: "selection", width: 40, fixed: "left", align: "center" },
  ...props.columns.map((column) => ({
    key: column.prop,
    dataKey: column.prop,
    title: column.label,
    width: Number(column.width || column.minWidth || 120),
    format: column.format
  }))
]);

// 勾选状态按样本 id 保存，虚拟滚动卸载行后仍可恢复。
const getSelectionRows = () => tableData.value.filter((row) => selectedIds.value.has(row.id));
const allSelected = computed(() => tableData.value.length > 0 && tableData.value.every((row) => selectedIds.value.has(row.id)));
const partlySelected = computed(() => !allSelected.value && tableData.value.some((row) => selectedIds.value.has(row.id)));
const clearSelection = () => {
  selectedIds.value = new Set();
  emit("handleSelectionChange", []);
};
const toggleRowSelection = (row, selected) => {
  const nextIds = new Set(selectedIds.value);
  if (selected == true || (selected == undefined && !nextIds.has(row.id))) {
    nextIds.add(row.id);
  } else {
    nextIds.delete(row.id);
  }
  selectedIds.value = nextIds;
  emit("handleSelectionChange", getSelectionRows());
};
const toggleAllSelection = (selected) => {
  selectedIds.value = selected ? new Set(tableData.value.map((row) => row.id)) : new Set();
  emit("handleSelectionChange", getSelectionRows());
};

// 使用 start 定位使选中行尽量置顶，避免默认定位将宽表格横向滚到右端。
const setCurrentRow = async (row) => {
  currentRow.value = row;
  if (!row) return;
  const index = tableData.value.findIndex((item) => item.id == row.id);
  if (index < 0) return;
  await nextTick();
  tableV2Ref.value.scrollToRow(index, "start");
};
const getRowClass = ({ rowData }) => {
  if (currentRow.value?.id == rowData.id) return "sample-current-row";
  if (rowData.status == 4) return "sample-audited-row";
  return "";
};
const rowEventHandlers = {
  onClick: ({ rowData, event }) => {
    emit("handleRowClick", rowData, null, event);
    selectedIds.value = new Set([rowData.id]);
    emit("handleSelectionChange", [rowData]);
    // 鼠标点击只更新高亮，保持当前滚动位置。
    currentRow.value = rowData;
  },
  onContextmenu: ({ rowData, event }) => emit("row-contextmenu", rowData, null, event)
};

// 常规查询后默认选中首行；保留选中和审核定位由父组件处理。
const loadAndSelectFirst = async (match = {}, reset = true) => {
  await getList(match, reset);
  if (!reset) return;
  clearSelection();
  const row = tableData.value[0];
  await setCurrentRow(row);
  if (row) {
    toggleRowSelection(row, true);
  }
  emit("handleRowClick", row || null);
};

// 上下方向键按当前列表顺序切换样本，并同步右侧详情。
const handleKeyboardArrowSelect = (event) => {
  if ((event.key != "ArrowUp" && event.key != "ArrowDown") || !currentRow.value || event.target?.closest("input, textarea, [contenteditable='true'], .el-select")) return;
  const currentIndex = tableData.value.findIndex((row) => row.id == currentRow.value.id);
  if (currentIndex < 0) return;
  const targetIndex = currentIndex + (event.key == "ArrowUp" ? -1 : 1);
  if (targetIndex < 0 || targetIndex >= tableData.value.length) return;
  event.preventDefault();
  const row = tableData.value[targetIndex];
  emit("handleRowClick", row);
  selectedIds.value = new Set([row.id]);
  emit("handleSelectionChange", [row]);
  setCurrentRow(row);
};
onMounted(() => document.addEventListener("keydown", handleKeyboardArrowSelect));
onBeforeUnmount(() => document.removeEventListener("keydown", handleKeyboardArrowSelect));

defineExpose({ tableData, getList: loadAndSelectFirst, setCurrentRow, clearSelection, toggleRowSelection });
</script>

<style scoped>
/* 轨道使用右侧样本信息的背景色，避免透出绿色样本行造成视觉色差。 */
:deep(.el-virtual-scrollbar) {
  background-color: #f9fafb;
}
/* 滚动条分别放在数据区右侧、下方的 11px 区域，避免遮挡单元格。 */
:deep(.el-table-v2__main) {
  overflow: visible;
}
:deep(.el-virtual-scrollbar.el-vl__vertical) {
  width: 9px !important;
  right: -11px !important;
}
:deep(.el-virtual-scrollbar.el-vl__horizontal) {
  height: 9px !important;
  bottom: -11px !important;
}
/* 与右侧样本信息的原生滚动条保持相同颜色和圆角。 */
:deep(.el-scrollbar__thumb) {
  background-color: #dddee0;
  box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.2);
  //border-radius: 10px;
  opacity: 1;
}
:deep(.el-scrollbar__thumb:hover) {
  background-color: #c7c9cc;
  opacity: 1;
}
:deep(.el-table-v2__root) {
  border: 1px solid var(--el-table-border-color);
}
:deep(.el-table-v2__header-cell) {
  background: #f1f5fe;
  color: #333;
  font-size: 13px;
  font-weight: 600;
  border-right: 1px solid #0000001a;
  padding: 0 6px;
}
:deep(.el-table-v2__header-row) {
  border-bottom-color: #0000001a;
}
:deep(.el-table-v2__row-cell) {
  border-right: 1px solid var(--el-table-border-color);
  padding: 0 6px;
  line-height: 28px;
}
:deep(.el-table-v2__row:hover) {
  background-color: #f5f7fa;
}
.sample-table-cell {
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
:deep(.el-table-v2__row.sample-current-row) {
  background-color: #d7e0fb;
}
:deep(.el-table-v2__row.sample-audited-row) {
  background-color: #d1fae5;
}
:deep(.el-table-v2__row.sample-audited-row:hover) {
  background-color: #f5f7fa;
}
</style>
