<template>
  <div class="h-full w-full flex flex-col overflow-hidden p-[12px]">
    <!-- 操作栏 -->
    <div class="flex items-center gap-3 mb-3 flex-wrap">
      <!-- 左侧按钮组 -->
      <div class="flex gap-2">
        <el-button type="primary" @click="handleAdopt" :disabled="props.sampleData?.status !== 1">采用结果</el-button>
        <el-button type="primary" @click="handleAdoptAndRegister" class="!ml-0" :disabled="props.sampleData?.status !== 1">采用结果并复检登记</el-button>
      </div>

      <!-- 右侧筛选区 -->
      <div class="ml-auto flex items-center gap-3">
        <span class="text-sm text-gray-700">项目</span>
        <!-- <el-select v-model="filterProject" placeholder="请选择" clearable class="w-[200px]" @change="handleFilterChange">
          <el-option v-for="item in projectOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select> -->
        <searchSelectVal
          v-model="filterProject"
          placeholder="请选择"
          clearable
          class="!w-[240px]"
          :httpFn="ybjy_ty_bdyqjg_itemList"
          :sendData="{ sampleId: props.sampleData?.id }"
          label="itemName"
          value="itemId"
          listName="data"
          :includeKeyword="false"
          @change="handleFilterChange"
          :defaults="[]"
        />
        <span class="text-sm text-gray-700">检测序号</span>
        <el-input v-model="filterSeqNo" placeholder="请输入" clearable class="w-[150px]" @change="handleFilterChange" />

        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="handleReset" class="!ml-0">重置</el-button>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md">
      <ShowTable ref="tableRef" class="flex-1" :columns="columns" :data="tableData" :pagination-is-show="false" :is-show-selection="true" :index-type="false" @handleSelectionChange="handleSelectionChange">
        <template #isUseName="{ row }">
          <el-tag :type="row.isUse === '1' || row.isUse === 1 ? 'success' : 'info'" size="small">
            {{ row.isUseName || (row.isUse === '1' || row.isUse === 1 ? '是' : '否') }}
          </el-tag>
        </template>
        <template #createTime="{ row }">
          <!-- 接口文档未完全声明时间字段，这里兼容实际返回的不同命名 -->
          {{ row.createTime || row.instrumentDate || row.instrument_date || "-" }}
        </template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import {
  ybjy_ty_bdyqjg_list, //左边列表
  ybjy_ty_bdyqjg_use, //采用结果
  ybjy_ty_bdyqjg_useAndMark, //采用结果并复检登记
  ybjy_ty_bdyqjg_itemList //查询项目列表 下拉数据
} from "@/api/server/ybjy/ybjy_right_ljz";
const props = defineProps({
  sampleData: { type: Object, default: null }
});

const tableRef = ref(null);
const tableData = ref([]);
const selectedRows = ref([]);
const filterProject = ref("");
const filterSeqNo = ref("");
const projectOptions = ref([]);

// 表格列配置（映射到接口字段 SampleItemResultVO）
const columns = [
  { prop: "isUseName", label: "是否采用", width: 100 },
  { prop: "itemName", label: "对应项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "resultValue", label: "检验结果", minWidth: 120 },
  // { prop: "originalValue", label: "原始结果", minWidth: 120 },
  // { prop: "resultStatus", label: "结果状态", minWidth: 120 },
  // { prop: "originalResultStatus", label: "原始结果状态", minWidth: 120 },
  { prop: "sortNo", label: "结果序号", minWidth: 100 },
  { prop: "createTime", label: "上传时间", minWidth: 160, showOverflowTooltip: true },
];

// 清空数据
const clearAllData = () => {
  tableData.value = [];
  selectedRows.value = [];
  projectOptions.value = [];
  filterProject.value = "";
  filterSeqNo.value = "";
};

// 查询表格数据
const loadTableData = async () => {
  if (!props.sampleData) {
    tableData.value = [];
    return;
  }

  try {
    const res = await ybjy_ty_bdyqjg_list({
      sampleId: props.sampleData.id,
      itemId: filterProject.value,
      resultNo: filterSeqNo.value ? parseInt(filterSeqNo.value) : '',
      startTime: "",
      endTime: ""
    });

    if (res?.code === 0 || res?.code === 200) {
      tableData.value = Array.isArray(res.data) ? res.data : [];
    } else {
      ElMessage.error(res?.message || "加载本单仪器结果失败");
      tableData.value = [];
    }
  } catch (error) {
    console.error("加载本单仪器结果失败:", error);
    ElMessage.error("加载本单仪器结果失败，请重试");
    tableData.value = [];
  }
};

// 项目列表通过 searchSelectVal 组件的 httpFn 加载，不需要单独的 loadProjectOptions 函数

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
  filterProject.value = "";
  filterSeqNo.value = "";
  loadTableData();
};

// 表格选择变化
const handleSelectionChange = (rows) => {
  selectedRows.value = rows;
};

// 采用结果
const handleAdopt = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请先选择要采用的结果");
    return;
  }

  try {
    const res = await ybjy_ty_bdyqjg_use({
       ids: selectedRows.value.map((row) => row.id)
    })
    
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("采用结果成功");
      loadTableData();
    } else {
      ElMessage.error(res?.message || "采用结果失败");
    }
  } catch (error) {
    console.error("采用结果失败:", error);
    ElMessage.error("采用结果失败，请重试");
  }
};

// 采用结果并复检登记
const handleAdoptAndRegister = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请先选择要采用的结果");
    return;
  }

  try {
    const res = await ybjy_ty_bdyqjg_useAndMark({
      ids: selectedRows.value.map((row) => row.id)
    });

    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("采用结果并复检登记成功");
      loadTableData();
    } else {
      ElMessage.error(res?.message || "操作失败");
    }
  } catch (error) {
    console.error("操作失败:", error);
    ElMessage.error("操作失败，请重试");
  }
};

// 初始化数据
const initData = () => {
  if (props.sampleData) {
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

// ========== 暴露刷新方法给父组件 ==========
/**
 * 刷新当前 Tab 数据
 * 用于父组件在 tab 切换或样本变化时调用
 */
const refreshData = () => {
  if (props.sampleData?.id) {
    loadTableData();
  }
};

defineExpose({
  refreshData
});
</script>

<style scoped lang="scss"></style>
