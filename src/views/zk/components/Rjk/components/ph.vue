<template>
  <div class="ph-container h-full flex flex-col overflow-hidden">
    <ShowTable
      class="pb-3"
      ref="tableRef"
      :columns="columns"
      :highlight-current-row="true"
      :pagination-is-show="false"
      :get-list-api="getListApi"
      @handleCurrentChange="onRowClick"
    >
      <!-- 质控状态 -->
      <template #outOfControlFlag="{ row }">
        <el-tag v-if="row.outOfControlFlag === 0" type="success" size="small">在控</el-tag>
        <el-tag v-else-if="row.outOfControlFlag === 1" type="danger" size="small">失控</el-tag>
        <el-tag v-else-if="row.outOfControlFlag === 2" type="warning" size="small">警告</el-tag>
        <span v-else>-</span>
      </template>
      <!-- 失控规则 -->
      <template #outOfIsProcessed="{ row }">
        <span v-if="row.ruleName" class="text-[#F5222D]">{{ row.ruleName }}</span>
        <span v-else>-</span>
      </template>
    </ShowTable>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { Plus } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import {
  getCompareInfxoGroupDetail, //相关信息-动态tab的表格明细
} from "@/api/server/zk/rjk.js";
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
    default: ''
  }
});

// 表格引用
const tableRef = ref();

// 选中行
const selectedRow = ref(null);

// 全量列配置（使用接口字段）
const columns = [
  { prop: "receiveDate", label: "接收日期", minWidth: 100 },
  { prop: "receiveTime", label: "接收时间", minWidth: 100 },
  { prop: "checkSituation", label: "检测情况", minWidth: 100 },
  { prop: "itemName", label: "项目名称", minWidth: 100 },
  { prop: "shortCode", label: "项目简称", minWidth: 100 },
  { prop: "emptyValue", label: "报告值", minWidth: 80 },
  { prop: "measuredValue", label: "仪器结果", minWidth: 100 },
  { prop: "targetValue", label: "靶值", minWidth: 80 },
  { prop: "stdDev", label: "标准差", minWidth: 80 },
  { prop: "cvValue", label: "CV", minWidth: 60 },
  { prop: "allowCvValue", label: "允许CV", minWidth: 80 },
  { prop: "teaValue", label: "TEa", minWidth: 60 },
  { prop: "allowTeaValue", label: "允许TEa", minWidth: 80 },
  { prop: "outOfControlFlag", label: "质控状态", minWidth: 80, slot: "outOfControlFlag" },
  { prop: "outOfIsProcessed", label: "失控规则", minWidth: 100, slot: "outOfIsProcessed" },
  { prop: "qualitativeDesc", label: "定性描述", minWidth: 120 },
  { prop: "qcOperatorName", label: "操作者", minWidth: 80 },
  { prop: "auditStatus", label: "审核状态", minWidth: 80 },
  { prop: "processedUserName", label: "处理人", minWidth: 80 },
  { prop: "auditUserName", label: "审核", minWidth: 80 },
  { prop: "remark", label: "备注", minWidth: 100 }
];

// 生成模拟数据（使用接口字段）
const getMockData = () => {
  return [
    { id: 1, receiveDate: "2025-01-01", receiveTime: "07:00:32", checkSituation: "正常检测", itemName: "白细胞", shortCode: "WBC", emptyValue: 23.2, measuredValue: 23.1, targetValue: "23.0", stdDev: 0.5, cvValue: 2.1, allowCvValue: 5.0, teaValue: 10.0, allowTeaValue: 15.0, outOfControlFlag: 0, ruleName: "", qualitativeDesc: "", qcOperatorName: "张三", auditStatus: 1, processedUserName: "", auditUserName: "李四", remark: "" },
    { id: 2, receiveDate: "2025-01-01", receiveTime: "07:01:32", checkSituation: "警告未处理", itemName: "红细胞", shortCode: "RBC", emptyValue: 4.5, measuredValue: 4.6, targetValue: "4.5", stdDev: 0.2, cvValue: 4.4, allowCvValue: 5.0, teaValue: 8.0, allowTeaValue: 12.0, outOfControlFlag: 2, ruleName: "1-2S", qualitativeDesc: "", qcOperatorName: "张三", auditStatus: 0, processedUserName: "", auditUserName: "", remark: "" },
    { id: 3, receiveDate: "2025-01-01", receiveTime: "07:02:32", checkSituation: "失控未处理", itemName: "血红蛋白", shortCode: "HGB", emptyValue: 135, measuredValue: 138, targetValue: "130", stdDev: 3.0, cvValue: 6.2, allowCvValue: 5.0, teaValue: 10.0, allowTeaValue: 15.0, outOfControlFlag: 1, ruleName: "1-3S", qualitativeDesc: "偏高", qcOperatorName: "李四", auditStatus: 0, processedUserName: "", auditUserName: "", remark: "" },
    { id: 4, receiveDate: "2025-01-01", receiveTime: "07:03:32", checkSituation: "正常检测", itemName: "血小板", shortCode: "PLT", emptyValue: 200, measuredValue: 198, targetValue: "195", stdDev: 8.0, cvValue: 4.1, allowCvValue: 6.0, teaValue: 12.0, allowTeaValue: 18.0, outOfControlFlag: 0, ruleName: "", qualitativeDesc: "", qcOperatorName: "王五", auditStatus: 1, processedUserName: "", auditUserName: "赵六", remark: "" },
    { id: 5, receiveDate: "2025-01-01", receiveTime: "07:04:32", checkSituation: "未按时检测", itemName: "淋巴细胞", shortCode: "LYM", emptyValue: null, measuredValue: null, targetValue: "", stdDev: null, cvValue: null, allowCvValue: null, teaValue: null, allowTeaValue: null, outOfControlFlag: null, ruleName: "", qualitativeDesc: "", qcOperatorName: "", auditStatus: 0, processedUserName: "", auditUserName: "", remark: "" }
  ].map((item, index) => ({ ...item, rowNo: index + 1 }));
};

// 获取列表数据API
const getListApi = async (params) => {
  try {
    const requestParams = {
      instrumentId: props.instrumentInfo?.id || 0,
      batchId: props.batchInfo?.batchId || '',
      concentrationLevel: props.batchInfo?.concentrationLevel || '',
      // qcMaterialId: props.batchInfo?.resultId || 0,
      date: props.date || ''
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
    }
    // 接口无数据时使用模拟数据
    const mockRecords = getMockData();
    return {
      code: 200,
      data: {
        records: mockRecords,
        total: mockRecords.length
      }
    };
  } catch (error) {
    console.error('获取动态tab表格数据失败:', error);
    // 接口报错时使用模拟数据
    const mockRecords = getMockData();
    return {
      code: 200,
      data: {
        records: mockRecords,
        total: mockRecords.length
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
.ph-container {
  padding: 0px 12px;
}
</style>