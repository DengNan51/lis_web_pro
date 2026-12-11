<script setup>
import { computed, onMounted, ref } from "vue";
import { Bell, Box, Checked, Refresh, TrendCharts } from "@element-plus/icons-vue";
import ComparisonChart from "../phxnyz/ComparisonChart.vue";
import { getDashboardOverview } from "@/api/server/sjgl/reagentDashboard";

const loading = ref(false);
const data = ref({
  dataTime: "",
  monthInboundItemCount: 0,
  monthInboundBatchCount: 0,
  monthInboundGrowthRate: null,
  attentionCount: 0,
  expiring30Count: 0,
  lowStockCount: 0,
  todoCount: 0,
  pendingReviewCount: 0,
  pendingAcceptCount: 0,
  monthOutboundQuantity: 0,
  topOutboundProfession: "",
  topOutboundProfessionRate: null,
  consumptionTrend: [],
  professionShares: [],
  realtimeAlerts: []
});

const loadData = async () => {
  loading.value = true;
  try {
    const res = await getDashboardOverview();
    data.value = res.data || data.value;
  } finally {
    loading.value = false;
  }
};

// 近6个月试剂消耗趋势（按原型规范：Y轴最大值 * 1.15 为顶点）
const trendOption = computed(() => {
  const points = data.value.consumptionTrend || [];
  const months = points.map((p) => p.month);
  const values = points.map((p) => Number(p.quantity || 0));
  const maxVal = values.length ? Math.max(...values) : 0;
  const yMax = maxVal > 0 ? Math.ceil(maxVal * 1.15) : 10;
  return {
    grid: { left: 52, right: 24, top: 24, bottom: 28 },
    tooltip: { trigger: "axis", valueFormatter: (v) => `${v} 件` },
    xAxis: { type: "category", boundaryGap: false, data: months, axisTick: { show: false } },
    yAxis: {
      type: "value",
      min: 0,
      max: yMax,
      minInterval: 1,
      splitLine: { lineStyle: { color: "#edf0f5" } }
    },
    series: [
      {
        name: "消耗数量",
        type: "line",
        smooth: true,
        symbolSize: 7,
        data: values,
        itemStyle: { color: "#3266e3" },
        lineStyle: { width: 2.5, color: "#3266e3" },
        areaStyle: {
          color: {
            type: "linear",
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(50, 102, 227, 0.25)" },
              { offset: 1, color: "rgba(50, 102, 227, 0.02)" }
            ]
          }
        }
      }
    ]
  };
});

// 本月各专业组试剂消耗占比
const shareColors = ["#3266e3", "#36a375", "#ed9635", "#8662c6", "#e45b67", "#48b2d8"];
const professionOption = computed(() => {
  const shares = data.value.professionShares || [];
  return {
    tooltip: { trigger: "item", formatter: "{b}：{c} 件（{d}%）" },
    legend: { bottom: 0, icon: "circle", itemWidth: 8, itemHeight: 8 },
    series: [
      {
        type: "pie",
        radius: ["50%", "72%"],
        center: ["50%", "44%"],
        label: { show: false },
        stillShowZeroSum: false,
        showEmptyCircle: true,
        data: shares.map((s, idx) => ({
          name: `${s.professionName} ${s.quantity}件 · ${s.rate}%`,
          value: Number(s.quantity || 0),
          itemStyle: { color: shareColors[idx % shareColors.length] }
        }))
      }
    ]
  };
});

onMounted(loadData);
</script>

