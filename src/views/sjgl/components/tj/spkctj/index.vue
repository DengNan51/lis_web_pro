<script setup>
import { ref } from "vue";
import { Box, Collection, Download, Timer, Warning } from "@element-plus/icons-vue";
import Pagination from "@/components/pagination/index.vue";
import ComparisonChart from "../../phxnyz/ComparisonChart.vue";
import StatisticsCards from "../StatisticsCards.vue";

const keyword = ref("");
const warehouse = ref("all");

const warehouses = ["生化组冰箱", "血液组货架", "分子组冰箱", "急诊组冰箱", "免疫组冷库"];
const layers = ["<30天", "30–89天", "90–179天", "≥180天"];
const statusMap = {
  normal: { label: "正常", color: "#21a67a", tag: "success" },
  near: { label: "临期", color: "#d39a29", tag: "warning" },
  expired: { label: "过期", color: "#e45b67", tag: "danger" }
};

const cards = [
    { label: "库存总量", value: 313, unit: "盒", icon: Box, tone: "purple" },
  { label: "在库批号", value: 8, unit: "个", icon: Collection, tone: "blue" },
  { label: "临期批号", value: 2, unit: "个", icon: Timer, tone: "orange" },
  { label: "过期批号", value: 1, unit: "个", icon: Warning, tone: "red" }
];

// 效期和倒计时固定为同一展示日期的样例。
const rows = [
  {
    productName: "雌二醇测定试剂盒", batchNo: "250821", warehouseName: "免疫组冷库", quantity: 6,
    expirationDate: "2026-12-27", expiryText: "剩 17 天", status: "near"
  },
  {
    productName: "雌二醇测定试剂盒", batchNo: "240821", warehouseName: "免疫组冷库", quantity: 16,
    expirationDate: "2027-04-04", expiryText: "剩 115 天", status: "normal"
  },
  {
    productName: "降钙素原测定试剂盒", batchNo: "323234", warehouseName: "急诊组冰箱", quantity: 2,
    expirationDate: "2026-10-26", expiryText: "过期 45 天", status: "expired"
  },
  {
    productName: "降钙素原测定试剂盒", batchNo: "323240", warehouseName: "急诊组冰箱", quantity: 24,
    expirationDate: "2027-01-04", expiryText: "剩 25 天", status: "near"
  },
  {
    productName: "全血细胞分析试剂", batchNo: "260901", warehouseName: "血液组货架", quantity: 115,
    expirationDate: "2027-07-08", expiryText: "剩 210 天", status: "normal"
  },
  {
    productName: "葡萄糖测定试剂盒", batchNo: "GL261001", warehouseName: "生化组冰箱", quantity: 80,
    expirationDate: "2027-08-07", expiryText: "剩 240 天", status: "normal"
  },
  {
    productName: "核酸提取试剂盒", batchNo: "260906", warehouseName: "分子组冰箱", quantity: 30,
    expirationDate: "2027-02-08", expiryText: "剩 60 天", status: "normal"
  },
  {
    productName: "尿酸测定试剂盒", batchNo: "UA261003", warehouseName: "生化组冰箱", quantity: 40,
    expirationDate: "2027-04-19", expiryText: "剩 130 天", status: "normal"
  }
];

const warehouseOption = {
  grid: { left: 112, right: 65, top: 10, bottom: 28 },
  tooltip: { trigger: "axis", axisPointer: { type: "shadow" }, valueFormatter: (value) => `${value} 盒` },
  xAxis: { type: "value", minInterval: 1, splitLine: { lineStyle: { color: "#edf0f5" } } },
  yAxis: { type: "category", inverse: true, data: ["生化组冰箱", "血液组货架", "分子组冰箱", "急诊组冰箱", "免疫组冷库"], axisTick: { show: false } },
  series: [{
    type: "bar", barMaxWidth: 18, data: [120, 115, 30, 26, 22],
    itemStyle: { color: "#4e75e8", borderRadius: [0, 4, 4, 0] },
    label: { show: true, position: "right", formatter: "{c} 盒" }
  }]
};

