<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-28 18:08:12
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-02-09 10:31:10
 * @FilePath: \lis_web\src\views\ybcl\components\RightComp\components\ljz\Tab_lsdb.vue
 * @Description: 历史对比页面
-->
<template>
  <div class="tab-lsdb-container flex flex-col h-full">
    <!-- 上半部分：筛选和表格（左右结构） -->
    <div class="top-section flex gap-[8px] mb-[8px]" style="height: 50%">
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
                    <el-option v-for="(item,index) in dicts.sample_type" :key="index" :label="item.name" :value="item.value"/>
                  </el-select>
                </div>

                <!-- 日期范围 -->
                <div class="mb-3">
                  <div class="label-text mb-2">日期范围</div>
                  <el-date-picker v-model="filterForm.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" size="default" style="width: 100%" value-format="YYYY-MM-DD" format="YYYY-MM-DD" @change="handleFilterChange" />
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
          <template #rowName="{ row }">
            <span :class="{ 'font-semibold': isHeaderRow(row) }">
              {{ row.rowName }}
            </span>
          </template>

          <!-- 动态插槽：日期列 -->
          <template v-for="col in dateColumns" :key="col.prop" #[col.prop]="{ row }">
            <div :class="getCellClass(row, col.prop)" class="flex items-center justify-center gap-1">
              <span>{{ getCellContent(row, col.prop) }}</span>
              <span v-if="getArrowIcon(row, col.prop)" :class="getArrowClass(row, col.prop)">
                {{ getArrowIcon(row, col.prop) }}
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
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import LimitEchart from "@/views/zk/echarts/Limit_echart.vue/Limit_echart.vue";
import { ElMessage } from "element-plus";
import { 
  getCurrentUserCheckGroup  //获取当前用户检查小组   获取groupOptions
 } from "@/api/server/ybjy/ybjy_left_yb.js";
import {
  ybjy_ty_lsdb_list, //上面  右侧 列表数据查询
  ybjy_ty_lsdb_graphic //趋势图
} from "@/api/server/ybjy/ybjy_right_ljz";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { dicts } = useDicts([
  "sample_type" //样本类型字典类型
]);
const props = defineProps({
  sampleData: { type: Object, default: null }
});

// ========== 数据定义 ==========
const loading = ref(false);
const selectedProject = ref(null);