<template>
  <section v-loading="loading" class="h-full overflow-auto bg-[#f7f9fc] text-[#303133]">
    <div class="min-w-[880px]">
      <header class="flex h-[54px] items-center justify-between gap-4 border-b border-[#e5e6eb] bg-white px-4">
        <div>
          <h2 class="m-0 text-[15px] font-bold leading-5">监管驾驶舱</h2>
          <p class="m-0 text-xs leading-4 text-[#909399]">
            管理视角 · 数据截至 {{ data.dataTime || "-" }}
          </p>
        </div>
        <el-button :icon="Refresh" :loading="loading" @click="loadData">刷新</el-button>
      </header>

      <div class="space-y-3 p-4">
        <!-- 顶部 4 张 KPI 卡片 -->
        <div class="grid grid-cols-4 gap-4">
          <div class="kpi-card blue">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 text-sm text-[#606266]">
                <span>本月入库品项</span>
                <span
                  v-if="data.monthInboundGrowthRate !== null && data.monthInboundGrowthRate !== undefined"
                  class="rounded px-1.5 py-0.5 text-xs font-medium"
                  :class="Number(data.monthInboundGrowthRate) >= 0 ? 'bg-[#eff9f4] text-[#36a375]' : 'bg-[#fff1f2] text-[#e45b67]'"
                >
                  {{ Number(data.monthInboundGrowthRate) >= 0 ? "▲" : "▼" }} {{ Math.abs(Number(data.monthInboundGrowthRate)) }}%
                </span>
              </div>
              <div class="mt-1 text-2xl font-semibold tabular-nums">
                {{ data.monthInboundItemCount }} <span class="text-sm font-normal">项</span>
              </div>
              <div class="mt-1 text-xs text-[#909399]">共 {{ data.monthInboundBatchCount }} 个批次</div>
            </div>
            <span class="kpi-icon"><Box class="h-6 w-6" /></span>
          </div>

          <div class="kpi-card red">
            <div class="min-w-0 flex-1">
              <div class="text-sm text-[#606266]">需要关注</div>
              <div class="mt-1 text-2xl font-semibold tabular-nums text-[#e45b67]">
                {{ data.attentionCount }} <span class="text-sm font-normal text-[#303133]">项</span>
              </div>
              <div class="mt-1 text-xs text-[#909399]">
                效期≤30天({{ data.expiring30Count }}) · 低库存({{ data.lowStockCount }})
              </div>
            </div>
            <span class="kpi-icon"><Bell class="h-6 w-6" /></span>
          </div>

          <div class="kpi-card orange">
            <div class="min-w-0 flex-1">
              <div class="text-sm text-[#606266]">待办事项</div>
              <div class="mt-1 text-2xl font-semibold tabular-nums">
                {{ data.todoCount }} <span class="text-sm font-normal">项</span>
              </div>
              <div class="mt-1 text-xs text-[#909399]">
                {{ data.pendingReviewCount }}审批 · {{ data.pendingAcceptCount }}验收
              </div>
            </div>
            <span class="kpi-icon"><Checked class="h-6 w-6" /></span>
          </div>

          <div class="kpi-card purple">
            <div class="min-w-0 flex-1">
              <div class="text-sm text-[#606266]">本月出库量</div>
              <div class="mt-1 text-2xl font-semibold tabular-nums">
                {{ data.monthOutboundQuantity }} <span class="text-sm font-normal">件</span>
              </div>
              <div class="mt-1 text-xs text-[#909399]">
                <template v-if="data.topOutboundProfession">
                  {{ data.topOutboundProfession }}占比：{{ data.topOutboundProfessionRate }}%
                </template>
                <template v-else>本月暂无出库</template>
              </div>
            </div>
            <span class="kpi-icon"><TrendCharts class="h-6 w-6" /></span>
          </div>
        </div>

        <!-- 图表区 -->
        <div class="grid grid-cols-3 gap-3">
          <section class="col-span-2 rounded-[10px] border border-[#e8edf5] bg-white p-4">
            <div class="mb-2 flex items-center justify-between">
              <h3 class="m-0 text-sm font-bold">试剂消耗趋势 <span class="ml-1 text-xs font-normal text-[#909399]">近 6 个月</span></h3>
              <div class="flex items-center gap-3 text-xs text-[#606266]">
                <span>已过期：<strong class="text-[#e45b67]">一级</strong></span>
                <span>临期：<strong class="text-[#e45b67]">一级</strong></span>
                <span>库存不足：<strong class="text-[#ed9635]">二级</strong></span>
              </div>
            </div>
            <ComparisonChart :option="trendOption" style="height: 240px" />
          </section>

          <section class="rounded-[10px] border border-[#e8edf5] bg-white p-4">
            <div class="mb-2 flex items-center justify-between">
              <h3 class="m-0 text-sm font-bold">各专业组试剂消耗占比 <span class="ml-1 text-xs font-normal text-[#909399]">本月</span></h3>
            </div>
            <ComparisonChart :option="professionOption" style="height: 240px" />
          </section>
        </div>

        <!-- 实时预警表格（仅显示已过期、30天临期、库存不足） -->
        <section class="rounded-[10px] border border-[#e8edf5] bg-white p-4">
          <div class="mb-2 flex items-center justify-between">
            <h3 class="m-0 text-sm font-bold">
              实时预警
              <span class="ml-1 text-xs font-normal text-[#909399]">仅显示已过期、30天临期和库存不足</span>
            </h3>
            <span class="text-xs text-[#909399]">共 {{ (data.realtimeAlerts || []).length }} 条</span>
          </div>
          <el-table :data="data.realtimeAlerts || []" stripe empty-text="当前无过期、临期或低库存预警">
            <el-table-column prop="level" label="预警等级" width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="row.level === '一级' ? 'danger' : 'warning'" size="small">{{ row.level }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="type" label="类型" width="110" align="center" />
            <el-table-column prop="productName" label="商品名称" min-width="200" show-overflow-tooltip />
            <el-table-column prop="batchNo" label="批号" width="140" />
            <el-table-column prop="currentValue" label="当前值" width="110" align="right" />
            <el-table-column prop="threshold" label="阈值" width="150" align="center" />
            <el-table-column prop="statusText" label="状态" width="110" align="center">
              <template #default="{ row }">
                <span :class="row.level === '一级' ? 'font-medium text-[#e45b67]' : 'font-medium text-[#ed9635]'">
                  {{ row.statusText }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </section>
      </div>
    </div>
  </section>
</template>

<style scoped>
.kpi-card {
  display: flex;
  min-height: 108px;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 16px;
  border-radius: 10px;
  border: 1px solid #e8edf5;
  background: linear-gradient(135deg, #fff 20%, var(--metric-tint) 100%);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}
.blue { --metric-color: #3266e3; --metric-highlight: #79a8ff; --metric-tint: #f0f5ff; }
.purple { --metric-color: #8662c6; --metric-highlight: #b7a0e8; --metric-tint: #f5f0fb; }
.orange { --metric-color: #ed9635; --metric-highlight: #ffcd88; --metric-tint: #fff6ec; }
.red { --metric-color: #e45b67; --metric-highlight: #ff9da5; --metric-tint: #fff1f2; }
.kpi-icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  box-sizing: border-box;
  width: 52px;
  height: 52px;
  border: 4px solid #ffffff8c;
  border-radius: 50%;
  background: linear-gradient(155deg, var(--metric-highlight), var(--metric-color));
  box-shadow: 0 4px 10px #2041752e;
  color: #fff;
}
</style>
