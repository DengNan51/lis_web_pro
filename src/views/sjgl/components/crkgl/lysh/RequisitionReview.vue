<script setup>
import { computed, ref } from "vue";
import StockPage from "../StockPage.vue";
import { requestRecords } from "../requestRecords";

const tab = ref("pending");
const visible = ref(false);
const activeRow = ref({});
const columns = [
  { prop: "orderNo", label: "申领单号", minWidth: 190 },
  { prop: "createdAt", label: "申领时间", minWidth: 160 },
  { prop: "productName", label: "商品", minWidth: 240 },
  { prop: "quantity", label: "数量", width: 90 },
  { prop: "amount", label: "预估金额", width: 100 },
  { prop: "group", label: "专业组", minWidth: 130 },
  { prop: "instrument", label: "仪器", minWidth: 110 },
  { prop: "applicant", label: "申领人", width: 100 },
  { prop: "purpose", label: "用途", minWidth: 140 },
  { prop: "status", label: "状态", width: 110 },
  { prop: "operation", label: "操作", width: 140, fixed: "right" }
];
const filters = [{ prop: "group", placeholder: "全部专业组", options: ["生化组", "免疫组", "临检组"] }];

// 原型的待审核和全部申请分别展示，审批入口不补充未定义流程。
const rows = computed(() => (tab.value == "pending" ? requestRecords.value.filter((item) => item.status == "待审批") : requestRecords.value));

// 查看仅展示当前单据已提供的字段。
const viewRequest = (row) => {
  activeRow.value = row;
  visible.value = true;
};
</script>

<template>
  <StockPage
    title="领用审批"
    subtitle="专业组长/科主任审批领用申请，通过后进入出库作业"
    :columns="columns"
    :rows="rows"
    :filters="filters"
    :search-fields="['orderNo', 'applicant', 'group']"
    placeholder="请输入申请人/专业组/单号"
  >
    <template #actions><el-button type="primary" disabled>全部审批</el-button></template>
    <template #tabs>
      <el-tabs v-model="tab">
        <el-tab-pane label="待审核" name="pending" />
        <el-tab-pane label="全部申请" name="all" />
      </el-tabs>
    </template>
    <template #operation="{ row }">
      <el-button link type="primary" disabled>审批</el-button>
      <el-button link type="primary" @click="viewRequest(row)">查看</el-button>
    </template>
    <template #dialogs>
      <el-dialog v-model="visible" title="领用单详情" width="800px" append-to-body destroy-on-close>
        <el-descriptions :column="2" border>
          <el-descriptions-item v-for="item in columns.filter((item) => item.prop != 'operation')" :key="item.prop" :label="item.label">
            {{ activeRow[item.prop] }}
          </el-descriptions-item>
        </el-descriptions>
        <template #footer><el-button @click="visible = false">关闭</el-button></template>
      </el-dialog>
    </template>
  </StockPage>
</template>
