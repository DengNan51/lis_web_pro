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
    <el-table
      ref="elTableRef"
      :class="['flex-1']"
      v-loading="props.isLoading && loading"
      :style="{ height: '100%' }"
      :data="tableData"
      :stripe="props.stripe"
      :border="props.border"
      :show-header="props.showHeader"
      :highlight-current-row="props.highlightCurrentRow"
      :row-style="props.rowStyle"
      :span-method="props.spanMethod"
      @current-change="handleCurrentChange"
      @selection-change="handleSelectionChange"
      @row-click="handleRowClick"
      @row-dblclick="handleRowDblClick"
      @row-contextmenu="handleRowContextMenu"
    >
      <!-- 多选 -->
      <el-table-column v-if="props.isShowSelection" type="selection" :width="props.selectionWidth" :selectable="props.selectable" />
      <!-- 序号 -->
      <el-table-column v-if="props.indexType" type="index" label="序号" width="55" align="center">
        <template #default="{ $index }">
          {{ (currentPage - 1) * pageSize + $index + 1 }}
        </template>
      </el-table-column>
      <!-- 其它 -->
      <template v-for="(item, index) in tableColumns" :key="index">
        <!-- 支持多级表头 -->
        <el-table-column
          v-if="item && item.children && item.children.length > 0 && !item.hidden"
          :label="item.label"
          :width="item.width"
          :min-width="item.minWidth"
          :fixed="item.fixed"
          :show-overflow-tooltip="item.showOverflowTooltip"
          :align="item.align || COLUMNDEFAULT.align"
          :header-align="item.headerAlign"
          :class-name="item.className"
          :label-class-name="item.headerClassName"
        >
          <!-- 父级表头支持自定义 -->
          <template v-if="item.prop" #header>
            <slot :name="`${item.prop}-header`">
              {{ item.label }}
            </slot>
          </template>

          <!-- 渲染子列 -->
          <template v-for="(childCol, childIndex) in item.children" :key="childIndex">
            <el-table-column
              v-if="childCol && !childCol.hidden"
              :type="childCol.type"
              :prop="childCol.prop"
              :label="childCol.label"
              :width="childCol.width"
              :min-width="childCol.minWidth"
              :fixed="childCol.fixed"
              :show-overflow-tooltip="childCol.showOverflowTooltip !== undefined ? childCol.showOverflowTooltip : COLUMNDEFAULT.showOverflowTooltip"
              :align="childCol.align || COLUMNDEFAULT.align"
              :header-align="childCol.headerAlign"
              :class-name="childCol.className"
              :label-class-name="childCol.headerClassName"
            >
              <!-- 子列表头支持自定义 -->
              <template v-if="childCol.prop" #header>
                <slot :name="`${childCol.prop}-header`">
                  {{ childCol.label }}
                </slot>
              </template>

              <!-- 子列内容 -->
              <template #default="{ row, $index }">
                <slot :name="childCol.prop" :row="row" :index="$index">
                  {{ childCol.format ? childCol.format(row) : row[childCol.prop] }}
                </slot>
              </template>
            </el-table-column>
          </template>
        </el-table-column>

        <!-- 普通列 -->
        <el-table-column
          v-else-if="item && !item.hidden"
          :type="item.type"
          :prop="item.prop"
          :label="item.label"
          :width="item.width"
          :min-width="item.minWidth"
          :fixed="item.fixed || COLUMNDEFAULT.fixed"
          :show-overflow-tooltip="item.showOverflowTooltip !== undefined ? item.showOverflowTooltip : COLUMNDEFAULT.showOverflowTooltip"
          :align="item.align || COLUMNDEFAULT.align"
          :header-align="item.headerAlign"
          :class-name="item.className"
          :label-class-name="item.headerClassName"
        >
          <!-- 表头支持自定义 -->
          <template v-if="item.prop" #header>
            <slot :name="`${item.prop}-header`">
              {{ item.label }}
            </slot>
          </template>

          <!-- 列内容 -->
          <template #default="{ row, $index }">
            <slot :name="item.prop" :row="row" :index="$index">
              {{ item.format ? item.format(row) : row[item.prop] }}
            </slot>
          </template>
        </el-table-column>
      </template>

      <template #empty>
        <el-empty :description="props.emptyDescription || '暂无数据'" />
      </template>
    </el-table>
    <Pagination v-if="props.paginationIsShow" :pager-count="props.pagerCount" :small="props.small" :total="total" :page="currentPage" :size="pageSize" @onChange="PaginationChange" />
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, watch, computed } from "vue";
import { useTable } from "./useTable.js";
import Pagination from "@/components/pagination/index.vue";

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
  isShowOperate: { type: Boolean, default: false }, //是否展示table操作列
  indexType: { type: Boolean, default: true }, //是否展示序号
  pageOrgin: { type: String, default: "" }, //来自哪个页面
  spanMethod: { type: Function, default: null }, //合并行或列的方法
  rowStyle: {
    type: Function,
    default: ({ row, rowIndex }) => {
      // console.log('设置某行样式', row, rowIndex);
    }
  },
  isLoading: { type: Boolean, default: false }, //显示加载中

  // 分页器 设置
  paginationIsShow: { type: Boolean, default: true }, //是否使用
  pagerCount: { type: Number, default: 7 }, //最大页码数量
  small: { type: Boolean, default: false }, //是否使用小型分页

  // 查询
  getListApi: { type: Function, default: null }, //查询接口
  data: { type: Array, default: null }, //直接传入的数据（优先级高于 getListApi）
  emptyDescription: { type: [String, Number, Boolean, Object], default: "暂无数据" } //空数据描述
});
/**
 * handleCurrentChange 单选
 * handleSelectionChange 多选
 * handleRowDblClick 双击行
 * row-contextmenu 右键菜单
 */
const emits = defineEmits(["handleCurrentChange", "handleSelectionChange", "handleRowDblClick", "row-contextmenu"]);

/**
 * tableData table展示数据
 * currentPage 页码
 * pageSize 页码数
 * getList 查询列表
 * PaginationChange 分页器回调
 */
const { tableData, currentPage, pageSize, total, loading, getList, PaginationChange } = useTable(props.getListApi, props.paginationIsShow, props.pageOrgin, props.data);
const tableColumns = computed(() => props.columns);
// 单选
const handleCurrentChange = (row, oldrow) => {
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
  // 只有同时开启了多选和点击行勾选功能才执行
  if (!props.isShowSelection || !props.rowClickToSelect) return;

  // 如果点击的是多选框列，不处理（多选框有自己的逻辑）
  if (column && column.type === "selection") return;

  // 判断当前行是否已勾选
  const isSelected = selectedRows.value.includes(row);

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

onMounted(() => {});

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

// 确保空状态时表格也能撑满高度
:deep(.el-table) {
  display: flex;
  flex-direction: column;
  height: 100%;
}
:deep(.el-table__inner-wrapper) {
  flex: 1;
  display: flex;
  flex-direction: column;
}
:deep(.el-table__body-wrapper) {
  flex: 1;
}
:deep(.el-table__empty-block) {
  min-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
