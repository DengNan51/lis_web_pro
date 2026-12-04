<script setup>
import { onMounted, ref } from "vue";
import { getDirectOutPage, confirmDirectOut } from "@/api/server/sjgl/reagentAdjustment";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import DirectOutboundDialog from "./DirectOutboundDialog.vue";

const dialogRef = ref();
const columns = [
  { prop: "details", type: "expand", width: 50, showOverflowTooltip: false },
  { prop: "outNo", label: "出库单号", minWidth: 190 }, { prop: "outTime", label: "出库时间", minWidth: 160 },
  { prop: "warehouseName", label: "出库库房", minWidth: 120 }, { prop: "receiverName", label: "领用人", minWidth: 100 },
  { prop: "deptName", label: "使用部门", minWidth: 120 },
  { prop: "totalQuantity", label: "数量", width: 90 },
  { prop: "totalAmount", label: "金额", width: 100 }, { prop: "statusName", label: "状态", width: 100 },
  { prop: "operate", label: "操作", width: 170, fixed: "right" }
];

const tableRef = ref();
const query = ref({ keyword: "", date: "" });
const confirmingIds = ref(new Set());
const confirm = async (row) => {
  if (confirmingIds.value.has(row.id)) return;
  confirmingIds.value.add(row.id);
  try {
    await ElMessageBox.confirm(`确认出库单 ${row.outNo} 出库？确认后将扣减库存。`, "确认出库", { type: "warning" });
    const res = await confirmDirectOut({ id: row.id });
    if (res.code != 200) return;
    ElMessage.success("出库成功");
    await tableRef.value.getList();
  } catch (error) {
    if (error !== "cancel" && error !== "close") throw error;
  } finally {
    confirmingIds.value.delete(row.id);
  }
};

// 一单一行，日期范围按接口要求包含结束当天。
const getListApi = (params) => getDirectOutPage({
  pageNum: params.pageNum, pageSize: params.pageSize, keyword: query.value.keyword,
  startDate: query.value.date ? `${query.value.date[0]} 00:00:00` : undefined,
  endDate: query.value.date ? `${query.value.date[1]} 23:59:59` : undefined
});

// 查询时重置页码，翻页由 ShowTable 处理。
const search = () => {
  tableRef.value.getList({}, true);
};

onMounted(search);
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] bg-white">
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="text-[14px] font-bold text-[#303133]">直接出库</div>
      <div class="shrink-0"><el-button type="primary" @click="dialogRef.open()">新增出库</el-button></div>
    </div>
    <div class="flex items-center flex-wrap gap-[12px] px-[16px]">
      <el-input v-model="query.keyword" placeholder="请输入出库单号/领用人" clearable class="!w-[240px]" @keyup.enter="search" />
      <div>
        <el-date-picker v-model="query.date" type="daterange" value-format="YYYY-MM-DD" placeholder="选择日期" start-placeholder="开始日期" end-placeholder="结束日期" class="!w-[260px]" />
      </div>
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="px-[16px]">
      <div class="text-[14px] font-bold py-[4px]">直接出库记录</div>
    </div>
    <div class="min-h-0 flex-1 px-[16px]">
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id">
        <template #outNo="{ row }">
          <el-button link type="primary" @click="tableRef.elTableRef.toggleRowExpansion(row)">{{ row.outNo }}</el-button>
        </template>
        <template #details="{ row }">
          <div class="outbound-details">
            <div class="outbound-details__title"><span>直接出库明细</span><span class="outbound-details__count">{{ row.details?.length || 0 }} 项</span></div>
            <el-table :data="row.details || []" border class="outbound-details__table">
              <el-table-column prop="productCode" label="商品编码" min-width="120" />
              <el-table-column prop="productName" label="商品名称" min-width="200" />
              <el-table-column prop="batchNo" label="批号" min-width="120" />
              <el-table-column prop="expiryDate" label="效期" width="120" />
              <el-table-column prop="quantity" label="出库数量" width="100" />
              <el-table-column prop="unit" label="单位" width="80" />
              <el-table-column prop="instrumentName" label="使用仪器" min-width="120" />
              <el-table-column prop="price" label="单价" width="100" />
              <el-table-column prop="specification" label="规格" min-width="120" />
              <!-- 使用接口返回的批次金额，缺价留空，零元正常显示。 -->
              <el-table-column prop="amount" label="金额" width="100">
                <template #default="{ row: detail }">{{ detail.amount || detail.amount == 0 ? '¥' + detail.amount : '' }}</template>
              </el-table-column>
              <el-table-column label="出库库房" min-width="130" show-overflow-tooltip>
                <template #default>{{ row.warehouseName }}</template>
              </el-table-column>
            </el-table>
          </div>
        </template>
        <template #operate="{ row }">
          <template v-if="String(row.status) === '0'">
            <el-button link type="primary" @click="dialogRef.open(row)">修改</el-button>
            <el-button link type="primary" :loading="confirmingIds.has(row.id)" @click="confirm(row)">确认出库</el-button>
          </template>
          <el-button v-if="row.status == '1'" link type="primary" @click="dialogRef.open(row)">查看</el-button>
        </template>
        <template #statusName="{ row }">
          <el-tag v-if="row.statusName" :type="String(row.status) === '0' ? 'warning' : 'success'" size="small" effect="light">{{ row.statusName }}</el-tag>
        </template>
      </ShowTable>
    </div>
    <DirectOutboundDialog ref="dialogRef" @submit="search" />
  </div>
</template>

<style scoped lang="scss">
/* 与入库验收保持一致，通过底色和缩进区分主单与明细。 */
.outbound-details {
  padding: 16px 24px 20px 32px;
  background: #f5f7fa;
}

.outbound-details__title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  color: #303133;
  font-weight: 600;
}

.outbound-details__count {
  color: #909399;
  font-size: 12px;
  font-weight: 400;
}

.outbound-details__table {
  --el-table-border-color: #e4e7ed;
  --el-table-header-bg-color: #eaf1fb;
  --el-table-row-hover-bg-color: #f5f8fc;
}
</style>
