<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-22 16:12:31
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-02-11 17:04:41
 * @FilePath: \lis_web\src\components\showTable\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<!-- 
import ShowTable from "@/components/showTable/index.vue";

const columns = [
  { prop: "key1", label: "任务编码" },
  { prop: "key1", label: "就诊ID" },
  { prop: "key1", label: "触发场景" },
  { prop: "key1", label: "场景类型" },
  { prop: "key1", label: "触发科室" },
  { prop: "key1", label: "触发用户" },
  { prop: "key1", label: "开始时间" },
  { prop: "key1", label: "分析时长(秒)" },
  { prop: "key1", label: "分析规则数量" },
  { prop: "key1", label: "是否违规" },
  { prop: "key1", label: "疑点数量" },
  { prop: "key1", label: "疑点总额" },
  { prop: "key1", label: "任务状态" },
  { prop: "operate", label: "操作", width: "100px", fixed: "right" }
];

<ShowTable ref="tableRef" class="flex-1" :columns="columns">
  <template #operate="{ row }">
    <el-button link size="small" type="primary" @click="xq(row)">详情</el-button>
  </template>
</ShowTable>
-->
<template>
  <div class="w-full h-full flex flex-col overflow-hidden">
    <div ref="tableWrapperRef" class="flex-1 overflow-hidden" style="min-height: 0">
      <el-table
        ref="elTableRef"
        v-loading="props.isLoading && loading"
        :height="tableHeight"
        :data="tableData"
        :row-key="props.rowKey"
        :stripe="props.stripe"
        :border="props.border"
        :scrollbar-always-on="true"
        :show-header="props.showHeader"
        :highlight-current-row="props.highlightCurrentRow"
        :row-style="computedRowStyle"
        :cell-style="props.cellStyle"
        :span-method="props.spanMethod"
        :header-cell-style="props.headerCellStyle"
        @current-change="handleCurrentChange"
        @selection-change="handleSelectionChange"
        @row-click="handleRowClick"
        @row-dblclick="handleRowDblClick"
        @row-contextmenu="handleRowContextMenu"
      >
        <!-- 多选 -->
        <el-table-column v-if="props.isShowSelection" fixed type="selection" :width="props.selectionWidth" :selectable="props.selectable" :reserve-selection="props.reserveSelection" />
        <!-- 序号 -->
        <el-table-column v-if="props.indexType" type="index" label="序号" width="55" align="center" :fixed="props.indexFixed ? 'left' : false">
          <template #default="{ $index }">
            {{ (currentPage - 1) * pageSize + $index + 1 }}
          </template>
        </el-table-column>
        <!-- 其它 -->
        <template v-for="(item, index) in tableColumns" :key="index">
          <TableColumn v-if="item && !item.hidden" :column="item" :column-default="COLUMNDEFAULT">
            <template v-for="slotName in getColumnSlots(item)" :key="slotName" #[slotName]="slotProps">
              <slot :name="slotName" v-bind="slotProps" />
            </template>
          </TableColumn>
        </template>

        <template #empty>
          <slot name="empty">
            <el-empty :description="props.emptyDescription || '暂无数据'" />
          </slot>
        </template>
      </el-table>
    </div>
    <Pagination v-if="props.paginationIsShow" :pager-count="props.pagerCount" :small="props.small" :total="total" :page="currentPage" :size="pageSize" @onChange="PaginationChange" />
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, reactive, ref, watch, computed, nextTick } from "vue";
import { useTable } from "./useTable.js";
import Pagination from "@/components/pagination/index.vue";
import TableColumn from "./tableColumn.vue";

