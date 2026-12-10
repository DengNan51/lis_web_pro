<script setup>
import { computed, ref } from "vue";
import { Box, DataAnalysis, Download, Memo, Warning } from "@element-plus/icons-vue";
import Pagination from "@/components/pagination/index.vue";
import ComparisonChart from "../../phxnyz/ComparisonChart.vue";
import StatisticsCards from "../StatisticsCards.vue";

const profession = ref("all");
const month = ref("2026-11");

// 卡片与表格直接展示原型样例。
const cards = [
    { label: "本月出库总量", value: "313", unit: "盒", icon: Box, tone: "purple" },
  { label: "本月总测试数量", value: "382,000", unit: "份", icon: Memo, tone: "blue" },
  { label: "综合损耗差异率", value: "3.2%", icon: DataAnalysis, tone: "orange" },
  { label: "超阈值复核项", value: "3", unit: "项", icon: Warning, tone: "red" }
];

const columns = [
  { prop: "name", label: "试剂/项目", minWidth: 175 },
  { prop: "testCount", label: "测试数", minWidth: 90 },
  { prop: "specification", label: "规格(人份/盒)", minWidth: 112 },
  { prop: "boxCount", label: "领用盒数", minWidth: 88 },
  { prop: "testShare", label: "测试数占比", minWidth: 105 },
  { prop: "instrument", label: "仪器", minWidth: 90 },
  { prop: "lossRate", label: "损耗率", minWidth: 80 },
  { prop: "conclusion", label: "结论", minWidth: 80 }
];

const rows = [
  {
    id: 1, name: "雌二醇测定 E2", instrument: "E801", testCount: 10800, specification: 100, boxCount: 114,
    testShare: "94.7%", lossRate: "4.5%", conclusion: "正常"
  },
  {
    id: 2, name: "血细胞分析试剂", instrument: "BC7500", testCount: 25000, specification: 100, boxCount: 120,
    testShare: "96.9%", lossRate: "4.2%", conclusion: "正常"
  },
  {
    id: 3, name: "生化多项复合检测试剂盒", instrument: "E801", testCount: 10800, specification: 100, boxCount: 114,
    testShare: "94.7%", lossRate: "5.5%", conclusion: "超阈值",
    children: [
      { id: "3-alt", name: "ALT", testCount: 5400, specification: "—", boxCount: "—", testShare: "54.7%", instrument: "E801", lossRate: "—", conclusion: "—" },
      { id: "3-ast", name: "AST", testCount: 5400, specification: "—", boxCount: "—", testShare: "—", instrument: "E801", lossRate: "—", conclusion: "—" }
    ]
  }
];

const conclusionColors = {
  "超阈值": "text-[#e02020]",
  "正常": "text-[#169c62]",
  "—": ""
};

const showAll = ref(false);
const instrumentNames = ["AU5800", "E801", "CA1500", "Alinity i", "BS-2000M", "CL2000I", "BC7500", "BC5380", "BS-800", "E601"];
const instrumentQuantities = [1000, 800, 600, 500, 400, 300, 200, 100, 80, 60];

// 排名靠前的仪器显示在顶部，右侧预留数量标签空间。
const chartOption = computed(() => ({
  grid: { top: 5, left: 96, right: 90, bottom: 30 },
  tooltip: { trigger: "axis", axisPointer: { type: "shadow" }, valueFormatter: (value) => `${value} 盒` },
  xAxis: {
    type: "value",
    minInterval: 1,
    axisLabel: { color: "#909399" },
    splitLine: { lineStyle: { color: "#edf0f5", type: "dashed" } }
  },
  yAxis: {
    type: "category",
    inverse: true,
    data: showAll.value ? instrumentNames : instrumentNames.slice(0, 8),
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: "#606266", width: 82, overflow: "truncate" }
  },
  series: [{
    name: "出库量",
    type: "bar",
    barMaxWidth: 18,
    data: showAll.value ? instrumentQuantities : instrumentQuantities.slice(0, 8),
    itemStyle: { color: "#4e75e8", borderRadius: [0, 4, 4, 0] },
    label: { show: true, position: "right", color: "#303133", formatter: "{c} 盒" }
  }]
}));
</script>

<template>
  <section class="h-full overflow-x-auto overflow-y-hidden bg-white text-[#303133]">
    <div class="flex h-full min-w-[760px] flex-col gap-2">
      <header class="flex h-[49px] shrink-0 items-center justify-between gap-4 border-b border-[#e5e6eb] px-4">
        <div>
          <h2 class="m-0 text-sm font-bold leading-5">出库使用量统计</h2>
          <p class="m-0 text-xs leading-4 text-[#909399]">追踪各专业组试剂消耗与业务量的匹配度</p>
        </div>
        <div class="flex shrink-0 items-center gap-3">
          <el-select v-model="profession" aria-label="专业组" class="!w-[155px]">
            <el-option label="全部专业组" value="all" />
            <el-option label="免疫组" value="免疫组" />
            <el-option label="血液组" value="血液组" />
            <el-option label="生化组" value="生化组" />
          </el-select>
          <el-date-picker v-model="month" type="month" format="YYYY-MM" value-format="YYYY-MM" aria-label="统计月份" :clearable="false" class="!w-[145px]" />
          <el-button type="primary" :icon="Download">导出</el-button>
        </div>
      </header>

      <div class="min-h-0 flex-1 space-y-2 overflow-auto px-4 pb-2">
        <StatisticsCards :cards="cards" />
        <section class="bg-white">
          <div class="flex items-center justify-between gap-3 border-b border-[#edf0f5] py-2">
            <div>
              <h3 class="m-0 text-sm font-bold leading-5">各仪器试剂出库量分布</h3>
              <p class="m-0 text-xs leading-4 text-[#909399]">按出库量降序排列，默认仅展示 Top 8 仪器</p>
            </div>
            <el-button-group>
              <el-button :type="showAll ? 'default' : 'primary'" :aria-pressed="!showAll" @click="showAll = false">Top8</el-button>
              <el-button :type="showAll ? 'primary' : 'default'" :aria-pressed="showAll" @click="showAll = true">全部</el-button>
            </el-button-group>
          </div>
          <div class="px-4 py-2">
            <ComparisonChart
              :option="chartOption"
              :style="{ height: showAll ? '345px' : '283px' }"
              role="img"
              aria-label="各仪器试剂出库量分布"
            />
          </div>
        </section>
        <section class="overflow-hidden bg-white">
          <h3 class="m-0 border-b border-[#edf0f5] py-2 text-sm font-bold leading-5">试剂项目理论消耗 vs 实际出库</h3>
          <el-table :data="rows" row-key="id" stripe empty-text="暂无统计明细">
            <el-table-column
              v-for="column in columns"
              :key="column.prop"
              :prop="column.prop"
              :label="column.label"
              :min-width="column.minWidth"
              :align="column.prop == 'name' ? 'left' : 'center'"
            >
              <template #default="{ row }">
                <span :class="column.prop == 'conclusion' ? conclusionColors[row.conclusion] : ''">
                  {{ row[column.prop] }}
                </span>
              </template>
            </el-table-column>
          </el-table>
          <Pagination :total="rows.length" :page="1" :size="20" layout="total, prev, pager, next" />
        </section>
      </div>
    </div>
  </section>
</template>
