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
          <!-- 正常状态按钮 -->
          <template v-if="!isEditing">
            <el-button type="primary" @click="handleClickConfig('add')" :icon="Plus">新增</el-button>
            <el-button @click="handleClickConfig('edit')" :disabled="!selectedTableRow">编辑</el-button>
            <el-button plain @click="handleClickConfig('outOfControl')">失控处理</el-button>
            <el-button type="danger" plain @click="handleClickConfig('delete')" :disabled="!selectedTableRow">删除</el-button>
          </template>
          <!-- 编辑/新增状态按钮 -->
          <template v-else>
            <el-button type="primary" @click="handleClickConfig('save')">保存</el-button>
            <el-button @click="handleClickConfig('cancel')">取消</el-button>
          </template>
        </div>
        <el-radio-group v-model="dataFilter" @change="handleFilterChange">
          <el-radio value="unused">不使用质控数据</el-radio>
          <el-radio value="outOfControl">失控数据不参与计算</el-radio>
        </el-radio-group>
      </div>
      <div class="flex-1 min-h-0">
        <ShowTable ref="tableRef" class="flex-1" :columns="columns" :pagination-is-show="false" :get-list-api="getTableListApi" :highlight-current-row="true" @handleCurrentChange="onTableRowClick">
          <template #acceptDate="{ row }">
            <el-date-picker v-if="row._isNew" v-model="row.acceptDate" type="date" placeholder="选择日期" format="YYYY/MM/DD" value-format="YYYY/MM/DD" style="width: 100%" />
            <span v-else>{{ row.acceptDate }}</span>
          </template>
          <template #acceptTime="{ row }">
            <el-time-picker v-if="row._isNew" v-model="row.acceptTime" placeholder="选择时间" format="HH:mm" value-format="HH:mm" style="width: 100%" />
            <span v-else>{{ row.acceptTime }}</span>
          </template>
          <template #qcData="{ row }">
            <el-input v-if="row._isEditing" v-model="row.qcData" placeholder="请输入报告值" />
            <span v-else>{{ row.qcData }}</span>
          </template>
          <template #isUsed="{ row }">
            <el-select v-if="row._isEditing" v-model="row.isUsed" placeholder="请选择" style="width: 100%">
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
const isEditing = ref(false); // 编辑模式状态
const editingTableData = ref([]); // 编辑前的表格数据备份

// 图表数据
const chartData = ref({
  xAxisData: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
  // yAxisData: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], // 可选：不传则Y轴自动计算
  series: [
    {
      name: "N2S",
      data: [0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4],
      color: "#5470c6"
    },
    {
      name: "N3S",
      data: [0.5, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9],
      color: "#91cc75"
    },
    {
      name: "上线",
      data: [2.0, 2.0, 2.0, 2.0, 2.0, 2.0, 2.0, 2.0, 2.0, 2.0],
      color: "#fac858"
    },
    {
      name: "下线",
      data: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3],
      color: "#ee6666"
    }
  ]
});