// 列默认设置
const COLUMNDEFAULT = {
  showOverflowTooltip: true, //内容过长是否显示内容
  fixed: false, //列固定位置
  align: "left" //对齐方式
};
const props = defineProps({
  // table 设置
  columns: { type: Array, default: [] }, // table 列设置
  stripe: { type: Boolean, default: false }, //是否斑马纹
  border: { type: Boolean, default: true }, //边框
  showHeader: { type: Boolean, default: true }, //是否显示表头
  highlightCurrentRow: { type: Boolean, default: false }, //是否要高亮当前行
  isShowSelection: { type: Boolean, default: false }, //是否开启多选
  selectionWidth: { type: [Number, String], default: 55 }, //多选列宽度
  selectable: { type: Function, default: null }, //是否可选择
  rowClickToSelect: { type: Boolean, default: false }, //点击行是否自动勾选（需配合isShowSelection使用）
  rowClickSelectOnly: { type: Boolean, default: false }, //点击行只勾选当前行，不反向取消已勾选行
  rowClickSingleSelect: { type: Boolean, default: false }, //点击行时清空已有勾选，只保留当前行
  keyboardArrowSelect: { type: Boolean, default: false }, //是否支持上下方向键切换当前选中行
  isShowOperate: { type: Boolean, default: false }, //是否展示table操作列
  indexType: { type: Boolean, default: true }, //是否展示序号
  indexFixed: { type: Boolean, default: false }, //序号是否固定在左侧
  pageOrgin: { type: String, default: "" }, //来自哪个页面
  spanMethod: { type: Function, default: null }, //合并行或列的方法
  headerCellStyle: { type: Function, default: null }, //表头单元格样式
  cellStyle: { type: Function, default: null }, //表体单元格样式
  rowStyle: {
    type: Function,
    default: ({ row, rowIndex }) => {
      // console.log('设置某行样式', row, rowIndex);
    }
  },
  isLoading: { type: Boolean, default: true }, //显示加载中

  // 分页器 设置
  paginationIsShow: { type: Boolean, default: true }, //是否使用
  pagerCount: { type: Number, default: 7 }, //最大页码数量
  small: { type: Boolean, default: false }, //是否使用小型分页
  pageSize: { type: Number, default: 20 }, //默认每页条数

  // 查询
  getListApi: { type: Function, default: null }, //查询接口
  data: { type: Array, default: null }, //直接传入的数据（优先级高于 getListApi）
  emptyDescription: { type: [String, Number, Boolean, Object], default: "暂无数据" }, //空数据描述

  // 表格状态保留（用于 selection/check 状态在数据刷新后不丢）
  // 需要配合 Element Plus 的 reserve-selection，并且 rowKey 必须是后端数据稳定的唯一键
  rowKey: { type: [String, Function], default: null }, // el-table 行唯一键
  reserveSelection: { type: Boolean, default: false }, // el-table 勾选状态保留
      highlightSelection: { type: Boolean, default: false }, // 勾选行是否高亮背景色
});
/**
 * handleCurrentChange 当前行数据变化
 * handleSelectionChange 多选
 * handleRowDblClick 双击行
 * handleRowClick 单击行
 * row-contextmenu 右键菜单
 */
const emits = defineEmits(["handleCurrentChange", "handleSelectionChange", "handleRowDblClick", "handleRowClick", "row-contextmenu"]);

/**
 * tableData table展示数据
 * currentPage 页码
 * pageSize 页码数
 * getList 查询列表
 * PaginationChange 分页器回调
 */
const { tableData, currentPage, pageSize, total, loading, getList, PaginationChange } = useTable(props.getListApi, props.paginationIsShow, props.pageOrgin, props.data, props.pageSize);
const tableColumns = computed(() => props.columns);
const currentRow = ref();
// 单选
const handleCurrentChange = (row, oldrow) => {
  currentRow.value = row;
  // 没设置单行高亮，不能执行方法
  if (!props.highlightCurrentRow) return;
  emits("handleCurrentChange", row, oldrow);
};
// 多选
const handleSelectionChange = (rows) => {
  // 没设置多选，不能执行方法
  if (!props.isShowSelection) return;
  // 更新内部选中行列表
  selectedRows.value = rows;
  emits("handleSelectionChange", rows);
};

// 点击行自动勾选
const handleRowClick = (row, column, event) => {
  // 先发出点击事件，让父组件处理单选逻辑
  emits("handleRowClick", row, column, event);

  // 只有开启了勾选列，点击行勾选逻辑才生效
  if (!props.isShowSelection) return;

  // 如果点击的是多选框列，不处理（多选框有自己的逻辑）
  if (column && column.type === "selection") return;

  // 行点击单选模式：每次点击行都只保留当前这一行勾选
  if (props.rowClickSingleSelect) {
    elTableRef.value?.clearSelection?.();
    elTableRef.value?.toggleRowSelection(row, true);

    // 同步当前高亮行，保证界面状态一致
    if (props.highlightCurrentRow) {
      elTableRef.value?.setCurrentRow(row);
    }
    return;
  }

  // 普通点击行勾选模式：沿用原来的切换逻辑
  if (!props.rowClickToSelect) return;

  // 判断当前行是否已勾选
  const isSelected = selectedRows.value.includes(row);

  if (props.rowClickSelectOnly) {
    if (!isSelected) {
      elTableRef.value?.toggleRowSelection(row, true);
    }
    return;
  }

  // 根据是否已勾选来决定高亮行为（只在开启了行高亮时处理）
  if (props.highlightCurrentRow) {
    if (isSelected) {
      // 如果已勾选，取消勾选时也取消高亮
      elTableRef.value?.setCurrentRow(null);
    } else {
      // 如果未勾选，勾选时设置高亮
      elTableRef.value?.setCurrentRow(row);
    }
  }

  // 切换行的选中状态
  elTableRef.value?.toggleRowSelection(row);
};

