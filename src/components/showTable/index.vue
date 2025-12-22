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
      :data="tableData"
      :stripe="props.stripe"
      :border="props.border"
      :show-header="props.showHeader"
      :highlight-current-row="props.highlightCurrentRow"
      :row-style="props.rowStyle"
      @current-change="handleCurrentChange"
      @selection-change="handleSelectionChange"
    >
      <!-- 多选 -->
      <el-table-column v-if="props.isShowSelection" type="selection" width="55" />
      <!-- 序号 -->
      <el-table-column v-if="props.indexType" type="index" label="序号" width="55" align="center">
        <template #default="{ $index }">
          {{ (currentPage - 1) * pageSize + $index + 1 }}
        </template>
      </el-table-column>
      <!-- 其它 -->
      <template v-for="(item, index) in tableColumns" :key="index">
        <el-table-column
          :type="item.type || null"
          :prop="item.prop || null"
          :label="item.label || null"
          :width="item.width || null"
          :min-width="item.minWidth || null"
          :fixed="item.fixed || COLUMNDEFAULT.fixed"
          :show-overflow-tooltip="item.showOverflowTooltip || COLUMNDEFAULT.showOverflowTooltip"
          :align="item.align || COLUMNDEFAULT.align"
          v-if="!item.hidden"
        >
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
  isShowOperate: { type: Boolean, default: false }, //是否展示table操作列
  indexType: { type: Boolean, default: true }, //是否展示序号
  pageOrgin: { type: String, default: "" }, //来自哪个页面
  rowStyle: {
    type: Function,
    default: ({ row, rowIndex }) => {
      // console.log('设置某行样式', row, rowIndex);
    }
  },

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
 */
const emits = defineEmits(["handleCurrentChange", "handleSelectionChange"]);

/**
 * tableData table展示数据
 * currentPage 页码
 * pageSize 页码数
 * getList 查询列表
 * PaginationChange 分页器回调
 */
const { tableData, currentPage, pageSize, total, getList, PaginationChange } = useTable(props.getListApi, props.paginationIsShow, props.pageOrgin, props.data);
const tableColumns = computed(() => props.columns);
// 单选
const handleCurrentChange = (row, oldrow) => {
  // 没设置单行高亮，不能执行方法
  if (!props.highlightCurrentRow) return;
  emits("handleCurrentChange", row, oldrow);
};
// 多选
const handleSelectionChange = (row) => {
  // 没设置多选，不能执行方法
  if (!props.isShowSelection) return;
  emits("handleSelectionChange", row);
};

const elTableRef = ref();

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
.no-hover {
}
//el-table 取消鼠标悬浮时行高亮效果
:deep(.el-table tbody tr) {
  // pointer-events:none;
}
:deep(.el-table tbody tr:hover > td) {
  background: #f5f7fa !important;
}
:deep(.el-table__body tr.current-row > td.el-table__cell) {
  background: #d7e0fb !important;
}
</style>
