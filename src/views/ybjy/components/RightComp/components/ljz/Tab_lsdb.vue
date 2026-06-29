<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-28 18:08:12
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-13 10:03:05
 * @FilePath: \lis_web\src\views\ybcl\components\RightComp\components\ljz\Tab_lsdb.vue
 * @Description: 历史对比页面
-->
<template>
  <div class="tab-lsdb-container flex-1 flex flex-col h-full overflow-hidden">
    <el-scrollbar>
      <!-- 上半部分：筛选和表格（左右结构） -->
      <div class="top-section flex gap-[8px] mb-[8px]">
        <!-- 左侧：筛选区域 -->
        <div class="filter-section flex-shrink-0" style="width: 240px">
          <el-scrollbar height="100%">
            <div class="filter-content-wrapper">
              <!-- 历史对比范围 -->
              <div class="filter-block mb-4">
                <div class="filter-title">历史对比范围</div>
                <div class="filter-content">
                  <!-- 样本类型 -->
                  <div class="mb-3">
                    <div class="label-text mb-2">样本类型</div>
                    <el-select v-model="filterForm.sampleType" placeholder="请选择" size="default" style="width: 100%" @change="handleFilterChange">
                      <el-option v-for="(item, index) in dicts.sample_type" :key="index" :label="item.name" :value="item.value" />
                    </el-select>
                  </div>

                  <!-- 日期范围 -->
                  <div class="mb-3">
                    <div class="label-text mb-2">日期范围</div>
                    <el-date-picker
                      v-model="filterForm.dateRange"
                      type="daterange"
                      range-separator="-"
                      start-placeholder="开始日期"
                      end-placeholder="结束日期"
                      size="default"
                      style="width: 100%"
                      value-format="YYYY-MM-DD"
                      format="YYYY-MM-DD"
                      :clearable="false"
                      :disabled-date="disabledDate"
                      @change="handleFilterChange"
                    />
                  </div>

                  <!-- 仅显示当前检验项目 -->
                  <div>
                    <el-checkbox v-model="filterForm.currentItemFlag" :true-value="1" :false-value="0" @change="handleFilterChange">仅显示当前检验项目</el-checkbox>
                  </div>
                </div>
              </div>

              <!-- 历史对比小组选择 -->
              <div class="filter-block">
                <div class="filter-title">历史对比小组选择</div>
                <div class="filter-content">
                  <div class="checkbox-list">
                    <div v-for="group in groupOptions" :key="group.value" class="checkbox-item">
                      <el-checkbox v-model="group.checked" @change="handleGroupChangeDebounced">
                        {{ group.label }}
                      </el-checkbox>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </el-scrollbar>
        </div>

        <!-- 右侧：表格区域 -->
        <div class="table-section flex-1 overflow-auto">
          <!-- 未选择小组时的提示 -->
          <div v-if="!hasCheckedGroups" class="empty-state">
            <el-empty description="请勾选需要对比历史的小组" />
          </div>

          <!-- 表格 -->
          <ShowTable v-else :columns="dynamicColumns" :data="tableData" :pagination-is-show="false" :border="true" :index-type="false" :highlight-current-row="true" :row-style="getRowStyle" @handleCurrentChange="handleRowClick">
            <!-- 动态插槽：第一列（项目名称列） -->
            <template #lie_name="{ row }">
              <span :class="{ 'font-semibold': isHeaderRow(row) }">
                {{ row.lie_name }}
              </span>
            </template>

            <!-- 动态插槽：日期列 -->
            <template v-for="col in dateColumns" :key="col.prop" #[col.prop]="{ row }">
              <div :class="getCellClass(row, col.prop)" class="flex items-center justify-center gap-1">
                <span>{{ row[col.prop]?.content }}</span>

                <span v-if="[1, 2, 3, 4, 5, 6].includes(row[col.prop]?.status)" :class="getArrowClass(row, col.prop)">
                  {{ row[col.prop]?.tag }}
                </span>
              </div>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 下半部分：图表区域 -->
      <div class="chart-section flex-1 bg-white">
        <div v-if="!selectedProject" class="flex items-center justify-center h-full text-gray-400">请点击表格中的检验项目行查看趋势图</div>
        <LimitEchart v-else :chart-data="chartData" />
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import LimitEchart from "@/views/zk/echarts/Limit_echart.vue/Limit_echart.vue";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
import {
  getCurrentUserCheckGroup //获取当前用户检查小组   获取groupOptions
} from "@/api/server/ybjy/ybjy_left_yb.js";
import {
  ybjy_ty_lsdb_list, //上面  右侧 列表数据查询
  ybjy_ty_lsdb_graphic, //趋势图
  getGroupSystemCodesApi
} from "@/api/server/ybjy/ybjy_right_ljz";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { dicts } = useDicts([
  "sample_type" //样本类型字典类型
]);
const props = defineProps({
  sampleData: { type: Object, default: null },
  groupId: {
    type: [String, Number],
    default: ""
  } //检验组id
});

