<template>
  <div class="zkxx h-full flex flex-1 flex-col overflow-hidden">
    <div class="zkxx_top flex-1 flex flex-col overflow-hidden min-h-0 px-3">
      <ShowTable class="flex-1" ref="tableRef" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick" :is-show-selection="true"  @handleSelectionChange="handleSelectionChange"/>
    </div>
    <div class="zkxx_bottom flex-1 flex flex-col overflow-hidden min-h-0">
      <div class="flex items-center">
        <el-tabs v-model="activeTab" class="flex-1">
          <el-tab-pane v-for="(t, idx) in tabs" :key="idx" :label="t.label" :name="t.name" />
        </el-tabs>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <!-- 对比信息 -->
        <Dbxx v-if="activeTab === 'Dbxx'" ref="dbxxRef" />
        <!-- 动态批号tabs -->
        <Ph v-else :key="activeTab" ref="phRef" :batch-info="currentBatchInfo" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import Dbxx from "./components/dbxx.vue";
import Ph from "./components/ph.vue";

// 表格引用
const tableRef = ref();
const dbxxRef = ref();
const phRef = ref();

// 选中行
const selectedRow = ref(null);

// 表格列配置
const columns = [
  { prop: "instrumentQcName", label: "仪器质控物", minWidth: 140 },
  { prop: "concentration", label: "浓度", minWidth: 100 },
  { prop: "manufacturer", label: "厂家", minWidth: 100 },
  { prop: "batchNo", label: "批号", minWidth: 100 },
  { prop: "batchExpireDate", label: "批号有效期", minWidth: 140 },
  { prop: "batchStartDate", label: "批号开始使用日期", minWidth: 160 },
  { prop: "batchEndDate", label: "批号截至期", minWidth: 140 }
];

// 获取列表数据API（模拟数据包含多个批号）
const getListApi = async (params) => {
  // TODO: 替换为实际的API调用
  // 临时返回模拟数据，每行有不同的批号列表
  return {
    code: 200,
    data: {
      records: [
        { 
          id: 1, 
          instrumentQcName: "质控物1", 
          concentration: "高浓度", 
          manufacturer: "厂家A", 
          batchNo: "1-H", 
          batchExpireDate: "2025-12-31", 
          batchStartDate: "2025-01-01", 
          batchEndDate: "2025-12-31",
          // 该行对应的批号列表（动态生成tabs）
          batchList: [
            { batchId: "batch_1h_1", batchName: "批号1-H-A", batchType: "high" },
            { batchId: "batch_1h_2", batchName: "批号1-H-B", batchType: "low" }
          ]
        },
        { 
          id: 2, 
          instrumentQcName: "质控物2", 
          concentration: "中浓度", 
          manufacturer: "厂家B", 
          batchNo: "2-M", 
          batchExpireDate: "2025-06-30", 
          batchStartDate: "2025-01-15", 
          batchEndDate: "2025-06-30",
          batchList: [
            { batchId: "batch_2m_1", batchName: "批号2-M-A", batchType: "medium" },
            { batchId: "batch_2m_2", batchName: "批号2-M-B", batchType: "medium" },
            { batchId: "batch_2m_3", batchName: "批号2-M-C", batchType: "medium" }
          ]
        },
        { 
          id: 3, 
          instrumentQcName: "质控物3", 
          concentration: "低浓度", 
          manufacturer: "厂家C", 
          batchNo: "3-L", 
          batchExpireDate: "2025-09-30", 
          batchStartDate: "2025-03-01", 
          batchEndDate: "2025-09-30",
          batchList: [
            { batchId: "batch_3l_1", batchName: "批号3-L-A", batchType: "low" }
          ]
        },
          { 
          id: 3, 
          instrumentQcName: "质控物3", 
          concentration: "低浓度", 
          manufacturer: "厂家C", 
          batchNo: "3-L", 
          batchExpireDate: "2025-09-30", 
          batchStartDate: "2025-03-01", 
          batchEndDate: "2025-09-30",
          batchList: [
            { batchId: "batch_3l_1", batchName: "批号3-L-A", batchType: "low" }
          ]
        },
          { 
          id: 3, 
          instrumentQcName: "质控物3", 
          concentration: "低浓度", 
          manufacturer: "厂家C", 
          batchNo: "3-L", 
          batchExpireDate: "2025-09-30", 
          batchStartDate: "2025-03-01", 
          batchEndDate: "2025-09-30",
          batchList: [
            { batchId: "batch_3l_1", batchName: "批号3-L-A", batchType: "low" }
          ]
        },
          { 
          id: 3, 
          instrumentQcName: "质控物3", 
          concentration: "低浓度", 
          manufacturer: "厂家C", 
          batchNo: "3-L", 
          batchExpireDate: "2025-09-30", 
          batchStartDate: "2025-03-01", 
          batchEndDate: "2025-09-30",
          batchList: [
            { batchId: "batch_3l_1", batchName: "批号3-L-A", batchType: "low" }
          ]
        },
          { 
          id: 3, 
          instrumentQcName: "质控物3", 
          concentration: "低浓度", 
          manufacturer: "厂家C", 
          batchNo: "3-L", 
          batchExpireDate: "2025-09-30", 
          batchStartDate: "2025-03-01", 
          batchEndDate: "2025-09-30",
          batchList: [
            { batchId: "batch_3l_1", batchName: "批号3-L-A", batchType: "low" }
          ]
        },
          { 
          id: 3, 
          instrumentQcName: "质控物3", 
          concentration: "低浓度", 
          manufacturer: "厂家C", 
          batchNo: "3-L", 
          batchExpireDate: "2025-09-30", 
          batchStartDate: "2025-03-01", 
          batchEndDate: "2025-09-30",
          batchList: [
            { batchId: "batch_3l_1", batchName: "批号3-L-A", batchType: "low" }
          ]
        },
      ],
      total: 3
    }
  };
};

// 行点击事件
const onRowClick = (row) => {
  selectedRow.value = row;
  // 切换行时，默认选中第一个tab（对比信息）
  activeTab.value = "Dbxx";
};
// 左侧表格复选框选中事件
const selectedLeftRows = ref([]);
const handleSelectionChange = (selection) => {
  selectedLeftRows.value = selection;
  console.log("选中的行:", selection);
};
// 刷新表格
const refreshTable = (reset = false) => {
  tableRef.value?.getList({}, reset);
};

// 当前激活的tab
const activeTab = ref("Dbxx");

// 动态生成tabs：对比信息（固定） + 批号列表（动态）
const tabs = computed(() => {
  const baseTabs = [{ label: "对比信息", name: "Dbxx" }];
  // 根据选中行的batchList动态生成批号tabs
  if (selectedRow.value?.batchList?.length) {
    selectedRow.value.batchList.forEach((batch) => {
      baseTabs.push({
        label: batch.batchName,
        name: batch.batchId
      });
    });
  }
  return baseTabs;
});

// 当前选中的批号信息（传递给Ph组件）
const currentBatchInfo = computed(() => {
  if (activeTab.value === "Dbxx" || !selectedRow.value?.batchList) {
    return null;
  }
  return selectedRow.value.batchList.find(b => b.batchId === activeTab.value) || null;
});

// 暴露方法给父组件
defineExpose({
  refreshTable
});

onMounted(() => {
  refreshTable();
});
</script>

<style lang="scss" scoped></style>