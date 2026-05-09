<template>
  <div class="dbxx-container h-full flex flex-col overflow-hidden">
    <!-- 表格 -->
    <div class="flex-1 min-h-0 px-3 pb-3">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="true" :pagination-is-show="false" :indexType="false" :cell-style="cellStyle" :get-list-api="getListApi" @handleCurrentChange="onRowClick" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { Plus } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import {
  getCompareInfoDetails //对比信息表格明细
} from "@/api/server/zk/rzk.js";
// 接收父组件传递的数据
const props = defineProps({
  dynamicHeaders: {
    type: Array,
    default: () => []
  },
  queryForm: {
    type: Object,
    default: () => ({})
  },
  selectedRows: {
    type: Array,
    default: () => []
  }
});

// 表格引用
const tableRef = ref();

// 选中行
const selectedRow = ref(null);

// 是否编辑状态
const isEditing = ref(false);

/**
 * 数字小数点补全格式化（同 ph.vue 逻辑）
 * row.scalePadding: 1 = 强制补零；0 = 不补零
 * row.scale: 保留小数位数
 * batchIndex: scalePadding_1、scale_1, 字段拼接
 */
const formatNumber = (val, row, batchIndex) => {
  if (!val) return "";
  const num = Number(val);
  if (isNaN(num)) return val;
  // 拼接对应批号的scale和scalePadding字段名
  const scaleKey = batchIndex ? `scale_${batchIndex}` : "scale";
  const scalePaddingKey = batchIndex ? `scalePadding_${batchIndex}` : "scalePadding";
  // 优先批号字段，没有则用通用字段
  const scale = Number(row[scaleKey]) || 0;
  const scalePadding = row?.[scalePaddingKey] != null ? Number(row[scalePaddingKey]) : row?.scalePadding != null ? Number(row.scalePadding) : 0;
  return scalePadding == 1
    ? num.toFixed(scale) // 强制补零：1.1 → "1.100"
    : String(parseFloat(num.toFixed(scale))); // 不补零：1.100 → "1.1"
};

// 需要格式化小数的列标签（报告值、靶值）
const SCALE_FORMAT_LABELS = ["报告值", "靶值"];

// 固定列配置（质控项目下的子列，使用接口返回字段）
const fixedColumns = [
  { prop: "rowNo", label: "序号", width: 60, align: "center" },
  { prop: "receiveDate", label: "接收日期", minWidth: 100, align: "center" },
  { prop: "itemName", label: "项目名称", minWidth: 100, align: "center" },
  { prop: "shortCode", label: "项目简称", minWidth: 100, align: "center" }
];

// 动态生成列配置（包含二级表头）
const columns = computed(() => {
  // 固定列（质控项目一级表头）
  const cols = [
    {
      label: "质控项目",
      prop: "zkxm",
      align: "center",
      children: fixedColumns
    }
  ];

  // 根据接口返回的dynamicHeaders动态生成批号列（二级表头）
  const headers = props.dynamicHeaders?.length > 0 ? props.dynamicHeaders : [];
  headers.forEach((item, index) => {
    const batchIndex = index + 1;
    let children = [];
    // 根据groupDetail生成子列
    if (item.groupDetail && item.groupDetail.length > 0) {
      children = item.groupDetail.map((detail) => ({
        prop: detail.props,
        label: detail.label,
        minWidth: 80,
        align: "center",
        headerClassName: `batch-header-batch${batchIndex}`,
        // 只有报告值、靶值列才格式化小数
        ...(SCALE_FORMAT_LABELS.includes(detail.label) && {
          format: (row) => formatNumber(row[detail.props], row, batchIndex)
        })
      }));
    }
    cols.push({
      label: item.tableName,
      prop: item.resultId,
      align: "center",
      headerClassName: `batch-header-batch${batchIndex}`,
      children: children
    });
  });

  return cols;
});

// 报告值列单元格染色：列名形如 emptyValue_1，对应取 row.color_1
const cellStyle = ({ row, column }) => {
  const m = column.property?.match(/^emptyValue_(\d+)$/);
  return m ? { color: row[`color_${m[1]}`] || "" } : undefined;
};

// 监听dynamicHeaders变化，刷新表格
// watch(
//   () => props.dynamicHeaders,
//   () => {
//     refreshTable();
//   },
//   { deep: true }
// );

// 获取列表数据API
const getListApi = async (params) => {
  try {
    // 构建compareItems数组
    const compareItems =
      props.selectedRows?.map((row) => ({
        qcMaterialId: row.qcMaterialId || null,
        batchId: row.batchId || "",
        concentrationLevel: row.concentrationLevel || ""
      })) || [];

    // 如果没有选中行，返回空数据
    if (compareItems.length === 0) {
      return {
        code: 200,
        data: {
          records: [],
          total: 0
        }
      };
    }

    const requestParams = {
      date: props.queryForm?.date || "",
      compareItems: compareItems,
      instrumentId: props.queryForm?.instrumentId
    };

    const res = await getCompareInfoDetails(requestParams);
    if (res.code === 200 && res.data && res.data.length > 0) {
      // 处理返回数据，添加序号
      const records = res.data.map((item, idx) => ({
        ...item,
        rowNo: idx + 1
      }));
      return {
        code: 200,
        data: {
          records: records,
          total: records.length
        }
      };
    }
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  } catch (error) {
    console.error("获取对比信息表格数据失败:", error);
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }
};

// 行点击事件
const onRowClick = (row) => {
  selectedRow.value = row;
};

// 刷新表格
const refreshTable = (reset = false) => {
  tableRef.value?.getList({}, reset);
};

// 暴露方法给父组件
defineExpose({
  refreshTable
});

onMounted(() => {
  refreshTable();
});
</script>

<style lang="scss" scoped>
.dbxx-container {
  // 动态批号列表头背景色（只有表头有颜色）
  :deep(.el-table) {
    // 批号1 - 绿色背景
    th.batch-header-batch1 {
      background-color: #e8f5e9 !important;
    }

    // 批号2 - 橙色背景
    th.batch-header-batch2 {
      background-color: #fff3e0 !important;
    }

    // 批号3 - 红色背景
    th.batch-header-batch3 {
      background-color: #ffebee !important;
    }
  }
}
</style>