// ========== 数据定义 ==========
const loading = ref(false);
const selectedProject = ref(null);

// 日期范围配置（从接口获取的天数）
const dateRangeDays = ref(90); // 默认90天
const dateRangeStart = ref(null); // 可选范围的开始日期
const dateRangeEnd = ref(null); // 可选范围的结束日期（当前日期）

// 筛选表单
const filterForm = ref({
  sampleType: props.sampleData?.sampleType, // 样本类型（数字，字典值）
  dateRange: [], // 日期范围（格式：YYYY-MM-DD）
  currentItemFlag: 0 // 仅显示当前检验项目（转换为currentItemFlag：1/0）
});

// 小组选项（从getCurrentUserCheckGroup接口获取）
const groupOptions = ref([]);

// 原始表格数据（从接口获取）
const rawTableData = ref([]);

// 动态日期列配置
const dateColumns = ref([]);

// 防抖定时器
let debounceTimer = null;

// ========== 小组选择逻辑（带防抖）==========
const handleGroupChangeDebounced = () => {
  // 清除之前的定时器
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  // 设置新的定时器，500ms 后执行查询
  debounceTimer = setTimeout(() => {
    handleQuery();
  }, 500);
};

// ========== 筛选条件变化 ==========
const handleFilterChange = () => {
  // 筛选条件变化时，如果有勾选的小组，则重新查询表格数据
  const checkedGroups = groupOptions.value.filter((g) => g.checked);
  if (checkedGroups.length > 0) {
    handleQuery();
  }
};

// ========== 初始化：获取日期范围配置 ==========
const initDateRange = async () => {
  try {
    const res = await getGroupSystemCodesApi({
      codes: ["cgjy_018"], // 参数编码（固定值）
      testGroupId: props.groupId
    });

    if (res?.code === 0 || res?.code === 200) {
      const days = parseInt(res.data.cgjy_018.paramValue) || 90; // 默认90天
      dateRangeDays.value = days;

      // 计算日期范围
      const endDate = dayjs(); // 当前日期
      const startDate = endDate.subtract(days, "day"); // 往前推 N 天

      // 设置可选范围
      dateRangeStart.value = startDate.toDate();
      dateRangeEnd.value = endDate.toDate();

      // 设置初始值
      filterForm.value.dateRange = [startDate.format("YYYY-MM-DD"), endDate.format("YYYY-MM-DD")];
    }
  } catch (error) {
    console.error("获取日期范围配置失败:", error);
    // 使用默认值
    const endDate = dayjs();
    const startDate = endDate.subtract(90, "day");
    filterForm.value.dateRange = [startDate.format("YYYY-MM-DD"), endDate.format("YYYY-MM-DD")];
  }
};

// ========== 日期选择器禁用日期函数 ==========
const disabledDate = (time) => {
  // 如果没有设置范围，则不限制
  if (!dateRangeStart.value || !dateRangeEnd.value) {
    return false;
  }

  // 禁用范围之外的日期
  const current = dayjs(time);
  const start = dayjs(dateRangeStart.value);
  const end = dayjs(dateRangeEnd.value);

  return current.isBefore(start, "day") || current.isAfter(end, "day");
};

// ========== 初始化：获取当前用户检查小组 ==========
const fetchGroupOptions = async () => {
  try {
    // 历史对比小组固定查询常规检验组（1-常规，2-微生物）
    const res = await getCurrentUserCheckGroup({ spcialtyType: 1 });
    if (res?.code === 200 && res?.data) {
      // 后端返回格式：[{ id: 1, tname: "临检", spcialtyType: "clinical" }, ...]
      groupOptions.value = (res.data || []).map((item) => ({
        label: item.tname || item.groupName || `小组${item.id}`,
        value: item.id,
        checked: true // 默认勾选全部历史对比小组
      }));
      // 默认全选后立即查询，保证页面打开即展示数据
      await handleQuery();
    }
  } catch (error) {
    console.error("获取小组选项失败:", error);
    ElMessage.error("获取检查小组失败");
  }
};

