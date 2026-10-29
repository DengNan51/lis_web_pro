<script setup>
import { computed, onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import DocumentWizard from "../DocumentWizard.vue";
import AcceptanceDialog from "./AcceptanceDialog.vue";

const wizardRef = ref();
const acceptanceRef = ref();
const rows = ref([
  { id: "1", orderNo: "JYK-20261009-0001", createdAt: "2026-10-09 15:23", warehouse: "检验科库房", keeper: "XXX", status: "未验收" },
  { id: "2", orderNo: "JYK-20261009-0002", createdAt: "", warehouse: "", status: "验收合格" },
  { id: "3", orderNo: "JYK-20261009-0003", createdAt: "", warehouse: "", status: "不合格" }
]);
const columns = [
  { prop: "status", label: "验收状态", width: 100 },
  { prop: "orderNo", label: "入库单号", minWidth: 200 },
  { prop: "createdAt", label: "入库时间", minWidth: 160 },
  { prop: "type", label: "入库类型", minWidth: 120 },
  { prop: "method", label: "入库方式", minWidth: 110 },
  { prop: "warehouse", label: "入库仓库", minWidth: 130 },
  { prop: "productName", label: "商品名称", minWidth: 220 },
  { prop: "batchNo", label: "批号", minWidth: 120 },
  { prop: "expiryDate", label: "有效期", minWidth: 120 },
  { prop: "quantity", label: "数量", width: 80 },
  { prop: "amount", label: "金额", width: 100 },
  { prop: "keeper", label: "库房负责人", minWidth: 110 },
  { prop: "operation", label: "操作", width: 250, fixed: "right" }
];

// 待验收数量从本页示例计算，金额和今日笔数不编造原型缺失明细。
const pendingCount = computed(() => rows.value.filter((item) => item.status == "未验收").length);

// 根据验收弹窗提交的结果更新对应单据并刷新列表。
const finishAcceptance = ({ id, qualified, remark, rejectedAction }) => {
  const row = rows.value.find((item) => item.id == id);
  row.status = qualified ? "验收合格" : "不合格";
  row.remark = remark;
  row.rejectedAction = rejectedAction;
  search();
};

// 取消尚未验收的页面内入库登记。
const cancelReceipt = (row) => {
  row.status = "已取消";
  search();
};

const tableRef = ref();
const query = ref({ keyword: "", date: "", method: "", type: "" });

// 使用现有示例模拟分页接口，分页参数由 ShowTable 提供。
const getListApi = async (params) => {
  const text = query.value.keyword.trim().toLowerCase();
  const filtered = rows.value.filter((row) => {
    if (text && ![row.orderNo, row.productName, row.batchNo].filter(Boolean).join(" ").toLowerCase().includes(text)) return false;
    if (query.value.method && row.method != query.value.method) return false;
    if (query.value.type && row.type != query.value.type) return false;
    const date = query.value.date;
    if (!date) return true;
    if (!row.createdAt) return false;
    const rowDate = row.createdAt.slice(0, 10);
    return rowDate == date;
  });
  const start = (params.pageNum - 1) * params.pageSize;
  return { code: 200, data: { records: filtered.slice(start, start + params.pageSize), total: filtered.length } };
};

// 查询时重置页码，翻页由 ShowTable 处理。
const search = () => {
  tableRef.value.getList({}, true);
};

onMounted(search);
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] bg-white">
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="text-[14px] font-bold text-[#303133]">商品入库-验收</div>
      <div class="shrink-0"><el-button type="primary" @click="wizardRef.open()">手工登记入库</el-button></div>
    </div>
    <div class="px-[16px]">
      <div class="grid grid-cols-3 gap-[16px]">
        <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">今日入库</div><div class="text-[20px] text-[#303133] mt-[4px]">—</div></div>
        <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">待验收</div><div class="text-[20px] text-[#e6a23c] mt-[4px]">{{ pendingCount }} 笔</div></div>
        <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">入库金额</div><div class="text-[20px] text-[#303133] mt-[4px]">—</div></div>
      </div>
    </div>
    <div class="flex items-center flex-wrap gap-[12px] px-[16px]">
      <el-input v-model="query.keyword" placeholder="请输入单号/商品名称/批号" clearable class="!w-[240px]" @keyup.enter="search" />
      <el-select v-model="query.method" placeholder="全部入库方式" clearable class="!w-[150px]">
        <el-option v-for="item in ['物质申领', '手工入库']" :key="item" :label="item" :value="item" />
      </el-select>
      <el-select v-model="query.type" placeholder="全部入库类型" clearable class="!w-[150px]">
        <el-option v-for="item in ['采购入库', '物质申领入库', '退库入库', '盘盈入库']" :key="item" :label="item" :value="item" />
      </el-select>
      <div>
        <el-date-picker v-model="query.date" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" class="!w-[260px]" />
      </div>
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="min-h-0 flex-1 px-[16px]">
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id">
        <template #operation="{ row }">
          <el-button link type="primary" disabled>打印标签</el-button>
          <el-button link type="primary" :disabled="row.status != '未验收'" @click="acceptanceRef.open(row)">验收入库</el-button>
          <el-button link type="danger" :disabled="row.status != '未验收'" @click="cancelReceipt(row)">取消入库</el-button>
        </template>
        <template #status="{ row }">
          <el-tag v-if="row.status" :type="['不合格', '已取消'].includes(row.status) ? 'danger' : row.status == '未验收' ? 'warning' : 'success'" size="small" effect="light">{{ row.status }}</el-tag>
        </template>
      </ShowTable>
    </div>
    <DocumentWizard ref="wizardRef" title="手工登记入库" :receipt="true" :types="['手工验收入库', '申领入库', '退库入库', '盘盈入库']" />
    <AcceptanceDialog ref="acceptanceRef" @submit="finishAcceptance" />
  </div>
</template>
