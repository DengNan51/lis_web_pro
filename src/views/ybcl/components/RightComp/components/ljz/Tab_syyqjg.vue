<template>
  <div class=" h-full w-full flex flex-col overflow-hidden p-[12px]">
    <!-- 筛选栏 -->
    <div class="flex items-center gap-4 mb-3 flex-wrap">
      <span class="text-sm text-gray-700">仪器</span>
      <el-select v-model="filterInstrument" placeholder="请选择" clearable class="w-[200px]" @change="handleFilterChange">
        <el-option v-for="item in instrumentOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>

      <span class="text-sm text-gray-700">仪器检验日期</span>
      <el-date-picker v-model="filterDate" type="date" placeholder="请选择日期" format="YYYY/MM/DD" value-format="YYYY-MM-DD"
        class="w-[200px]" @change="handleFilterChange" />

      <span class="text-sm text-gray-700">仪器样本号</span>
      <el-input v-model="filterSampleNo" placeholder="请输入" clearable class="w-[200px]" @change="handleFilterChange" />

      <el-button type="primary" @click="handleQuery">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <!-- 主体区域：左右分栏 -->
    <div class="flex-1 flex gap-3 overflow-hidden min-h-0">
      <!-- 左侧：仪器样本列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="px-3 py-2 bg-gray-50 border-b border-[#e5e6eb] font-semibold text-sm">
          仪器样本列表
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="leftTableRef" class="flex-1" :columns="leftColumns" :data="leftTableData"
            :highlight-current-row="true" :pagination-is-show="false" @handleCurrentChange="onLeftRowClick" />
        </div>
      </div>

      <!-- 右侧：仪器项目结果列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="px-3 py-2 bg-gray-50 border-b border-[#e5e6eb] font-semibold text-sm">
          仪器项目结果列表
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="rightTableRef" class="flex-1" :columns="rightColumns" :data="rightTableData"
            :pagination-is-show="false" :index-type="true" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from 'vue';
import ShowTable from '@/components/showTable/index.vue';
import { http } from '@/api/index';

const props = defineProps({
  sampleData: { type: Object, default: null }
});

const leftTableRef = ref(null);
const rightTableRef = ref(null);
const leftTableData = ref([]);
const rightTableData = ref([]);
const selectedRow = ref(null);

// 筛选条件
const filterInstrument = ref('');
const filterDate = ref('');
const filterSampleNo = ref('');
const instrumentOptions = ref([]);

// 左侧表格列配置
const leftColumns = [
  { prop: 'yqjyrq', label: '仪器检验日期', minWidth: 120 },
  { prop: 'xbh', label: '样本号', minWidth: 100 },
  { prop: 'tmh', label: '条码号', minWidth: 150, showOverflowTooltip: true }
];

// 右侧表格列配置
const rightColumns = [
  { prop: 'xmmc', label: '项目名称', minWidth: 120, showOverflowTooltip: true },
  { prop: 'bgjg', label: '报告结果', minWidth: 100 },
  { prop: 'ysjg', label: '原始结果', minWidth: 100 },
  { prop: 'ysjgzt', label: '原始结果状态', minWidth: 120 },
  { prop: 'jgzt', label: '结果状态', minWidth: 100 },
  { prop: 'jgxh', label: '结果序号', minWidth: 100 }
];

// 加载仪器选项
const loadInstrumentOptions = async () => {
  // ==================== Mock数据（联调时删除） ====================
  instrumentOptions.value = [
    { label: '血球分析仪-01', value: 1 },
    { label: '生化分析仪-02', value: 2 },
    { label: '尿液分析仪-03', value: 3 },
    { label: '免疫分析仪-04', value: 4 }
  ];
  return;
  // ==================== Mock数据结束 ====================

  try {
    const response = await http.request('post', '/ybcl/syyqjg/instruments', {
      data: {}
    });

    if (response.code === 200 && response.data) {
      instrumentOptions.value = Array.isArray(response.data)
        ? response.data.map(item => ({
          label: item.name || item.label,
          value: item.id || item.value
        }))
        : [];
    }
  } catch (error) {
    console.error('加载仪器选项失败:', error);
    instrumentOptions.value = [];
  }
};

// 清空数据
const clearAllData = () => {
  leftTableData.value = [];
  rightTableData.value = [];
  selectedRow.value = null;
};