// ========== 查询接口 ==========
const handleQuery = async () => {
  // 检查是否至少选择了一个小组
  const checkedGroups = groupOptions.value.filter((g) => g.checked);
  if (checkedGroups.length === 0) {
    // 如果没有选择小组，清空表格数据
    rawTableData.value = [];
    dateColumns.value = [];
    return;
  }

  loading.value = true;
  try {
    // 调用历史对比列表接口
    const res = await ybjy_ty_lsdb_list({
      sampleId: props.sampleData?.id,
      sampleType: filterForm.value.sampleType,
      startTime: filterForm.value.dateRange?.[0]?.replace(/\//g, "-") || "",
      endTime: filterForm.value.dateRange?.[1]?.replace(/\//g, "-") || "",
      currentItemFlag: filterForm.value.currentItemFlag,
      groupIds: checkedGroups.map((g) => g.value)
    });

    if (res?.code === 0 || res?.code === 200) {
      selectedProject.value = null;
      // 处理接口返回的数据
      let responseData = res.data || [];
      console.log("接口返回数据:", responseData);

      // 接口返回 MapObject 数组（动态键值对结构）
      // 需要根据实际返回的数据结构进行解析
      // 示例格式：[{key1: value1, key2: value2}, ...]
      // 其中 key 为动态日期列，value 为检验项目数据

      // 如果接口返回空数据或格式不符，使用模拟数据
      if (!responseData || responseData.length === 0) {
        ElMessage.warning("暂无历史对比数据");
        rawTableData.value = [];
        dateColumns.value = [];
        return;
      }

      // 处理接口数据
      processTableData(responseData);
    } else {
    }
  } catch (error) {
    console.error("查询失败:", error);
  } finally {
    loading.value = false;
  }
};

// ========== 处理表格数据 ==========
const processTableData = (data) => {
  // 构建动态日期列

  let headerKey = [];
  for (let key in data[0]) {
    //如果key的名字包含data_
    if (key.includes("data_")) {
      headerKey.push({
        prop: key,
        label: data[0][key]?.content,
        width: "140px",
        align: "center"
      });
    }
  }
  dateColumns.value = headerKey;
  console.log("dateColumns.value", dateColumns.value);
  // 转换行数据为表格格式
  rawTableData.value = data.slice(1);
  console.log("rawTableData", rawTableData.value);
};

// ========== 动态表格列配置 ==========
const dynamicColumns = computed(() => {
  const columns = [
    {
      prop: "lie_name",
      label: "检验日期", // 第一列表头显示"检验日期"
      width: "150px",
      fixed: "left",
      align: "left"
    }
  ];

  // 添加动态日期列 - 表头显示：日期 + 仪器 + count
  dateColumns.value.forEach((col) => {
    columns.push({
      prop: col.prop,
      label: col.label,
      width: col.width,
      align: col.align
    });
  });

  return columns;
});

// ========== 表格数据（直接使用原始数据）==========
const tableData = computed(() => {
  return rawTableData.value;
});

// 判断是否有选中的小组
const hasCheckedGroups = computed(() => {
  return groupOptions.value.some((g) => g.checked);
});

// ========== 表格样式 ==========
const isHeaderRow = (row) => {
  return row.rowType === "header";
};

const getRowStyle = ({ row }) => {
  if (row.rowType === "header") {
    return { backgroundColor: "#f5f7fa", fontWeight: "600" };
  }
  if (row.rowType === "project") {
    return { cursor: "pointer" };
  }
  return {};
};

const getCellClass = (row, prop) => {
  const cellData = row[prop];
  if (!cellData || !cellData.status) return "";

  if ([1, 2, 3, 4, 5, 6].includes(cellData.status)) {
    return "text-[#D54941] font-semibold";
  }
  return "";
};

// 获取箭头图标
const getArrowIcon = (row, prop) => {
  const cellData = row[prop];
  if (!cellData || !cellData.status || !cellData.content) return "";

  if ([1, 2, 3, 4, 5, 6].includes(cellData.status)) {
    return cellData.tag; // 向上箭头
  }
  return "";
};

// 获取箭头样式类
const getArrowClass = (row, prop) => {
  const cellData = row[prop];
  if (!cellData || !cellData.status) return "";

  if ([1, 2, 3, 4, 5, 6].includes(cellData.status)) {
    return "text-[#D54941] font-bold text-lg";
  }
  return "";
};

// ========== 点击行事件 ==========
const handleRowClick = (row) => {
  // 先检查 row 是否存在，再检查是否为项目行
  if (!row || !row.id) {
    return;
  }

  selectedProject.value = row;
  loadChartData(row);
};

// ========== 图表数据 ==========
const chartData = ref({
  title: "",
  limitUp: null,
  limitDown: null,
  yAxisData: [],
  series: [],
  echartsConfig: {
    showLabel: true,
    showLegend: false
  }
});

const loadChartData = async (projectRow) => {
  try {
    const checkedGroups = groupOptions.value.filter((g) => g.checked);

    // 调用趋势图接口
    const res = await ybjy_ty_lsdb_graphic({
      sampleId: props.sampleData?.id,
      itemId: projectRow.id,
      // resultNo: projectRow.resultNo, // 结果序号
      startTime: filterForm.value.dateRange?.[0],
      endTime: filterForm.value.dateRange?.[1],
      groupIds: checkedGroups.map((g) => g.value)
    });

    if (res?.code === 0 || res?.code === 200) {
      // 接口返回的是 LabQcGraphicVO 格式，包含：
      // yAxisData, xAxisData, limitUp, limitDown, qcData, series
      // 需要转换为 Limit_echart 组件期望的格式
      const apiData = res.data || {};

      // 转换 series 数据格式
      const convertedSeries = (apiData.series || []).map((s) => ({
        name: s.name,
        color: s.color,
        // 合并 data, normalData, excludedData
        data: [...(s.data || [])].map((item) => ({
          date: item.date,
          value: item.value,
          yqName: item.instrumentName || "",
          count: item.count // 接口数据中没有 count
        }))
      }));

      chartData.value = {
        title: `检验项目趋势 — ${projectRow.lie_name}`,
        limitUp: apiData.limitUp,
        limitDown: apiData.limitDown,
        yAxisData: apiData.yAxisData || [],
        series: convertedSeries,
        echartsConfig: {
          showLabel: true,
          showLegend: convertedSeries.length > 1
        }
      };
    } else {
      ElMessage.error(res?.message || "获取趋势图数据失败");
    }
  } catch (error) {
    console.error("获取趋势图数据失败:", error);
    ElMessage.error("获取趋势图数据失败");
  }
};

// ========== 组件初始化 ==========
// 组件挂载时初始化日期范围和获取小组选项
const initPageData = async () => {
  // 先初始化日期范围，再获取小组并触发查询，避免首查时间参数为空
  await initDateRange();
  await fetchGroupOptions();
};
initPageData();

// ========== 监听样本数据变化 ==========
watch(
  () => props.sampleData,
  (newVal) => {
    if (newVal) {
      filterForm.value.sampleType = props.sampleData?.sampleType;
      // 样本数据变化时，如果有勾选的小组，则重新查询
      const checkedGroups = groupOptions.value.filter((g) => g.checked);
      if (checkedGroups.length > 0) {
        handleQuery();
      }
    }
  },
  { immediate: false }
);

// ========== 暴露刷新方法给父组件 ==========
/**
 * 刷新当前 Tab 数据
 * 用于父组件在 tab 切换或样本变化时调用
 */
const refreshData = () => {
  // 如果有样本数据且有勾选的小组，则刷新列表
  if (props.sampleData) {
    const checkedGroups = groupOptions.value.filter((g) => g.checked);
    if (checkedGroups.length > 0) {
      handleQuery();
    }
  }
};

defineExpose({
  refreshData
});
</script>

<style scoped lang="scss">
.tab-lsdb-container {
  padding: 16px;
  height: 100%;
  overflow: hidden;
}

.top-section {
  overflow: hidden;
}

.filter-section {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  overflow: hidden;

  :deep(.el-scrollbar) {
    .el-scrollbar__wrap {
      overflow-x: hidden;
    }

    .el-scrollbar__bar.is-vertical {
      right: 0;
      width: 6px;
    }

    .el-scrollbar__thumb {
      background-color: rgba(0, 0, 0, 0.3);
      border-radius: 3px;
    }
  }

  .filter-content-wrapper {
    padding: 16px;
    padding-right: 12px;
  }
}

.filter-block {
  .filter-title {
    font-size: 14px;
    font-weight: 500;
    color: #333;
    margin-bottom: 12px;
  }

  .filter-content {
    .label-text {
      font-size: 13px;
      color: #666;
      font-weight: 400;
    }
  }
}

.checkbox-list {
  .checkbox-item {
    margin-bottom: 8px;

    :deep(.el-checkbox) {
      .el-checkbox__label {
        font-size: 13px;
        color: #333;
      }
    }
  }
}

.table-section {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  padding: 16px;
  display: flex;
  flex-direction: column;

  .empty-state {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 300px;
  }

  :deep(.el-table) {
    .el-table__header th {
      white-space: pre-line;
      line-height: 1.4;
      background-color: #f5f7fa;
      font-weight: 600;
      font-size: 13px;
    }

    .el-table__body {
      font-size: 13px;

      .el-table__row {
        &:hover {
          background-color: #f5f7fa;
        }
      }
    }
  }
}

.chart-section {
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  padding: 16px;
  min-height: 400px;
}
</style>
