<template>
  <el-dialog v-model="visible" title="操作记录" width="1200px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content">
      <div class="filter-bar">
        <el-form :model="filters" class="filter-form">
          <el-form-item label="操作时间">
            <el-date-picker v-model="filters.opTimeRange" class="!w-[250px]" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" />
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
import { nextTick, reactive, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ybjy_left_czjl_list } from "@/api/server/ybjy/ybjy_left_yb";

const visible = ref(false);
const sampleData = ref(null);
const tableRef = ref(null);

const filters = ref({
  opTimeRange: []
});

const columns = [
  { prop: "method", label: "操作类型" },
  { prop: "description", label: "操作内容" },
  { prop: "username", label: "操作人" },
  { prop: "createTime", label: "操作时间" }
  // { prop: "ip", label: "IP" }
];

const fetchList = async (params = {}) => {
  const requestData = {
    pageNum: params.pageNum || 1,
    pageSize: params.pageSize || 10,
    offset: params.offset || 0,
    module: "sample_inspection",
    createTimeStart: params.opTimeStart || "",
    createTimeEnd: params.opTimeEnd || ""
  };

  try {
    const response = await ybjy_left_czjl_list(requestData);

    if (response.code === 0) {
      return {
        code: 0,
        data: {
          records: response.data.records,
          total: response.data.total
        }
      };
    } else {
      return {
        code: response.code,
        data: { records: [], total: 0 }
      };
    }
  } catch (error) {
    console.error("获取操作记录失败:", error);
    return {
      code: -1,
      data: { records: [], total: 0 }
    };
  }
};

const open = (data) => {
  visible.value = true;
  sampleData.value = data;
  handleSearch();
};

const handleSearch = () => {
  const match = {
    opTimeStart: filters.value.opTimeRange?.[0],
    opTimeEnd: filters.value.opTimeRange?.[1]
  };
  nextTick(() => {
    tableRef.value?.getList(match, true);
  });
};

const handleReset = () => {
  filters.value.opTimeRange = [];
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
