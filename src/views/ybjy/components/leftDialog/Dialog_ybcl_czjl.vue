<template>
  <el-dialog v-model="visible" title="操作记录" width="1200px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content">
      <div class="filter-bar">
        <el-form :model="filters" class="filter-form">
          <!--<el-form-item label="检验组">-->
          <!--  <el-select v-model="filters.jyz" placeholder="请选择" clearable class="w-[150px]"></el-select>-->
          <!--</el-form-item>-->
          <!--<el-form-item label="操作类型">-->
          <!--  <el-select v-model="filters.opType" placeholder="请选择" clearable class="w-[150px]">-->
          <!--    <el-option v-for="item in opTypeOptions" :key="item" :label="item" :value="item" />-->
          <!--  </el-select>-->
          <!--</el-form-item>-->
          <el-form-item label="操作时间">
            <el-date-picker v-model="filters.opTimeRange" class="!w-[250px]" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" />
          </el-form-item>
          <el-form-item label="">
            <el-input v-model="filters.keyword" placeholder="请输入条码号/操作人姓名" clearable class="w-[180px]" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="table-wrap flex flex-col">
        <ShowTable class="flex-1" ref="tableRef" :columns="columns" :get-list-api="fetchList" :is-loading="true" :pagination-is-show="true" />
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { reactive, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";

const visible = ref(false);
const sampleData = ref(null);
const tableRef = ref(null);

const opTypeOptions = ["新增", "修改", "删除", "审核", "全部"];

const filters = reactive({
  opType: "",
  barcode: "",
  opTimeRange: [],
  operator: ""
});

const columns = [
  { prop: "opType", label: "操作类型" },
  { prop: "opContent", label: "操作内容" },
  { prop: "operator", label: "操作人" },
  { prop: "barcode", label: "条码号" },
  { prop: "opTime", label: "操作时间" },
  // { prop: "ip", label: "IP" }
];

const fetchList = (params = {}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 0,
        data: { records: [], total }
      });
    }, 200);
  });
};

const open = (data) => {
  visible.value = true;
  sampleData.value = data;
  handleSearch();
};

const handleSearch = () => {
  const [start, end] = filters.opTimeRange || [];
  const match = {
    opType: filters.opType,
    barcode: filters.barcode,
    operator: filters.operator,
    opTimeStart: start,
    opTimeEnd: end
  };
  tableRef.value?.getList(match, true);
};

const handleReset = () => {
  filters.opType = "";
  filters.barcode = "";
  filters.opTimeRange = [];
  filters.operator = "";
  handleSearch();
};

const handleClose = () => {
  visible.value = false;
  sampleData.value = null;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.dialog-content {
  min-height: 300px;
  display: flex;
  flex-direction: column;
}
.filter-bar {
  margin-bottom: 12px;
}
.filter-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
:deep(.filter-form .el-form-item) {
  margin-right: 0;
  margin-bottom: 0;
}
:deep(.filter-form .el-form-item__label) {
  white-space: nowrap;
}
.table-wrap {
  flex: 1;
  min-height: 300px;
}
</style>
