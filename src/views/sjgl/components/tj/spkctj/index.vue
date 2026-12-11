<script setup>
import { computed, onMounted, ref } from "vue";
import { Box, Collection, Download, Timer, Warning } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import Pagination from "@/components/pagination/index.vue";
import ComparisonChart from "../../phxnyz/ComparisonChart.vue";
import StatisticsCards from "../StatisticsCards.vue";
import { exportStockStatistics, getStockStatistics } from "@/api/server/sjgl/reagentDashboard";

const loading = ref(false);
const exporting = ref(false);
const keyword = ref("");
const warehouseId = ref("");
const activeLayer = ref("");
const pageNum = ref(1);
const pageSize = ref(20);

const stats = ref({
  warehouses: [],
  totalQuantity: 0,
  batchCount: 0,
  nearExpiryCount: 0,
  expiredCount: 0,
  warehouseDistribution: [],
  statusDistribution: { totalBatchCount: 0, normalCount: 0, nearCount: 0, expiredCount: 0 },
  expiryDistribution: [
    { code: "LT30", label: "<30天", quantity: 0, batchCount: 0 },
    { code: "D30_89", label: "30–89天", quantity: 0, batchCount: 0 },
    { code: "D90_179", label: "90–179天", quantity: 0, batchCount: 0 },
    { code: "GE180", label: "≥180天", quantity: 0, batchCount: 0 }
  ],
  records: [],
  total: 0
});

const statusMap = {
  normal: { label: "正常", color: "#21a67a", tag: "success" },
  near: { label: "临期", color: "#d39a29", tag: "warning" },
  expired: { label: "过期", color: "#e45b67", tag: "danger" }
};

const cards = computed(() => [
  { label: "库存总量", value: stats.value.totalQuantity ?? 0, unit: "盒", icon: Box, tone: "purple" },
  { label: "在库批号", value: stats.value.batchCount ?? 0, unit: "个", icon: Collection, tone: "blue" },
  { label: "临期批号", value: stats.value.nearExpiryCount ?? 0, unit: "个", icon: Timer, tone: "orange" },
  { label: "过期批号", value: stats.value.expiredCount ?? 0, unit: "个", icon: Warning, tone: "red" }
]);

const warehouseOption = computed(() => {
  const list = stats.value.warehouseDistribution || [];
  return {
    grid: { left: 112, right: 65, top: 10, bottom: 28 },
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" }, valueFormatter: (v) => `${v} 盒` },
    xAxis: { type: "value", minInterval: 1, splitLine: { lineStyle: { color: "#edf0f5" } } },
    yAxis: { type: "category", inverse: true, data: list.map((d) => d.warehouseName), axisTick: { show: false } },
    series: [{
      type: "bar", barMaxWidth: 18, data: list.map((d) => d.quantity),
      itemStyle: { color: "#4e75e8", borderRadius: [0, 4, 4, 0] },
      label: { show: true, position: "right", formatter: "{c} 盒" }
    }]
  };
});

const statusOption = computed(() => {
  const sd = stats.value.statusDistribution || { totalBatchCount: 0, normalCount: 0, nearCount: 0, expiredCount: 0 };
  return {
    title: { text: String(sd.totalBatchCount ?? 0), subtext: "总批号", left: "center", top: "34%" },
    tooltip: { trigger: "item", formatter: "{b}：{c} 个（{d}%）" },
    legend: { bottom: 4, selectedMode: false },
    series: [{
      type: "pie", radius: ["53%", "73%"], center: ["50%", "45%"],
      label: { show: false }, stillShowZeroSum: false, showEmptyCircle: true,
      data: [
        { name: "正常", value: sd.normalCount ?? 0, itemStyle: { color: "#21a67a" } },
        { name: "临期", value: sd.nearCount ?? 0, itemStyle: { color: "#d39a29" } },
        { name: "过期", value: sd.expiredCount ?? 0, itemStyle: { color: "#e45b67" } }
      ]
    }]
  };
});

const layerColors = { LT30: "#e45b67", D30_89: "#d39a29", D90_179: "#4e75e8", GE180: "#21a67a" };
const expiryOption = computed(() => {
  const list = stats.value.expiryDistribution || [];
  return {
    grid: { left: 50, right: 26, top: 26, bottom: 30 },
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" }, valueFormatter: (v) => `${v} 盒` },
    xAxis: { type: "category", data: list.map((d) => d.label), axisTick: { show: false } },
    yAxis: { type: "value", minInterval: 1, splitLine: { lineStyle: { color: "#edf0f5" } } },
    series: [{
      type: "bar", barMaxWidth: 88, label: { show: true, position: "top", formatter: "{c} 盒" },
      data: list.map((d) => ({
        value: d.quantity ?? 0,
        itemStyle: { color: layerColors[d.code] || "#4e75e8", borderRadius: [4, 4, 0, 0] }
      }))
    }]
  };
});

const buildQuery = () => ({
  warehouseId: warehouseId.value || undefined,
  keyword: keyword.value.trim() || undefined,
  expiryLayer: activeLayer.value || undefined,
  pageNum: pageNum.value,
  pageSize: pageSize.value
});

