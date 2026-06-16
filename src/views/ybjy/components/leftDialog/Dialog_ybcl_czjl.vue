<template>
  <el-dialog v-model="visible" title="操作记录" width="1200px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content">
      <div class="filter-bar">
        <el-form :model="filters" class="filter-form" inline>
          <el-form-item label="检验组">
            <el-select
              v-model="filters.testGroupId"
              placeholder="请选择"
              class="!w-[150px]"
              clearable
              @change="handleSearch"
            >
              <el-option
                v-for="item in groupOptions"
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
              class="!w-[130px]"
              clearable
              @change="handleSearch"
            >
              <el-option
                v-for="item in operateTypeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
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
              placeholder="请输入条码号/操作人姓名"
              class="!w-[220px]"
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
import { ybjy_left_czjl_page, getCurrentUserCheckGroup } from "@/api/server/ybjy/ybjy_left_yb";

const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  }
});

const visible = ref(false);
const sampleData = ref(null);
const tableRef = ref(null);
const groupOptions = ref([]);

// 过滤条件状态 (UI展示为单选)
const filters = ref({
  testGroupId: "",
  operateType: "",
  opTimeRange: [],
  keyword: ""
});

// 操作类型下拉选项
const operateTypeOptions = [
  { label: '核收', value: '核收' },
  { label: '撤销核收', value: '撤销核收' },
  { label: '删除', value: '删除' },
  { label: '修改', value: '修改' },
  { label: '检验确认', value: '检验确认' },
  { label: '初审', value: '初审' },
  { label: '审核', value: '审核' },
  { label: '取消确认', value: '取消确认' },
  { label: '取消审核', value: '取消审核' },
  { label: '样本拒收', value: '样本拒收' },
  { label: '删除检验单恢复', value: '删除检验单恢复' },
  { label: '复查', value: '复查' },
  { label: '取消复查', value: '取消复查' }
];

// 表格展示列定义
const columns = [
  { prop: "barCode", label: "条码号", width: "160px" },
  { prop: "operateType", label: "操作类型", width: "120px" },
  { prop: "operateContent", label: "操作内容", minWidth: "200px" },
  { prop: "operatorName", label: "操作人", width: "120px" },
  { prop: "operateTime", label: "操作时间", width: "180px" },
  { prop: "ipAddress", label: "IP", width: "140px" }
];

// 加载检验组选项列表
const loadGroupOptions = async () => {
  try {
    const res = await getCurrentUserCheckGroup();
    if (res.code === 200 && res.data) {
      groupOptions.value = res.data;
    }
  } catch (error) {
    console.error("加载检验组列表失败:", error);
  }
};

// 获取操作日志列表接口适配 (将单选的值封装成数组传给后端)
const fetchList = async (params = {}) => {
  const queryParams = {
    pageNum: params.pageNum || 1,
    pageSize: params.pageSize || 20,
    keyword: filters.value.keyword || undefined,
    testGroupIds: filters.value.testGroupId ? [Number(filters.value.testGroupId)] : undefined,
    operateTypes: filters.value.operateType ? [filters.value.operateType] : undefined,
    startTime: filters.value.opTimeRange?.[0] ? `${filters.value.opTimeRange[0]} 00:00:00` : undefined,
    endTime: filters.value.opTimeRange?.[1] ? `${filters.value.opTimeRange[1]} 23:59:59` : undefined
  };
  return ybjy_left_czjl_page(queryParams);
};

// 打开弹窗
const open = (data) => {
  visible.value = true;
  sampleData.value = data;

  // 获取当前日期并初始化时间范围
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  // 初始化过滤条件
  filters.value = {
    testGroupId: props.groupId ? Number(props.groupId) : "",
    operateType: "",
    opTimeRange: [todayStr, todayStr],
    keyword: ""
  };

  loadGroupOptions();
  handleSearch();
};

// 触发搜索
const handleSearch = () => {
  nextTick(() => {
    tableRef.value?.getList({}, true);
  });
};

// 关闭弹窗
const handleClose = () => {
  visible.value = false;
  sampleData.value = null;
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
  height: 500px; /* 原来是 300px，图中的表格内容较多，增高以提升用户体验 */
}
</style>


