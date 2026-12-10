<script setup>
import { ref } from "vue";
import { Box, Collection, Document, Download, PieChart } from "@element-plus/icons-vue";
import Pagination from "@/components/pagination/index.vue";
import StatisticsCards from "../StatisticsCards.vue";

const dates = ref([]);
const orderType = ref("all");
const keyword = ref("");

// 原型展示值直接写在当前菜单页面内。
const cards = [
    { label: "期间总单数", value: 4, unit: "单", icon: Document, tone: "blue" },
  { label: "期间总入库数量", value: 242, unit: "盒", icon: Box, tone: "green" },
  { label: "商品明细", value: 4, unit: "条", icon: Collection, tone: "purple" },
  {
    label: "入库业务构成（按数量）", icon: PieChart, tone: "green",
    items: [
      { label: "退库入库", value: "4.1%", color: "#3562ec" },
      { label: "手工入库", value: "4.1%", color: "#169c81" },
      { label: "盘盈入库", value: "4.1%", color: "#8866cc" },
      { label: "验收入库", value: "87.6%", color: "#af7525" }
    ]
  }
];

const rows = [
  {
    orderNo: "RK20261015-0012", date: "2026-11-01", type: "退库入库", warehouseName: "生化",
    quantity: 10, amount: "¥1,200.00", supplierName: "雅培", status: "未验收",
    details: [{ productName: "葡萄糖测定试剂盒", batchNo: "GL261001", quantity: 10, price: "¥120.00", amount: "¥1,200.00" }]
  },
  {
    orderNo: "RK20261015-0013", date: "2026-11-01", type: "手工入库", warehouseName: "生化",
    quantity: 10, amount: "¥1,200.00", supplierName: "罗氏", status: "合格",
    details: [{ productName: "总胆固醇测定试剂盒", batchNo: "TC261002", quantity: 10, price: "¥120.00", amount: "¥1,200.00" }]
  },
  {
    orderNo: "RK20261015-0014", date: "2026-11-01", type: "盘盈入库", warehouseName: "生化",
    quantity: 10, amount: "¥1,200.00", supplierName: "西门子", status: "合格",
    details: [{ productName: "尿酸测定试剂盒", batchNo: "UA261003", quantity: 10, price: "¥120.00", amount: "¥1,200.00" }]
  },
  {
    orderNo: "RK20261102-0015", date: "2026-11-02", type: "验收入库", warehouseName: "免疫",
    quantity: 212, amount: "¥975,200.00", supplierName: "罗氏", status: "合格",
    details: [{ productName: "雌二醇测定试剂盒", batchNo: "250821", quantity: 212, price: "¥4,600.00", amount: "¥975,200.00" }]
  }
];
</script>

<template>
  <section class="h-full overflow-auto bg-white text-[#303133]">
    <div class="min-w-[840px]">
      <header class="flex h-[49px] items-center justify-between gap-4 border-b border-[#e5e6eb] px-4">
        <div>
          <h2 class="m-0 text-sm font-bold leading-5">入库明细汇总</h2>
          <p class="m-0 text-xs leading-4 text-[#909399]">按时间汇总入库单与入库数量 · 演示数据</p>
        </div>
        <el-button type="primary" :icon="Download">汇总导出</el-button>
      </header>
      <div class="space-y-2 px-4 py-2">
        <div class="flex flex-wrap items-center gap-3 rounded-lg bg-[#f7f8fa] p-3">
          <span class="text-sm font-bold">筛选条件</span>
          <div>
            <el-date-picker
            v-model="dates" type="daterange" value-format="YYYY-MM-DD" range-separator="至"
              start-placeholder="开始日期" end-placeholder="结束日期" aria-label="单据日期范围" class="!w-[260px]"
            />
          </div>
          <el-select v-model="orderType" aria-label="单据类型" class="!w-[135px]">
            <el-option label="全部方式" value="all" />
            <el-option label="退库入库" value="退库入库" />
            <el-option label="手工入库" value="手工入库" />
            <el-option label="盘盈入库" value="盘盈入库" />
            <el-option label="验收入库" value="验收入库" />
          </el-select>
          <el-input v-model="keyword" placeholder="入库单号/商品/批号" aria-label="搜索单据" clearable class="!w-[220px]" />
          <el-button type="primary">查询</el-button>
        </div>
        <StatisticsCards :cards="cards" />
        <section>
          <h3 class="m-0 border-b border-[#edf0f5] py-2 text-sm font-bold">入库单价流水明细（{{ rows.length }} 条）</h3>
          <el-table :data="rows" row-key="orderNo" stripe empty-text="暂无单据">
            <el-table-column type="expand" width="44">
              <template #default="{ row }">
                <div class="bg-[#f7f8fa] px-6 py-2">
                  <el-table :data="row.details" size="small">
                    <el-table-column prop="productName" label="商品名称" min-width="185" />
                    <el-table-column prop="batchNo" label="批号" min-width="110" />
                    <el-table-column prop="quantity" label="数量（盒）" align="right" min-width="95" />
                    <el-table-column label="单价" align="right" min-width="100">
                      <template #default="{ row: item }">{{ item.price }}</template>
                    </el-table-column>
                    <el-table-column label="金额" align="right" min-width="110">
                      <template #default="{ row: item }">{{ item.amount }}</template>
                    </el-table-column>
                  </el-table>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="orderNo" label="入库单号" min-width="165" />
            <el-table-column prop="date" label="入库时间" min-width="110" />
            <el-table-column prop="type" label="入库类型" min-width="100" />
            <el-table-column prop="warehouseName" label="入库仓库" min-width="95" />
            <el-table-column prop="quantity" label="总数量" align="right" min-width="75" />
            <el-table-column label="总金额" align="right" min-width="105">
              <template #default="{ row }">{{ row.amount }}</template>
            </el-table-column>
            <el-table-column prop="supplierName" label="供应商" align="center" min-width="90" />
            <el-table-column label="验证状态" align="center" min-width="95">
              <template #default="{ row }">
                <el-tag :type="row.status == '未验收' ? 'warning' : 'success'" size="small">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
          <Pagination :total="rows.length" :page="1" :size="20" layout="total, prev, pager, next" />
        </section>
      </div>
    </div>
  </section>
</template>