// 筛选表单
const filterForm = ref({
  sampleType: "", // 样本类型（数字，字典值）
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

// ========== 初始化：获取当前用户检查小组 ==========
const fetchGroupOptions = async () => {
  try {
    const res = await getCurrentUserCheckGroup();
    if (res?.code === 200 && res?.data) {
      // 后端返回格式：[{ id: 1, tname: "临检", spcialtyType: "clinical" }, ...]
      groupOptions.value = (res.data || []).map(item => ({
        label: item.tname || item.groupName || `小组${item.id}`,
        value: item.id,
        checked: false
      }));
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
      sampleId: props.sampleData?.sampleNo || props.sampleData?.id,
      sampleType: filterForm.value.sampleType,
      startTime: filterForm.value.dateRange?.[0]?.replace(/\//g, '-') || "",
      endTime: filterForm.value.dateRange?.[1]?.replace(/\//g, '-') || "",
      currentItemFlag: filterForm.value.currentItemFlag,
      groupIds: checkedGroups.map(g => g.value)
    });

    if (res?.code === 0 || res?.code === 200) {
      // 处理接口返回的数据
      const responseData = res.data || [];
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
      
      // TODO: 根据实际返回格式处理数据
      // 当前使用模拟数据格式进行开发测试
      const mockData = {
      // 动态日期列 - 7个历史检验记录
      dateColumns: [
        { date: "2025-10-10", time: "10:00:00", instrument: "日立8921", count: 1 },
        { date: "2025-10-08", time: "10:00:00", instrument: "日立8921", count: 2 },
        { date: "2025-10-03", time: "10:00:00", instrument: "日立8921", count: 3 },
        { date: "2025-10-02", time: "10:00:00", instrument: "日立8921", count: 1 },
        { date: "2025-10-01", time: "10:00:00", instrument: "日立8921", count: 67 },
        { date: "2025-10-01", time: "07:00:00", instrument: "日立8921", count: 2 },
        { date: "2025-10-01", time: "05:00:00", instrument: "日立8921", count: 1 }
      ],
      // 表格行数据
      rows: [
        // ========== 表头行（固定3行）==========
        {
          rowType: "header",
          rowName: "检验小组",
          values: [
            { content: "临检", status: "normal" },
            { content: "临检", status: "normal" },
            { content: "小组2", status: "normal" },
            { content: "小组3", status: "normal" },
            { content: "小组2", status: "normal" },
            { content: "小组2", status: "normal" },
            { content: "小组2", status: "normal" }
          ]
        },
        {
          rowType: "header",
          rowName: "样本号",
          values: [
            { content: "1", status: "normal" },
            { content: "2", status: "normal" },
            { content: "3", status: "normal" },
            { content: "1", status: "normal" },
            { content: "67", status: "normal" },
            { content: "2", status: "normal" },
            { content: "1", status: "normal" }
          ]
        },
        {
          rowType: "header",
          rowName: "样本类型",
          values: [
            { content: "血清", status: "normal" },
            { content: "血清", status: "normal" },
            { content: "血清", status: "normal" },
            { content: "血清", status: "normal" },
            { content: "血清", status: "normal" },
            { content: "血清", status: "normal" },
            { content: "血清", status: "normal" }
          ]
        },

        // ========== 检验项目行（动态）==========
        {
          rowType: "project",
          rowName: "钙",
          projectId: "ca",
          values: [
            { content: "4.52", status: "normal" },
            { content: "6.2", status: "high" },
            { content: "6.6", status: "high" },
            { content: "6.0", status: "high" },
            { content: "8.2", status: "high" },
            { content: "6.2", status: "high" },
            { content: "10.0", status: "high" }
          ],
          limitUp: 5.5,
          limitDown: 2.0
        },
        {
          rowType: "project",
          rowName: "钾",
          projectId: "k",
          values: [
            { content: "20", status: "high" },
            { content: "10", status: "normal" },
            { content: "30", status: "high" },
            { content: "8.5", status: "normal" },
            { content: "12.3", status: "normal" },
            { content: "3.2", status: "low" },
            { content: "14.8", status: "normal" }
          ],
          limitUp: 15.0,
          limitDown: 5.0
        },
        {
          rowType: "project",
          rowName: "钠",
          projectId: "na",
          values: [
            { content: "138", status: "normal" },
            { content: "142", status: "normal" },
            { content: "135", status: "low" },
            { content: "145", status: "normal" },
            { content: "140", status: "normal" },
            { content: "139", status: "normal" },
            { content: "141", status: "normal" }
          ],
          limitUp: 145.0,
          limitDown: 136.0
        },
        {
          rowType: "project",
          rowName: "氯",
          projectId: "cl",
          values: [
            { content: "102", status: "normal" },
            { content: "98", status: "normal" },
            { content: "105", status: "normal" },
            { content: "100", status: "normal" },
            { content: "103", status: "normal" },
            { content: "99", status: "normal" },
            { content: "101", status: "normal" }
          ],
          limitUp: 106.0,
          limitDown: 96.0
        },
        {
          rowType: "project",
          rowName: "丙氨酸氨基转移酶",
          projectId: "alt",
          values: [
            { content: "45", status: "normal" },
            { content: "52", status: "high" },
            { content: "48", status: "normal" },
            { content: "55", status: "high" },
            { content: "42", status: "normal" },
            { content: "38", status: "normal" },
            { content: "60", status: "high" }
          ],
          limitUp: 50.0,
          limitDown: 7.0
        },
        {
          rowType: "project",
          rowName: "天门冬氨酸氨基转移酶",
          projectId: "ast",
          values: [
            { content: "35", status: "normal" },
            { content: "42", status: "high" },
            { content: "38", status: "normal" },
            { content: "45", status: "high" },
            { content: "32", status: "normal" },
            { content: "28", status: "normal" },
            { content: "50", status: "high" }
          ],
          limitUp: 40.0,
          limitDown: 13.0
        },
        {
          rowType: "project",
          rowName: "总蛋白",
          projectId: "tp",
          values: [
            { content: "72", status: "normal" },
            { content: "68", status: "normal" },
            { content: "75", status: "normal" },
            { content: "70", status: "normal" },
            { content: "73", status: "normal" },
            { content: "69", status: "normal" },
            { content: "71", status: "normal" }
          ],
          limitUp: 85.0,
          limitDown: 65.0
        },
        {
          rowType: "project",
          rowName: "白蛋白",
          projectId: "alb",
          values: [
            { content: "42", status: "normal" },
            { content: "38", status: "normal" },
            { content: "45", status: "normal" },
            { content: "40", status: "normal" },
            { content: "43", status: "normal" },
            { content: "39", status: "normal" },
            { content: "41", status: "normal" }
          ],
          limitUp: 55.0,
          limitDown: 40.0
        },
        {
          rowType: "project",
          rowName: "球蛋白",
          projectId: "glob",
          values: [
            { content: "30", status: "normal" },
            { content: "30", status: "normal" },
            { content: "30", status: "normal" },
            { content: "30", status: "normal" },
            { content: "30", status: "normal" },
            { content: "30", status: "normal" },
            { content: "30", status: "normal" }
          ],
          limitUp: 35.0,
          limitDown: 20.0
        },
        {
          rowType: "project",
          rowName: "碱性磷酸酶",
          projectId: "alp",
          values: [
            { content: "85", status: "normal" },
            { content: "92", status: "normal" },
            { content: "88", status: "normal" },
            { content: "95", status: "normal" },
            { content: "82", status: "normal" },
            { content: "90", status: "normal" },
            { content: "87", status: "normal" }
          ],
          limitUp: 125.0,
          limitDown: 35.0
        },
        {
          rowType: "project",
          rowName: "γ-谷氨酰转肽酶",
          projectId: "ggt",
          values: [
            { content: "32", status: "normal" },
            { content: "45", status: "normal" },
            { content: "38", status: "normal" },
            { content: "52", status: "high" },
            { content: "35", status: "normal" },
            { content: "42", status: "normal" },
            { content: "48", status: "normal" }
          ],
          limitUp: 50.0,
          limitDown: 7.0
        },
        {
          rowType: "project",
          rowName: "总胆红素",
          projectId: "tbil",
          values: [
            { content: "15.2", status: "normal" },
            { content: "18.5", status: "normal" },
            { content: "16.8", status: "normal" },
            { content: "22.3", status: "high" },
            { content: "14.5", status: "normal" },
            { content: "17.2", status: "normal" },
            { content: "19.8", status: "normal" }
          ],
          limitUp: 21.0,
          limitDown: 3.4
        },
        {
          rowType: "project",
          rowName: "直接胆红素",
          projectId: "dbil",
          values: [
            { content: "5.2", status: "normal" },
            { content: "6.5", status: "normal" },
            { content: "5.8", status: "normal" },
            { content: "7.3", status: "normal" },
            { content: "4.5", status: "normal" },
            { content: "6.2", status: "normal" },
            { content: "5.8", status: "normal" }
          ],
          limitUp: 8.0,
          limitDown: 0.0
        },
        {
          rowType: "project",
          rowName: "间接胆红素",
          projectId: "ibil",
          values: [
            { content: "10.0", status: "normal" },
            { content: "12.0", status: "normal" },
            { content: "11.0", status: "normal" },
            { content: "15.0", status: "high" },
            { content: "10.0", status: "normal" },
            { content: "11.0", status: "normal" },
            { content: "14.0", status: "normal" }
          ],
          limitUp: 13.7,
          limitDown: 1.7
        },
        {
          rowType: "project",
          rowName: "尿素",
          projectId: "urea",
          values: [
            { content: "5.2", status: "normal" },
            { content: "4.8", status: "normal" },
            { content: "5.5", status: "normal" },
            { content: "4.2", status: "normal" },
            { content: "5.8", status: "normal" },
            { content: "5.0", status: "normal" },
            { content: "4.5", status: "normal" }
          ],
          limitUp: 7.1,
          limitDown: 2.6
        },
        {
          rowType: "project",
          rowName: "肌酐",
          projectId: "cr",
          values: [
            { content: "85", status: "normal" },
            { content: "92", status: "normal" },
            { content: "88", status: "normal" },
            { content: "95", status: "normal" },
            { content: "82", status: "normal" },
            { content: "90", status: "normal" },
            { content: "87", status: "normal" }
          ],
          limitUp: 111.0,
          limitDown: 59.0
        },
        {
          rowType: "project",
          rowName: "尿酸",
          projectId: "ua",
          values: [
            { content: "320", status: "normal" },
            { content: "385", status: "normal" },
            { content: "410", status: "high" },
            { content: "395", status: "normal" },
            { content: "350", status: "normal" },
            { content: "420", status: "high" },
            { content: "380", status: "normal" }
          ],
          limitUp: 400.0,
          limitDown: 208.0
        },
        {
          rowType: "project",
          rowName: "葡萄糖",
          projectId: "glu",
          values: [
            { content: "5.2", status: "normal" },
            { content: "4.8", status: "normal" },
            { content: "6.5", status: "high" },
            { content: "5.5", status: "normal" },
            { content: "4.2", status: "low" },
            { content: "5.8", status: "normal" },
            { content: "5.0", status: "normal" }
          ],
          limitUp: 6.1,
          limitDown: 4.4
        },
        {
          rowType: "project",
          rowName: "甘油三酯",
          projectId: "tg",
          values: [
            { content: "1.2", status: "normal" },
            { content: "1.5", status: "normal" },
            { content: "1.8", status: "high" },
            { content: "1.3", status: "normal" },
            { content: "1.6", status: "normal" },
            { content: "1.4", status: "normal" },
            { content: "1.7", status: "normal" }
          ],
          limitUp: 1.7,
          limitDown: 0.0
        },
        {
          rowType: "project",
          rowName: "总胆固醇",
          projectId: "tc",
          values: [
            { content: "4.8", status: "normal" },
            { content: "5.2", status: "normal" },
            { content: "5.8", status: "high" },
            { content: "5.0", status: "normal" },
            { content: "4.5", status: "normal" },
            { content: "5.5", status: "normal" },
            { content: "5.3", status: "normal" }
          ],
          limitUp: 5.7,
          limitDown: 0.0
        },
        {
          rowType: "project",
          rowName: "高密度脂蛋白胆固醇",
          projectId: "hdl",
          values: [
            { content: "1.2", status: "normal" },
            { content: "1.5", status: "normal" },
            { content: "1.3", status: "normal" },
            { content: "1.4", status: "normal" },
            { content: "1.6", status: "normal" },
            { content: "1.1", status: "low" },
            { content: "1.5", status: "normal" }
          ],
          limitUp: 999.0,
          limitDown: 1.16
        },
        {
          rowType: "project",
          rowName: "低密度脂蛋白胆固醇",
          projectId: "ldl",
          values: [
            { content: "3.2", status: "normal" },
            { content: "3.5", status: "high" },
            { content: "3.8", status: "high" },
            { content: "3.0", status: "normal" },
            { content: "2.8", status: "normal" },
            { content: "3.6", status: "high" },
            { content: "3.3", status: "normal" }
          ],
          limitUp: 3.4,
          limitDown: 0.0
        }
      ]
    };

      // 处理接口数据
      processTableData(mockData);
    } else {
      ElMessage.error(res?.message || "查询失败");
    }
  } catch (error) {
    console.error("查询失败:", error);
    ElMessage.error("查询失败，请重试");
  } finally {
    loading.value = false;
  }
};

// ========== 处理表格数据 ==========
const processTableData = (data) => {
  // 构建动态日期列
  dateColumns.value = data.dateColumns.map((col, index) => ({
    prop: `date_${index}`,
    label: col.date,
    instrument: col.instrument,
    count: col.count,
    width: "140px",
    align: "center"
  }));

  // 转换行数据为表格格式
  rawTableData.value = data.rows.map((row) => {
    const rowData = {
      rowType: row.rowType,
      rowName: row.rowName,
      projectId: row.projectId,
      limitUp: row.limitUp,
      limitDown: row.limitDown
    };

    // 将 values 数组转换为 date_0, date_1, date_2... 格式
    row.values.forEach((val, index) => {
      rowData[`date_${index}`] = val;
    });

    return rowData;
  });
};

// ========== 动态表格列配置 ==========
const dynamicColumns = computed(() => {
  const columns = [
    {
      prop: "rowName",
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
      label: `${col.label} ${col.instrument}\n${col.count}`,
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

  if (cellData.status === "high" || cellData.status === "low") {
    return "text-red-500 font-semibold";
  }
  return "";
};

const getCellContent = (row, prop) => {
  const cellData = row[prop];
  return cellData?.content || "";
};

// 获取箭头图标
const getArrowIcon = (row, prop) => {
  const cellData = row[prop];
  if (!cellData || !cellData.status || !cellData.content) return "";

  if (cellData.status === "high") {
    return "↑"; // 向上箭头
  } else if (cellData.status === "low") {
    return "↓"; // 向下箭头
  }
  return "";
};

// 获取箭头样式类
const getArrowClass = (row, prop) => {
  const cellData = row[prop];
  if (!cellData || !cellData.status) return "";

  if (cellData.status === "high" || cellData.status === "low") {
    return "text-red-500 font-bold text-lg";
  }
  return "";
};

// ========== 点击行事件 ==========
const handleRowClick = (row) => {
  // 只有项目行才能点击
  if (row.rowType !== "project") {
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
    // 调用趋势图接口
    const res = await ybjy_ty_lsdb_graphic({
      sampleId: props.sampleData?.sampleNo || props.sampleData?.id || 0,
      itemId: projectRow.itemId || projectRow.projectId, // 项目ID
      resultNo: projectRow.resultNo || 0, // 结果序号
      startTime: filterForm.value.dateRange?.[0]?.replace(/\//g, '-') || "",
      endTime: filterForm.value.dateRange?.[1]?.replace(/\//g, '-') || ""
    });

    if (res?.code === 0 || res?.code === 200) {
      // 接口返回的是 LabQcGraphicVO 格式，包含：
      // yAxisData, xAxisData, limitUp, limitDown, qcData, series
      // 需要转换为 Limit_echart 组件期望的格式
      const apiData = res.data || {};
      
      // 转换 series 数据格式
      const convertedSeries = (apiData.series || []).map(s => ({
        name: s.name,
        color: s.color,
        // 合并 data, normalData, excludedData
        data: [...(s.data || []), ...(s.normalData || []), ...(s.excludedData || [])].map(item => ({
          date: item.date,
          value: item.value,
          yqName: item.instrumentName || '',
          count: 1 // 接口数据中没有 count，暂时使用1
        }))
      }));

      chartData.value = {
        title: `检验项目趋势 — ${projectRow.rowName}`,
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
// 组件挂载时获取小组选项
fetchGroupOptions();

// ========== 监听样本数据变化 ==========
watch(
  () => props.sampleData,
  (newVal) => {
    if (newVal) {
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