const statusOption = {
  title: { text: "8", subtext: "总批号", left: "center", top: "34%" },
  tooltip: { trigger: "item", formatter: "{b}：{c} 个（{d}%）" },
  legend: { bottom: 4, selectedMode: false },
  series: [{
    type: "pie", radius: ["53%", "73%"], center: ["50%", "45%"],
    label: { show: false }, stillShowZeroSum: false, showEmptyCircle: true,
    data: [
      { name: "正常", value: 5, itemStyle: { color: "#21a67a" } },
      { name: "临期", value: 2, itemStyle: { color: "#d39a29" } },
      { name: "过期", value: 1, itemStyle: { color: "#e45b67" } }
    ]
  }]
};

const expiryOption = {
  grid: { left: 50, right: 26, top: 26, bottom: 30 },
  tooltip: { trigger: "axis", axisPointer: { type: "shadow" }, valueFormatter: (value) => `${value} 盒` },
  xAxis: { type: "category", data: layers, axisTick: { show: false } },
  yAxis: { type: "value", minInterval: 1, splitLine: { lineStyle: { color: "#edf0f5" } } },
  series: [{
    type: "bar", barMaxWidth: 88, label: { show: true, position: "top", formatter: "{c} 盒" },
    data: [
      { value: 32, itemStyle: { color: "#e45b67", borderRadius: [4, 4, 0, 0] } },
      { value: 30, itemStyle: { color: "#d39a29", borderRadius: [4, 4, 0, 0] } },
      { value: 56, itemStyle: { color: "#4e75e8", borderRadius: [4, 4, 0, 0] } },
      { value: 195, itemStyle: { color: "#21a67a", borderRadius: [4, 4, 0, 0] } }
    ]
  }]
};
</script>

<template>
  <section class="h-full overflow-auto bg-white text-[#303133]">
    <div class="min-w-[840px]">
      <header class="flex h-[49px] items-center justify-between gap-4 border-b border-[#e5e6eb] px-4">
        <div>
          <h2 class="m-0 text-sm font-bold leading-5">库存数量统计</h2>
          <p class="m-0 text-xs leading-4 text-[#909399]">库存数量与批号结构 · 演示数据</p>
        </div>
        <div class="flex shrink-0 items-center gap-3">
          <el-input v-model="keyword" aria-label="搜索商品或批号" placeholder="搜索商品/批号" clearable class="!w-[200px]" />
          <el-select v-model="warehouse" aria-label="仓库" class="!w-[155px]">
            <el-option label="全部仓库" value="all" />
            <el-option v-for="item in warehouses" :key="item" :label="item" :value="item" />
          </el-select>
          <el-button type="primary" :icon="Download">导出</el-button>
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
              <h3 class="m-0 text-sm font-bold">库存数量 - 效期分层</h3>
              <div class="flex items-center gap-2">
                <el-button
                  v-for="layer in layers" :key="layer" size="small" class="!ml-0"
                >{{ layer }}</el-button>
              </div>
            </div>
            <ComparisonChart :option="expiryOption" style="height: 210px" />
          </section>
        </div>
        <section>
          <div class="flex items-center gap-2 border-b border-[#edf0f5] py-2">
            <h3 class="m-0 text-sm font-bold">批号库存明细（{{ rows.length }} 条）</h3>
          </div>
          <el-table :data="rows" stripe empty-text="暂无批号库存">
            <el-table-column prop="productName" label="商品名称" min-width="190" />
            <el-table-column prop="batchNo" label="批号" min-width="105" />
            <el-table-column prop="warehouseName" label="仓库" min-width="120" />
            <el-table-column label="库存数量" align="right" min-width="100">
              <template #default="{ row }">{{ row.quantity }} 盒</template>
            </el-table-column>
            <el-table-column label="效期至（倒计时）" align="center" min-width="185">
              <template #default="{ row }">
                {{ row.expirationDate }}
                <span class="ml-2" :style="{ color: statusMap[row.status].color }">{{ row.expiryText }}</span>
              </template>
            </el-table-column>
            <el-table-column label="批号状态" align="center" min-width="85">
              <template #default="{ row }">
                <el-tag :type="statusMap[row.status].tag" size="small">{{ statusMap[row.status].label }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
          <Pagination :total="rows.length" :page="1" :size="20" layout="total, prev, pager, next" />
        </section>
      </div>
    </div>
  </section>
</template>