// 表格列配置
const columns = [
  { prop: "acceptDate", label: "接受日期", minWidth: 120 },
  { prop: "acceptTime", label: "接受时间", minWidth: 100 },
  { prop: "qcData", label: "报告值", minWidth: 120 },
  { prop: "timeBelow", label: "Sl下限", minWidth: 100 },
  { prop: "timeAbove", label: "Sl上限", minWidth: 100 },
  { prop: "timeBlow", label: "偏离%", minWidth: 100 },
  { prop: "targetValue", label: "靶值", minWidth: 100 },
  { prop: "standardDeviation", label: "标准差", minWidth: 100 },
  { prop: "qcStatus", label: "质控状态", minWidth: 100 },
  { prop: "isUsed", label: "是否使用", minWidth: 100,format: (row) => row.isUsed === 1 ? "是" : "否" },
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

/**
 * 更新图表数据
 */
const updateChartData = async () => {
  try {
    // TODO: 调用接口获取最新的图表数据
    const params = {
      instrumentId: props.selectedRow?.id,
      startDate: props.dateRange?.[0],
      endDate: props.dateRange?.[1],
      dataFilter: dataFilter.value
    };
    console.log("更新图表数据参数：", params);
    
    // 模拟接口返回数据
    // const response = await getChartDataApi(params);
    // chartData.value = response.data;
    
    ElMessage.success("图表数据已更新");
  } catch (error) {
    console.error("更新图表数据失败：", error);
    ElMessage.error("更新图表数据失败");
  }
};

/**
 * 统一按钮处理函数
 * @param {string} type - 操作类型：add/edit/save/cancel/delete/outOfControl
 */
const handleClickConfig = async (type) => {
  switch (type) {
    case 'add':
      // 新增
      const newRow = {
        id: Date.now(),
        sequence: (tableRef.value?.tableData?.length || 0) + 1,
        acceptDate: "",
        acceptTime: "",
        qcData: "",
        isUsed: 1,
        timeBelow: "",
        timeAbove: "",
        timeBlow: "",
        targetValue: "",
        standardDeviation: "",
        qcStatus: "",
        operator: store_sso.ssoData?.data?.name || "",
        remark: "",
        _isEditing: true,
        _isNew: true
      };
      if (tableRef.value?.tableData) {
        // 如果不在编辑模式，先备份数据并进入编辑模式
        if (!isEditing.value) {
          editingTableData.value = JSON.parse(JSON.stringify(tableRef.value.tableData));
          isEditing.value = true;
        }
        tableRef.value.tableData.unshift(newRow); // 添加到表格顶部
        selectedTableRow.value = newRow;
      }
      break;

    case 'edit':
      // 编辑 - 批量编辑模式
      if (!tableRef.value?.tableData || tableRef.value.tableData.length === 0) {
        ElMessage.warning("暂无数据可编辑");
        return;
      }
      // 备份所有表格数据
      editingTableData.value = JSON.parse(JSON.stringify(tableRef.value.tableData));
      // 将所有行设置为可编辑状态
      tableRef.value.tableData.forEach(row => {
        row._isEditing = true;
      });
      isEditing.value = true;
      break;

    case 'save':
      // 保存 - 批量保存
      if (!tableRef.value?.tableData) return;
      
      // 收集所有需要保存的数据
      const dataToSave = [];
      const newRows = [];
      
      for (const row of tableRef.value.tableData) {
        // 新增的数据验证
        if (row._isNew) {
          if (!row.acceptDate) {
            ElMessage.warning("请填写所有新增数据的接受日期");
            return;
          }
          if (!row.acceptTime) {
            ElMessage.warning("请填写所有新增数据的接受时间");
            return;
          }
          if (!row.qcData) {
            ElMessage.warning("请填写所有新增数据的报告值");
            return;
          }
          newRows.push({
            acceptDate: row.acceptDate,
            acceptTime: row.acceptTime,
            qcData: row.qcData,
            isUsed: row.isUsed,
            remark: row.remark
          });
        } else {
          // 编辑的数据：只收集修改过的字段
          const originalRow = editingTableData.value.find(r => r.id === row.id);
          if (originalRow) {
            const hasChanges = 
              row.qcData !== originalRow.qcData ||
              row.isUsed !== originalRow.isUsed ||
              row.remark !== originalRow.remark;
            
            if (hasChanges) {
              dataToSave.push({
                id: row.id,
                qcData: row.qcData,
                isUsed: row.isUsed,
                remark: row.remark
              });
            }
          }
        }
      }

      // 如果没有任何修改
      if (dataToSave.length === 0 && newRows.length === 0) {
        ElMessage.info("没有数据需要保存");
        // 退出编辑模式
        tableRef.value.tableData.forEach(row => {
          row._isEditing = false;
        });
        isEditing.value = false;
        editingTableData.value = [];
        return;
      }

      try {
        // TODO: 调用批量保存接口
        const params = {
          updateList: dataToSave,
          addList: newRows
        };
        console.log("批量保存数据：", params);
        
        // 模拟保存成功
        const successMsg = [];
        if (newRows.length > 0) successMsg.push(`新增${newRows.length}条`);
        if (dataToSave.length > 0) successMsg.push(`修改${dataToSave.length}条`);
        ElMessage.success(`保存成功${successMsg.length > 0 ? '：' + successMsg.join('，') : ''}`);
        
        // 退出编辑模式
        tableRef.value.tableData.forEach(row => {
          row._isEditing = false;
          delete row._isNew;
        });
        isEditing.value = false;
        editingTableData.value = [];
        
        // 刷新表格数据
        refreshTable();
        
        // 更新图表数据
        await updateChartData();
      } catch (error) {
        ElMessage.error("保存失败");
      }
      break;

    case 'cancel':
      // 取消 - 批量取消
      if (!tableRef.value?.tableData) return;
      
      // 移除所有新增的行
      tableRef.value.tableData = tableRef.value.tableData.filter(row => !row._isNew);
      
      // 恢复所有编辑行的原始数据
      tableRef.value.tableData.forEach(row => {
        const originalRow = editingTableData.value.find(r => r.id === row.id);
        if (originalRow) {
          Object.assign(row, originalRow);
        }
        row._isEditing = false;
      });
      
      isEditing.value = false;
      editingTableData.value = [];
      selectedTableRow.value = null;
      break;

    case 'delete':
      // 删除
      if (!selectedTableRow.value) return;
      try {
        await ElMessageBox.confirm("确认删除该质控数据？", "提示", {
          type: "warning",
          confirmButtonText: "确定",
          cancelButtonText: "取消"
        });
        // TODO: 调用删除接口
        console.log("删除数据ID：", selectedTableRow.value.id);
        ElMessage.success("删除成功");
        selectedTableRow.value = null;
        refreshTable();
      } catch (e) {
        // 取消删除
      }
      break;

    case 'outOfControl':
      // 失控处理 - 批量操作
      if (!tableRef.value?.tableData || tableRef.value.tableData.length === 0) {
        ElMessage.warning("暂无数据");
        return;
      }
      
      // 筛选出所有失控状态的数据
      const outOfControlData = tableRef.value.tableData.filter(row => row.qcStatus === "失控");
      
      if (outOfControlData.length === 0) {
        ElMessage.info("当前没有失控数据需要处理");
        return;
      }
      
      try {
        await ElMessageBox.confirm(
          `检测到 ${outOfControlData.length} 条失控数据，是否进行批量处理？`,
          "失控处理确认",
          {
            type: "warning",
            confirmButtonText: "确定处理",
            cancelButtonText: "取消",
            distinguishCancelAndClose: true
          }
        );
        
        // TODO: 调用失控处理接口
        const params = {
          ids: outOfControlData.map(row => row.id),
          handleType: "batch", // 批量处理标识
          operator: store_sso.ssoData?.data?.name || ""
        };
        console.log("批量失控处理参数：", params);
        
        // 模拟处理成功
        ElMessage.success(`成功处理 ${outOfControlData.length} 条失控数据`);
        
        // 刷新表格和图表
        refreshTable();
        await updateChartData();
      } catch (error) {
        if (error === 'cancel' || error === 'close') {
          // 用户取消操作
          return;
        }
        ElMessage.error("失控处理失败");
      }
      break;

    default:
      console.warn(`未知操作类型: ${type}`);
  }
};
const onTableRowClick = (row) => {
  // 编辑模式下阻止切换选中行
  if (isEditing.value) {
    ElMessage.warning("请先保存或取消当前操作");
    return;
  }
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