// 双击行
const handleRowDblClick = (row, column, event) => {
  emits("handleRowDblClick", row, column, event);
};

// 右键菜单
const handleRowContextMenu = (row, column, event) => {
  emits("row-contextmenu", row, column, event);
};

const elTableRef = ref();
// 维护当前选中的行列表（用于判断行是否已勾选）
const selectedRows = ref([]);

// 勾选行高亮背景色：在父组件 rowStyle 基础上叠加选中行背景
const computedRowStyle = ({ row, rowIndex }) => {
  const baseStyle = props.rowStyle ? props.rowStyle({ row, rowIndex }) : {};
  if (props.highlightSelection && props.isShowSelection && selectedRows.value.includes(row)) {
    return { ...(baseStyle || {}), backgroundColor: "#E6F7FF" };
  }
  return baseStyle || {};
};

// 上下方向键切换当前选中行，复用行点击事件保持外部联动逻辑一致
const handleKeyboardArrowSelect = (event) => {
  if (!props.keyboardArrowSelect || (event.key != "ArrowUp" && event.key != "ArrowDown")) {
    return;
  }

  if (!currentRow.value || event.target?.closest("input, textarea, [contenteditable='true'], .el-select")) {
    return;
  }

  const currentIndex = tableData.value.findIndex((row) => row == currentRow.value);
  if (currentIndex == -1) {
    return;
  }

  event.preventDefault();
  const targetIndex = currentIndex + (event.key == "ArrowUp" ? -1 : 1);
  if (targetIndex < 0 || targetIndex >= tableData.value.length) {
    return;
  }

  const targetRow = tableData.value[targetIndex];
  elTableRef.value?.setCurrentRow(targetRow);
  handleRowClick(targetRow);
};

/**
 * 监听 props.data 变化，实现响应式数据同步
 *
 * 设计说明：
 * - useTable 接收的 directData 是函数调用时的快照，无法响应后续变化
 * - 这里通过 watch 监听 props.data，将变化同步到 useTable 返回的 tableData
 * - 这样既保持了 useTable 的设计，又实现了响应式数据更新
 */
watch(
  () => props.data,
  (newData) => {
    if (newData !== null && newData !== undefined) {
      tableData.value = newData;
      total.value = newData.length || 0;
    }
  },
  { deep: true, immediate: true }
);

// 动态计算表格高度
const tableWrapperRef = ref();
const tableHeight = ref(undefined);
let resizeObserver = null;

const updateTableHeight = () => {
  if (tableWrapperRef.value) {
    tableHeight.value = tableWrapperRef.value.clientHeight;
  }
};

onMounted(() => {
  if (props.keyboardArrowSelect) {
    document.addEventListener("keydown", handleKeyboardArrowSelect);
  }
  nextTick(() => {
    updateTableHeight();
    resizeObserver = new ResizeObserver(() => {
      updateTableHeight();
    });
    if (tableWrapperRef.value) {
      resizeObserver.observe(tableWrapperRef.value);
    }
  });
});

onBeforeUnmount(() => {
  document.removeEventListener("keydown", handleKeyboardArrowSelect);
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
});

// 递归收集所有列的插槽名称（包括嵌套的子列）
const getColumnSlots = (column) => {
  const slots = [];

  // 收集当前列的插槽
  if (column.prop) {
    slots.push(column.prop);
    slots.push(`${column.prop}-header`);
  }

  // 递归收集子列的插槽
  if (column.children && column.children.length > 0) {
    column.children.forEach((child) => {
      slots.push(...getColumnSlots(child));
    });
  }

  return slots;
};

defineExpose({
  getList, //查询函数
  tableData, //table数据
  elTableRef //el-table ref，可访问原生方法如 setCurrentRow
});
</script>

<style lang="scss" scoped>
//el-table 取消鼠标悬浮时行高亮效果
:deep(.el-table tbody tr:hover > td) {
  background: #f5f7fa !important;
}
:deep(.el-table__body tr.current-row > td.el-table__cell) {
  background: #d7e0fb !important;
}
</style>