// 默认选中第一行
const selectFirstRow = async () => {
  if (leftTableData.value.length === 0) {
    clearAllData();
    return;
  }

  await nextTick();
  const firstRow = leftTableData.value[0];
  leftTableRef.value?.elTableRef?.setCurrentRow(firstRow);
  selectedRow.value = firstRow;
  await loadRightTableData(firstRow);
};

// 加载左侧表格数据
const loadLeftTableData = async () => {
  if (!props.sampleData) {
    clearAllData();
    return;
  }

  // ==================== Mock数据（联调时删除） ====================
  leftTableData.value = [
    { id: 1, yqjyrq: '2024-01-20 08:30', xbh: 'S001', tmh: 'BC20240120001' },
    { id: 2, yqjyrq: '2024-01-20 09:15', xbh: 'S002', tmh: 'BC20240120002' },
    { id: 3, yqjyrq: '2024-01-20 10:00', xbh: 'S003', tmh: 'BC20240120003' },
    { id: 4, yqjyrq: '2024-01-20 11:30', xbh: 'S004', tmh: 'BC20240120004' }
  ];
  await selectFirstRow();
  return;
  // ==================== Mock数据结束 ====================

  try {
    const response = await http.request('post', '/ybcl/syyqjg/sampleList', {
      data: {
        ybh: props.sampleData.ybh,
        yqid: filterInstrument.value,
        jyrq: filterDate.value,
        yqybh: filterSampleNo.value
      }
    });

    if (response.code === 200 && response.data) {
      leftTableData.value = Array.isArray(response.data) ? response.data : [];
      await selectFirstRow();
    } else {
      clearAllData();
    }
  } catch (error) {
    console.error('加载仪器样本列表失败:', error);
    clearAllData();
  }
};

// 加载右侧表格数据
const loadRightTableData = async (row) => {
  if (!row) {
    rightTableData.value = [];
    return;
  }

  // ==================== Mock数据（联调时删除） ====================
  rightTableData.value = [
    { id: 1, xmmc: '白细胞', bgjg: '6.5', ysjg: '6.52', ysjgzt: '正常', jgzt: '合格', jgxh: '001' },
    { id: 2, xmmc: '红细胞', bgjg: '4.8', ysjg: '4.82', ysjgzt: '正常', jgzt: '合格', jgxh: '002' },
    { id: 3, xmmc: '血红蛋白', bgjg: '145', ysjg: '145.3', ysjgzt: '正常', jgzt: '合格', jgxh: '003' },
    { id: 4, xmmc: '血小板', bgjg: '220', ysjg: '220.5', ysjgzt: '正常', jgzt: '合格', jgxh: '004' },
    { id: 5, xmmc: '中性粒细胞', bgjg: '65.2', ysjg: '65.18', ysjgzt: '正常', jgzt: '合格', jgxh: '005' }
  ];
  return;
  // ==================== Mock数据结束 ====================

  try {
    const response = await http.request('post', '/ybcl/syyqjg/resultList', {
      data: {
        yqybid: row.id
      }
    });

    if (response.code === 200 && response.data) {
      rightTableData.value = Array.isArray(response.data) ? response.data : [];
    }
  } catch (error) {
    console.error('加载仪器结果列表失败:', error);
    rightTableData.value = [];
  }
};

// 左侧行点击事件
const onLeftRowClick = (row) => {
  if (!row) return;
  selectedRow.value = row;
  loadRightTableData(row);
};

// 筛选条件变化
const handleFilterChange = () => {
  // 可以在这里添加实时筛选逻辑
};

// 查询
const handleQuery = () => {
  loadLeftTableData();
};

// 重置
const handleReset = () => {
  filterInstrument.value = '';
  filterDate.value = '';
  filterSampleNo.value = '';
  loadLeftTableData();
};

// 初始化数据
const initData = () => {
  if (props.sampleData) {
    loadInstrumentOptions();
    loadLeftTableData();
  } else {
    clearAllData();
    filterInstrument.value = '';
    filterDate.value = '';
    filterSampleNo.value = '';
  }
};

// 监听 sampleData 变化
watch(
  () => props.sampleData,
  () => initData(),
  { deep: true }
);

onMounted(() => {
  initData();
});
</script>

<style scoped lang="scss"></style>