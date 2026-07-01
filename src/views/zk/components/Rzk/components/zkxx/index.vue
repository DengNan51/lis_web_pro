<template>
  <div class="zkxx h-full flex flex-1 flex-col overflow-hidden">
    <div class="zkxx_top flex-1 flex flex-col overflow-hidden min-h-0 px-3" style="flex: 2">
      <ShowTable class="flex-1" ref="tableRef" :columns="columns" :highlight-current-row="true" :pagination-is-show="false" :get-list-api="getListApi" @handleCurrentChange="onRowClick" :is-show-selection="true" @handleSelectionChange="handleSelectionChange" />
    </div>
    <div class="zkxx_bottom flex-1 flex flex-col overflow-hidden min-h-0" style="flex: 5">
      <div class="flex items-center">
        <el-tabs v-model="activeTab" class="flex-1">
          <el-tab-pane v-for="(t, idx) in tabs" :key="idx" :label="t.label" :name="t.name" />
        </el-tabs>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <!-- 对比信息 -->
        <Dbxx v-if="activeTab === 'Dbxx'" ref="dbxxRef" :dynamic-headers="dynamicHeaders" :query-form="props.queryForm" :selected-rows="selectedLeftRows" />
        <!-- 动态批号tabs -->
        <Ph v-else :key="activeTab" ref="phRef" :batch-info="currentBatchInfo" :query-form="props.queryForm" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, nextTick } from "vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
import Dbxx from "./components/dbxx.vue";
import Ph from "./components/ph.vue";
import {
  getQcInfo, //日质控-质控信息（上面表格查询）
  getCompareInfoHeaders //对比信息-表头(对比信息的动态表头和对比信息后面动态tab的取值)
} from "@/api/server/zk/rzk.js";

// 接收父组件传递的查询条件
const props = defineProps({
  queryForm: {
    type: Object,
    default: () => ({})
  }
});

// 表格引用
const tableRef = ref();
const dbxxRef = ref();
const phRef = ref();

// 选中行
const selectedRow = ref(null);

// 表格列配置（使用接口返回字段）
const columns = [
  { prop: "qcMaterialName", label: "质控物名称", minWidth: 140 },
  { prop: "concentrationLevel", label: "浓度", minWidth: 100 },
  { prop: "manufacturer", label: "厂家", minWidth: 100 },
  // { prop: "batchId", label: "批号Id", minWidth: 100 },
  { prop: "batchName", label: "批号", minWidth: 100 },
  {
    prop: "validDate",
    label: "批号有效期",
    minWidth: 140,
    format: (row) => (row?.validDate ? dayjs(row.validDate).format("YYYY-MM-DD") : "")
  },
  {
    prop: "startUseDate",
    label: "批号开始使用日期",
    minWidth: 160,
    format: (row) => (row?.startUseDate ? dayjs(row.startUseDate).format("YYYY-MM-DD") : "")
  },
  {
    prop: "endUseDate",
    label: "批号截止日期",
    minWidth: 140,
    format: (row) => (row?.endUseDate ? dayjs(row.endUseDate).format("YYYY-MM-DD") : "")
  }
];

// 生成模拟数据
const getMockData = () => {
  return [
    { index: 1, qcMaterialId: 1, qcMaterialName: "质控物1", concentrationLevel: "高浓度", manufacturer: "厂家A", batchId: "batch1", batchName: "批号1-H", validDate: "2025-12-31", startUseDate: "2025-01-01", endUseDate: "2025-12-31" },
    { index: 2, qcMaterialId: 2, qcMaterialName: "质控物2", concentrationLevel: "中浓度", manufacturer: "厂家B", batchId: "batch2", batchName: "批号2-M", validDate: "2025-06-30", startUseDate: "2025-01-15", endUseDate: "2025-06-30" },
    { index: 3, qcMaterialId: 3, qcMaterialName: "质控物3", concentrationLevel: "低浓度", manufacturer: "厂家C", batchId: "batch3", batchName: "批号3-L", validDate: "2025-09-30", startUseDate: "2025-03-01", endUseDate: "2025-09-30" }
  ];
};

