<template>
  <div class="ph-container h-full flex flex-col overflow-hidden">
    <ShowTable class="pb-3" ref="tableRef" :columns="columns" :highlight-current-row="true" :pagination-is-show="false" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
      <template #emptyValue="{ row }">
        <span :style="{ color: getStatusColor(row?.outOfControlFlag) }">{{ formatNumber(row.emptyValue, row) }}</span>
      </template>
      <!-- 质控状态 -->
      <template #outOfControlFlagName="{ row }">
        <span class="px-2 py-1 text-white text-[12px]" :style="{ backgroundColor: getStatusColor(row?.outOfControlFlag) }">
          {{ row.outOfControlFlagName }}
        </span>
      </template>
      <!-- 失控规则 -->
      <!--<template #outOfIsProcessed="{ row }">-->
      <!--  <span v-if="row.ruleName" class="text-[#F5222D]">{{ row.ruleName }}</span>-->
      <!--  <span v-else>-</span>-->
      <!--</template>-->
    </ShowTable>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { Plus } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import {
  getCompareInfxoGroupDetail //相关信息-动态tab的表格明细
} from "@/api/server/zk/rjk.js";
import LOCAL_DICTS from "@/stores/localDicts.js";
// 接收父组件传递的批号信息、仪器信息和日期
const props = defineProps({
  batchInfo: {
    type: Object,
    default: null
  },
  instrumentInfo: {
    type: Object,
    default: null
  },
  date: {
    type: String,
    default: ""
  }
});

// 表格引用
const tableRef = ref();

// 选中行
const selectedRow = ref(null);

const getEmptyValueColor = (flag) => {
  if (flag === 0) return "#67c23a";
  if (flag === 1) return "#F56C6C";
  if (flag === 2) return "#E6A23C";
  return "";
};

/**
 * 数字小数点补全格式化
 * row.scalePadding: 1 = 强制补零；0 = 不补零
 * row.scale: 保留小数位数
 */
const formatNumber = (val, row) => {
  if (!val) return "";
  const num = Number(val);
  if (isNaN(num)) return val;
  const scale = Number(row?.scale) || 0;
  return row?.scalePadding == 1 ? num.toFixed(scale) : String(parseFloat(num.toFixed(scale)));
};

// 全量列配置（使用接口字段）
const columns = [
  { prop: "receiveDate", label: "接收日期", minWidth: 100 },
  { prop: "receiveTime", label: "接收时间", minWidth: 100 },
  { prop: "checkSituation", label: "检测情况", minWidth: 100 },
  { prop: "itemName", label: "项目名称", minWidth: 100 },
  { prop: "shortCode", label: "项目简称", minWidth: 100 },
  { prop: "emptyValue", label: "报告值", minWidth: 80, slot: "emptyValue" },
  { prop: "measuredValue", label: "仪器结果", minWidth: 100, format: (row) => formatNumber(row.measuredValue, row) },
  { prop: "targetValue", label: "靶值", minWidth: 80, format: (row) => formatNumber(row.targetValue, row) },
  { prop: "stdDev", label: "标准差", minWidth: 80, format: (row) => formatNumber(row.stdDev, row) },
  { prop: "cvValue", label: "CV", minWidth: 60, format: (row) => formatNumber(row.cvValue, row) },
  { prop: "allowCvValue", label: "允许CV", minWidth: 80, format: (row) => formatNumber(row.allowCvValue, row) },
  { prop: "teaValue", label: "TEa", minWidth: 60, format: (row) => formatNumber(row.teaValue, row) },
  { prop: "allowTeaValue", label: "允许TEa", minWidth: 80, format: (row) => formatNumber(row.allowTeaValue, row) },
  { prop: "outOfControlFlagName", label: "质控状态", minWidth: 80, slot: "outOfControlFlagName" },
  { prop: "ruleName", label: "失控规则", minWidth: 100 },
  { prop: "qualitativeDesc", label: "定性描述", minWidth: 120 },
  { prop: "qcOperatorName", label: "操作者", minWidth: 80 },
  { prop: "outOfHandlerUserName", label: "处理人", minWidth: 80 },
  { prop: "auditStatusName", label: "审核状态", minWidth: 80 },
  { prop: "auditUserName", label: "审核人", minWidth: 80 },
  { prop: "remark", label: "备注", minWidth: 100 }
];

// 获取列表数据API
const getListApi = async (params) => {
  try {
    if (!props.instrumentInfo?.id || !props.batchInfo?.batchId) {
      return {
        code: 200,
        data: {
          records: [],
          total: 0
        }
      };
    }
    const requestParams = {
      instrumentId: props.instrumentInfo?.id || 0,
      batchId: props.batchInfo?.batchId || "",
      concentrationLevel: props.batchInfo?.concentrationLevel || "",
      // qcMaterialId: props.batchInfo?.resultId || 0,
      date: props.date || "",
      showUnusedData: 0
    };
    const res = await getCompareInfxoGroupDetail(requestParams);
    if (res.code === 200 && res.data && res.data.length > 0) {
      const records = res.data.map((item, index) => ({
        ...item,
        rowNo: index + 1
      }));
      return {
        code: 200,
        data: {
          records: records,
          total: records.length
        }
      };
    } else {
      return {
        code: 200,
        data: {
          records: [],
          total: 0
        }
      };
    }
  } catch (error) {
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
// 获取状态颜色
const getStatusColor = (status) => {
  if (status === null || status === undefined) {
    return;
  }
  const val = Number(status);
  const list = LOCAL_DICTS?.ZKZT_COLORS || [];
  const hit = list.find((x) => Number(x?.value) === val);
  return hit?.color || "#999";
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
.ph-container {
  padding: 0px 12px;
}
</style>
