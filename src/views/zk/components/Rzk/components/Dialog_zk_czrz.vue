<template>
  <el-dialog v-model="visible" title="操作记录" width="1300px" :close-on-click-modal="false" @close="handleClose" destroy-on-close>
    <!-- 内容区域 -->
    <div class="dialog-content">
      <div class="filter-bar">
        <el-form :model="filters" class="filter-form" inline>
          <el-form-item label="数据模块">
            <el-select
              v-model="filters.moduleType"
              placeholder="请选择"
              class="!w-[140px]"
              clearable
              @change="handleSearch"
            >
              <el-option label="全部" value="" />
              <el-option label="质控基础数据维护" value="质控基础数据维护" />
              <el-option label="日质控" value="日质控" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="质控仪器">
            <el-select
              v-model="filters.instrumentIds"
              multiple
              collapse-tags
              collapse-tags-tooltip
              placeholder="请选择"
              class="!w-[180px]"
              clearable
              @change="handleSearch"
            >
              <el-option
                v-for="item in instrumentOptions"
                :key="item.id"
                :label="item.tname"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          
          <el-form-item label="操作类型">
            <el-select
              v-model="filters.operateType"
              placeholder="请选择"
              class="!w-[120px]"
              clearable
              @change="handleSearch"
            >
              <el-option label="全部" value="" />
              <el-option label="新增" value="新增" />
              <el-option label="修改" value="修改" />
              <el-option label="删除" value="删除" />
              <el-option label="审核" value="审核" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="操作时间">
            <el-date-picker
              v-model="filters.opTimeRange"
              class="!w-[260px]"
              type="daterange"
              range-separator="~"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              format="YYYY/MM/DD"
              @change="handleSearch"
            />
          </el-form-item>
          
          <el-form-item>
            <el-input
              v-model="filters.keyword"
              placeholder="请输入质控物/项目/操作人姓名"
              class="!w-[240px]"
              clearable
              :suffix-icon="Search"
              @keyup.enter="handleSearch"
              @clear="handleSearch"
            />
          </el-form-item>
        </el-form>
      </div>

      <div class="table-wrap flex flex-col">
        <ShowTable
          class="flex-1"
          ref="tableRef"
          :columns="columns"
          :get-list-api="fetchList"
          :is-loading="true"
          :pagination-is-show="true"
          :index-type="true"
        />
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { nextTick, ref } from "vue";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { getQcLogPage, getPubInstrument } from "@/api/server/zk/rzk";

const visible = ref(false);
const tableRef = ref(null);
const instrumentOptions = ref([]);

// 过滤筛选条件
const filters = ref({
  moduleType: "",
  instrumentIds: [],
  operateType: "",
  opTimeRange: [],
  keyword: ""
});

// 表格列定义，与质控操作日志 VO 保持一致
const columns = [
  { prop: "operateType", label: "操作类型", width: "100px" },
  { prop: "moduleType", label: "数据模块", width: "160px" },
  { prop: "instrumentName", label: "质控仪器", width: "160px" },
  { prop: "itemName", label: "质控项目", width: "160px" },
  { prop: "operateContent", label: "操作内容", minWidth: "350px" },
  { prop: "operatorName", label: "操作人", width: "100px" },
  { prop: "operateTime", label: "操作时间", width: "180px" },
  { prop: "ipAddress", label: "IP", width: "140px" }
];

// 加载当前机构下的全部质控仪器
const loadInstrumentOptions = async () => {
  try {
    const res = await getPubInstrument({
      pageNum: 1,
      pageSize: 999,
      status: 1
    });
    if (res.code === 200 && res.data && res.data.records) {
      instrumentOptions.value = res.data.records;
    }
  } catch (error) {
    console.error("加载质控仪器列表失败:", error);
  }
};

// 分页拉取操作日志数据列表
const fetchList = async (params = {}) => {
  const queryParams = {
    pageNum: params.pageNum || 1,
    pageSize: params.pageSize || 20,
    keyword: filters.value.keyword || undefined,
    moduleType: filters.value.moduleType || undefined,
    instrumentIds: filters.value.instrumentIds && filters.value.instrumentIds.length > 0 ? filters.value.instrumentIds : undefined,
    operateType: filters.value.operateType || undefined,
    startTime: filters.value.opTimeRange?.[0] ? `${filters.value.opTimeRange[0]} 00:00:00` : undefined,
    endTime: filters.value.opTimeRange?.[1] ? `${filters.value.opTimeRange[1]} 23:59:59` : undefined
  };
  return getQcLogPage(queryParams);
};

// 打开操作日志弹框
const open = () => {
  visible.value = true;

  // 获取当前日期并初始化默认的操作时间范围为当天
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  // 重置表单过滤条件
  filters.value = {
    moduleType: "",
    instrumentIds: [],
    operateType: "",
    opTimeRange: [todayStr, todayStr],
    keyword: ""
  };

  loadInstrumentOptions();
  handleSearch();
};

// 触发查询刷新
const handleSearch = () => {
  nextTick(() => {
    tableRef.value?.getList({}, true);
  });
};

// 关闭弹窗
const handleClose = () => {
  visible.value = false;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.dialog-content {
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
  height: 550px;
}
</style>
