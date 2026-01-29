<template>
  <div class="h-full w-full flex flex-col overflow-hidden p-[12px]">
    <!-- 操作栏 -->
    <div class="flex items-center gap-3 mb-3 flex-wrap">
      <!-- 左侧按钮组 -->
      <div class="flex gap-2">
        <el-button type="primary" @click="handleAdopt">采用结果</el-button>
        <el-button type="primary" @click="handleAdoptAndRegister">采用结果并复检登记</el-button>
      </div>

      <!-- 右侧筛选区 -->
      <div class="ml-auto flex items-center gap-3">
        <span class="text-sm text-gray-700">项目</span>
        <el-select v-model="filterProject" placeholder="请选择" clearable class="w-[200px]" @change="handleFilterChange">
          <el-option v-for="item in projectOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>

        <span class="text-sm text-gray-700">检测序号</span>
        <el-input v-model="filterSeqNo" placeholder="请输入" clearable class="w-[150px]" @change="handleFilterChange" />

        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md">
      <ShowTable ref="tableRef" class="flex-1" :columns="columns" :data="tableData" :pagination-is-show="false"
        :is-show-selection="true" :index-type="false" @handleSelectionChange="handleSelectionChange">
        <template #sfcy="{ row }">
          <el-tag :type="row.sfcy === 1 ? 'success' : 'info'" size="small">
            {{ row.sfcy === 1 ? '是' : '否' }}
          </el-tag>
        </template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import ShowTable from '@/components/showTable/index.vue';
import { http } from '@/api/index';

const props = defineProps({
  sampleData: { type: Object, default: null }
});

const tableRef = ref(null);
const tableData = ref([]);
const selectedRows = ref([]);
const filterProject = ref('');
const filterSeqNo = ref('');
const projectOptions = ref([]);

// 表格列配置
const columns = [
  { prop: 'sfcy', label: '是否采用', width: 100 },
  { prop: 'dyxm', label: '对应项目', minWidth: 150, showOverflowTooltip: true },
  { prop: 'jyjg', label: '检验结果', minWidth: 120 },
  { prop: 'jgxh', label: '结果序号', minWidth: 100 }
];

// 清空数据
const clearAllData = () => {
  tableData.value = [];
  selectedRows.value = [];
  projectOptions.value = [];
  filterProject.value = '';
  filterSeqNo.value = '';
};

// 查询表格数据
const loadTableData = async () => {
  if (!props.sampleData) {
    tableData.value = [];
    return;
  }

  // ==================== Mock数据（联调时删除） ====================
  tableData.value = [
    { id: 1, sfcy: 1, dyxm: '白细胞计数', jyjg: '6.5', jgxh: '001' },
    { id: 2, sfcy: 0, dyxm: '红细胞计数', jyjg: '4.8', jgxh: '002' },
    { id: 3, sfcy: 1, dyxm: '血红蛋白', jyjg: '145', jgxh: '003' },
    { id: 4, sfcy: 1, dyxm: '血小板计数', jyjg: '220', jgxh: '004' },
    { id: 5, sfcy: 0, dyxm: '中性粒细胞百分比', jyjg: '65.2', jgxh: '005' }
  ];
  return;
  // ==================== Mock数据结束 ====================

  try {
    const response = await http.request('post', '/ybcl/bdyqjg/list', {
      data: {
        ybh: props.sampleData.ybh,
        xm: filterProject.value,
        jcxh: filterSeqNo.value
      }
    });

    if (response.code === 200 && response.data) {
      tableData.value = Array.isArray(response.data) ? response.data : [];
    } else {
      tableData.value = [];
    }
  } catch (error) {
    console.error('加载仪器结果失败:', error);
    tableData.value = [];
  }
};

// 加载项目选项
const loadProjectOptions = async () => {
  if (!props.sampleData) {
    projectOptions.value = [];
    return;
  }

  // ==================== Mock数据（联调时删除） ====================
  projectOptions.value = [
    { label: '白细胞计数', value: 1 },
    { label: '红细胞计数', value: 2 },
    { label: '血红蛋白', value: 3 },
    { label: '血小板计数', value: 4 },
    { label: '中性粒细胞百分比', value: 5 }
  ];
  return;
  // ==================== Mock数据结束 ====================

  try {
    const response = await http.request('post', '/ybcl/bdyqjg/projects', {
      data: {
        ybh: props.sampleData.ybh
      }
    });

    if (response.code === 200 && response.data) {
      projectOptions.value = Array.isArray(response.data)
        ? response.data.map(item => ({
          label: item.name || item.label,
          value: item.id || item.value
        }))
        : [];
    } else {
      projectOptions.value = [];
    }
  } catch (error) {
    console.error('加载项目选项失败:', error);
    projectOptions.value = [];
  }
};

// 筛选条件变化
const handleFilterChange = () => {
  // 可以在这里添加实时筛选逻辑
};

// 查询
const handleQuery = () => {
  loadTableData();
};

// 重置
const handleReset = () => {
  filterProject.value = '';
  filterSeqNo.value = '';
  loadTableData();
};

// 表格选择变化
const handleSelectionChange = (rows) => {
  selectedRows.value = rows;
};

// 采用结果
const handleAdopt = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要采用的结果');
    return;
  }

  // ==================== Mock数据（联调时删除） ====================
  ElMessage.success('采用结果成功（Mock）');
  loadTableData();
  return;
  // ==================== Mock数据结束 ====================

  try {
    const response = await http.request('post', '/ybcl/bdyqjg/adopt', {
      data: {
        ids: selectedRows.value.map(row => row.id)
      }
    });

    if (response.code === 200) {
      ElMessage.success('采用结果成功');
      loadTableData();
    }
  } catch (error) {
    console.error('采用结果失败:', error);
    ElMessage.error(error?.message || '采用结果失败');
  }
};

// 采用结果并复检登记
const handleAdoptAndRegister = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要采用的结果');
    return;
  }

  // ==================== Mock数据（联调时删除） ====================
  ElMessage.success('采用结果并复检登记成功（Mock）');
  loadTableData();
  return;
  // ==================== Mock数据结束 ====================

  try {
    const response = await http.request('post', '/ybcl/bdyqjg/adoptAndRegister', {
      data: {
        ids: selectedRows.value.map(row => row.id)
      }
    });

    if (response.code === 200) {
      ElMessage.success('采用结果并复检登记成功');
      loadTableData();
    }
  } catch (error) {
    console.error('操作失败:', error);
    ElMessage.error(error?.message || '操作失败');
  }
};

// 初始化数据
const initData = () => {
  if (props.sampleData) {
    loadProjectOptions();
    loadTableData();
  } else {
    clearAllData();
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

<style scoped lang="scss">
</style>