const loadData = async (resetPage = false) => {
  if (resetPage) pageNum.value = 1;
  loading.value = true;
  try {
    const res = await getStockStatistics(buildQuery());
    if (res.data) {
      stats.value = res.data;
    }
  } finally {
    loading.value = false;
  }
};

const toggleLayer = (code) => {
  activeLayer.value = activeLayer.value === code ? "" : code;
  loadData(true);
};

const changePage = ({ page, size }) => {
  pageNum.value = page;
  pageSize.value = size;
  loadData(false);
};

const handleExport = async () => {
  if (exporting.value) return;
  exporting.value = true;
  try {
    const res = await exportStockStatistics(buildQuery());
    const blob = res instanceof Blob ? res : new Blob([res]);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `商品库存统计_${new Date().toISOString().slice(0, 10)}.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch (e) {
    ElMessage.error("导出失败，请稍后重试");
  } finally {
    exporting.value = false;
  }
};

onMounted(() => loadData(true));
</script>

<template>
  <section v-loading="loading" class="h-full overflow-auto bg-white text-[#303133]">
    <div class="min-w-[840px]">
      <header class="flex h-[49px] items-center justify-between gap-4 border-b border-[#e5e6eb] px-4">
        <div>
          <h2 class="m-0 text-sm font-bold leading-5">库存数量统计</h2>
          <p class="m-0 text-xs leading-4 text-[#909399]">实时库存数量与批号结构</p>
        </div>
        <div class="flex shrink-0 items-center gap-3">
          <el-input
            v-model="keyword"
            aria-label="搜索商品或批号"
            placeholder="搜索商品/批号"
            clearable
            class="!w-[200px]"
            @keyup.enter="loadData(true)"
            @clear="loadData(true)"
          />
          <el-select v-model="warehouseId" aria-label="仓库" placeholder="全部仓库" clearable class="!w-[165px]" @change="loadData(true)">
            <el-option v-for="item in stats.warehouses" :key="item.id" :label="item.warehouseName" :value="item.id" />
          </el-select>
          <el-button type="primary" @click="loadData(true)">查询</el-button>
          <el-button type="primary" plain :icon="Download" :loading="exporting" @click="handleExport">导出</el-button>
        </div>
      </header>

      <div class="space-y-2 px-4 py-2">
        <StatisticsCards :cards="cards" />
        <div class="grid grid-cols-3 gap-2">
          <section class="col-span-2">
            <h3 class="m-0 py-2 text-sm font-bold">库存数量 - 仓库分布</h3>
            <ComparisonChart :option="warehouseOption" style="height: 218px" />
          </section>
          <section>
            <h3 class="m-0 py-2 text-sm font-bold">批号状态分布</h3>
            <ComparisonChart :option="statusOption" style="height: 218px" />
          </section>
          <section class="col-span-3">
            <div class="flex items-center justify-between border-b border-[#edf0f5] py-2">
              <h3 class="m-0 text-sm font-bold">
                库存数量 - 效期分层
                <span class="ml-1 text-xs font-normal text-[#909399]">点击分层按钮筛选下方批号明细</span>
              </h3>
              <div class="flex items-center gap-2">
                <el-button
                  v-for="layer in stats.expiryDistribution"
                  :key="layer.code"
                  size="small"
                  :type="activeLayer === layer.code ? 'primary' : 'default'"
                  class="!ml-0"
                  @click="toggleLayer(layer.code)"
                >{{ layer.label }}（{{ layer.batchCount }}）</el-button>
              </div>
            </div>
            <ComparisonChart :option="expiryOption" style="height: 210px" />
          </section>
        </div>

        <section>
          <div class="flex items-center justify-between border-b border-[#edf0f5] py-2">
            <h3 class="m-0 text-sm font-bold">批号库存明细（{{ stats.total || 0 }} 条）</h3>
            <el-button v-if="activeLayer" link type="primary" size="small" @click="toggleLayer(activeLayer)">
              清除效期分层筛选
            </el-button>
          </div>
          <el-table :data="stats.records || []" stripe empty-text="暂无批号库存">
            <el-table-column prop="productName" label="商品名称" min-width="190" show-overflow-tooltip />
            <el-table-column prop="batchNo" label="批号" min-width="105" />
            <el-table-column prop="warehouseName" label="仓库" min-width="120" />
            <el-table-column label="库存数量" align="right" min-width="100">
              <template #default="{ row }">{{ row.quantity }} {{ row.packageUnit || "盒" }}</template>
            </el-table-column>
            <el-table-column label="效期至（倒计时）" align="center" min-width="185">
              <template #default="{ row }">
                {{ row.expirationDate || "-" }}
                <span class="ml-2" :style="{ color: (statusMap[row.status] || statusMap.normal).color }">{{ row.expiryText }}</span>
              </template>
            </el-table-column>
            <el-table-column label="批号状态" align="center" min-width="85">
              <template #default="{ row }">
                <el-tag :type="(statusMap[row.status] || statusMap.normal).tag" size="small">
                  {{ (statusMap[row.status] || statusMap.normal).label }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
          <Pagination
            :total="Number(stats.total || 0)"
            :page="pageNum"
            :size="pageSize"
            layout="total, prev, pager, next"
            @on-change="changePage"
          />
        </section>
      </div>
    </div>
  </section>
</template>
