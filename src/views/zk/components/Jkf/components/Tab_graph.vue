<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 16:40:41
 * @Description: 即刻法-图形页签
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <!-- Echarts 图表 -->
    <div class="h-[450px] border border-[#e5e6eb] rounded-md mb-[12px]">
      <Line_echarts ref="chartRef" :chart-data="chartData" />
    </div>

    <!-- 详细数据 -->
    <div class="flex-1 min-h-0 flex flex-col">
      <div class="mb-[12px]">
        <span class="text-[14px] text-[#333] font-semibold">详细数据</span>
      </div>
      <div class="flex items-center gap-2 mb-[12px]">
        <div class="flex mr-[12px]">
          <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
          <!-- 保存按钮 -->
          <el-button type="primary" @click="handleSave">保存</el-button>
          <!-- 失控处理按钮 -->
          <el-button plain @click="handleOutOfControl">失控处理</el-button>
          <el-button type="danger" plain @click="handleDelete" :disabled="!selectedTableRow">删除</el-button>
        </div>
        <el-radio-group v-model="dataFilter" @change="handleFilterChange">
          <el-radio value="unused">不使用质控数据</el-radio>
          <el-radio value="outOfControl">失控数据不参与计算</el-radio>
        </el-radio-group>
      </div>
      <div class="flex-1 min-h-0">
        <ShowTable ref="tableRef" class="flex-1" :columns="columns" :pagination-is-show="false" :get-list-api="getTableListApi" :highlight-current-row="true" @handleCurrentChange="onTableRowClick">
          <template #qcData="{ row }">
            <el-input v-if="row._isEditing" v-model="row.qcData" placeholder="请输入质控数据" />
            <span v-else>{{ row.qcData }}</span>
          </template>
          <template #isUsed="{ row }">
            <el-select v-if="row._isEditing" v-model="row.isUsed" placeholder="请选择">
              <el-option label="是" :value="1" />
              <el-option label="否" :value="0" />
            </el-select>
            <span v-else>{{ row.isUsed === 1 ? "是" : "否" }}</span>
          </template>
          <template #remark="{ row }">
            <el-input v-if="row._isEditing" v-model="row.remark" placeholder="请输入备注" />
            <span v-else>{{ row.remark }}</span>
          </template>
          <template #qcStatus="{ row }">
            <el-tag class="w-full" v-if="row.qcStatus" :type="row.qcStatus === '在控' ? 'success' : row.qcStatus === '警告' ? 'warning' : 'danger'" size="small">
              {{ row.qcStatus }}
            </el-tag>
          </template>
        </ShowTable>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import Line_echarts from "@/views/zk/echarts/Line_echarts/Line_echarts.vue";
import { useSso } from "@/stores/sso.js";
const store_sso = useSso();

const props = defineProps({
  selectedRow: { type: Object, required: true },
  dateRange: { type: Array, default: () => [] }
});

const chartRef = ref();
const tableRef = ref();
const selectedTableRow = ref(null);
const dataFilter = ref("unused");

// 图表数据
const chartData = ref({
  xAxisData: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
  series: [
    {
      name: "N2S",
      data: [0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4],
      color: "#5470c6"
    },
    {
      name: "N3S",
      data: [1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9],
      color: "#91cc75"
    },
    {
      name: "上线",
      data: [2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5],
      color: "#fac858"
    },
    {
      name: "下线",
      data: [3.0, 3.0, 3.0, 3.0, 3.0, 3.0, 3.0, 3.0, 3.0, 3.0],
      color: "#ee6666"
    }
  ]
});

// 表格列配置
const columns = [
  { prop: "acceptDate", label: "接受日期", minWidth: 120 },
  { prop: "acceptTime", label: "接受时间", minWidth: 100 },
  { prop: "qcData", label: "质控数据", minWidth: 120 },
  { prop: "timeBelow", label: "Sl下限", minWidth: 100 },
  { prop: "timeAbove", label: "Sl上限", minWidth: 100 },
  { prop: "timeBlow", label: "偏离%", minWidth: 100 },
  { prop: "targetValue", label: "靶值", minWidth: 100 },
  { prop: "standardDeviation", label: "标准差", minWidth: 100 },
  { prop: "qcStatus", label: "质控状态", minWidth: 100 },
  { prop: "isUsed", label: "是否使用", minWidth: 100 },
  { prop: "operator", label: "操作者", minWidth: 100 },
  { prop: "remark", label: "备注", minWidth: 150 }
];

/**
 * 获取表格数据（Mock）
 */
const getTableListApi = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          sequence: 1,
          qcDate: "2022/10/24",
          qcTime: "08:30",
          qcData: "2.5",
          isUsed: 1,
          timeBelow: "1.5",
          timeAbove: "3.5",
          qcStatus: "在控",
          resultPercent: "95%",
          standardDeviation: "0.5",
          operator: "张三",
          remark: "",
          _isEditing: false
        },
        {
          id: 2,
          sequence: 2,
          qcDate: "2022/10/25",
          qcTime: "09:00",
          qcData: "2.8",
          isUsed: 1,
          timeBelow: "1.5",
          timeAbove: "3.5",
          qcStatus: "警告",
          resultPercent: "92%",
          standardDeviation: "0.6",
          operator: "李四",
          remark: "",
          _isEditing: false
        },
        {
          id: 3,
          sequence: 3,
          qcDate: "2022/10/26",
          qcTime: "10:15",
          qcData: "3.8",
          isUsed: 0,
          timeBelow: "1.5",
          timeAbove: "3.5",
          qcStatus: "失控",
          resultPercent: "88%",
          standardDeviation: "0.8",
          operator: "王五",
          remark: "数据异常",
          _isEditing: false
        }
      ];

      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 200);
  });
};

const refreshTable = () => {
  tableRef.value?.getList({}, true);
};

const handleFilterChange = () => {
  // TODO: 根据筛选条件调用接口刷新数据
  refreshTable();
};

const handleAdd = () => {
  const newRow = {
    id: Date.now(),
    sequence: (tableRef.value?.tableData?.length || 0) + 1,
    qcDate: "",
    qcTime: "",
    qcData: "",
    isUsed: 1,
    timeBelow: "",
    timeAbove: "",
    qcStatus: "",
    resultPercent: "",
    standardDeviation: "",
    operator: store_sso.ssoData?.data?.name,
    remark: "",
    _isEditing: true,
    _isNew: true
  };

  // 添加到表格数据
  if (tableRef.value?.tableData) {
    tableRef.value.tableData.push(newRow);
  }
};

const handleDelete = async () => {
  if (!selectedTableRow.value) return;
  try {
    await ElMessageBox.confirm("确认删除该质控数据？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
    // TODO: 调用删除接口
    ElMessage.success("删除成功");
    refreshTable();
  } catch (e) {
    // 取消删除
  }
};
//保存
const handleSave = () => {
  console.log(tableRef.value?.tableData, 111111111111);
};
//失控处理
const handleOutOfControl = () => {
  console.log(tableRef.value?.tableData, 111111111111);
};
const onTableRowClick = (row) => {
  selectedTableRow.value = row;
};

watch(
  () => props.selectedRow,
  () => {
    refreshTable();
  }
);

watch(
  () => props.dateRange,
  () => {
    refreshTable();
  }
);

onMounted(() => {
  refreshTable();
});
</script>

<style scoped lang="scss"></style>