// 获取列表数据API
const getListApi = async (params) => {
  try {
    const requestParams = {
      groupId: props.queryForm?.groupId || null,
      instrumentId: props.queryForm?.instrumentId || null,
      date: props.queryForm?.date || ""
    };
    const res = await getQcInfo(requestParams);
    if (res.code === 200 && res.data && res.data.length > 0) {
      const records = res.data.map((item, idx) => ({
        ...item,
        index: item.index || idx + 1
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
    console.error("获取质控信息表格数据失败:", error);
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
  // 切换行时，默认选中第一个tab（对比信息）
  activeTab.value = "Dbxx";
};

// 动态表头数据（用于对比信息和动态tabs）
const dynamicHeaders = ref([]);

// 左侧表格复选框选中事件
const selectedLeftRows = ref([]);
const handleSelectionChange = async (selection) => {
  selectedLeftRows.value = selection;
  // 复选框变化时调用接口获取动态表头
  if (selection && selection.length > 0) {
    await getCompareHeaders(selection);
    // 刷新对比信息表格
    dbxxRef.value?.refreshTable?.();
    // 刷新
    phRef.value?.refreshTable();
  } else {
    // 清空选择时清空动态表头
    dynamicHeaders.value = [];
  }
};

// 获取对比信息表头和动态tabs
const getCompareHeaders = async (selectedRows) => {
  try {
    // 构建compareItems数组
    const compareItems = selectedRows.map((row) => ({
      qcMaterialId: row.qcMaterialId || null,
      batchId: row.batchId || "",
      concentrationLevel: row.concentrationLevel || ""
    }));
    const requestParams = {
      date: props.queryForm?.date || "",
      compareItems: compareItems,
      instrumentId: props.queryForm?.instrumentId
    };
    const res = await getCompareInfoHeaders(requestParams);
    if (res.code === 200 && res.data && res.data.length > 0) {
      // 处理返回数据，将groupDetail中的lavel改为label
      dynamicHeaders.value = res.data.map((item) => ({
        ...item,
        groupDetail: item.groupDetail
          ? item.groupDetail.map((detail) => ({
              props: detail.props,
              label: detail.lavel || detail.label || ""
            }))
          : []
      }));
    } else {
      dynamicHeaders.value = [];
    }
  } catch (error) {
    console.error("获取对比信息表头失败:", error);
    dynamicHeaders.value = [];
  }
};

// 刷新表格
const refreshTable = async (reset = false) => {
  const res = tableRef.value?.getList?.({}, reset);
  await Promise.resolve(res);
  await selectFirstRowIfNeeded();
};

const selectFirstRowIfNeeded = async () => {
  await nextTick();
  if (selectedLeftRows.value?.length) return;

  const tableData = tableRef.value?.tableData;
  const firstRow = Array.isArray(tableData) ? tableData[0] : null;
  const elTable = tableRef.value?.elTableRef;
  if (!firstRow || !elTable) return;

  elTable.clearSelection?.();
  elTable.toggleRowSelection?.(firstRow, true);
};

// 当前激活的tab
const activeTab = ref("Dbxx");

// 动态生成tabs：对比信息（固定） + 批号列表（动态，根据接口返回的dynamicHeaders）
const tabs = computed(() => {
  const baseTabs = [{ label: "对比信息", name: "Dbxx" }];
  // 根据接口返回的dynamicHeaders动态生成批号tabs
  if (dynamicHeaders.value?.length) {
    dynamicHeaders.value.forEach((item) => {
      baseTabs.push({
        label: item.tableName,
        name: item.resultId
      });
    });
  }
  return baseTabs;
});

// 当前选中的批号信息（传递给Ph组件）
const currentBatchInfo = computed(() => {
  if (activeTab.value === "Dbxx" || !dynamicHeaders.value?.length) {
    return null;
  }
  console.log(activeTab.value, "activeTab.value");
  console.log(dynamicHeaders.value, "dynamicHeaders.value");
  return dynamicHeaders.value.find((item) => item.resultId === activeTab.value) || null;
});

// 暴露方法给父组件
defineExpose({
  refreshTable
});

onMounted(() => {
  // 不在这里自动查询，由父组件在数据准备好后调用refreshTable
});
</script>

<style lang="scss" scoped></style>