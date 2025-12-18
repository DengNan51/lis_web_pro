<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-16 13:52:50
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-16 14:37:42
 * @FilePath: \lis_web\src\views\ybqs\components\Dialog_ybqs.vue
 * @Description: 样本签收弹窗
-->
<template>
  <el-dialog v-model="visible" title="样本签收" width="1400px" :close-on-click-modal="false" @close="handleClose">
      <!-- 顶部搜索区域 - 居中布局 -->
    <div class="flex items-center justify-center pt-[20px] pb-[20px]">
      <el-date-picker v-model="query.date" type="date" placeholder="2022/10/24" value-format="YYYY-MM-DD" class="w-[140px] !h-[50px]" @change="handleSearch" size="large" />
      <el-input v-model="searchKeyword" placeholder="请输入关键字号/扫码查询" clearable class="w-[450px] h-[40px] ml-[12px] mr-[12px]" @change="handleSearch" size="large">
        <template #prefix>
          <el-icon>
            <Search />
          </el-icon>
        </template>
        <template #append>
          <el-button type="primary" @click="handleSearch">查询</el-button>
        </template>
      </el-input>
      <el-button type="primary" size="large" @click="handleConfirmReceive" class="h-[40px]">确认签收</el-button>
    </div>
    <!-- 表格区域 - 白色卡片 -->
    <div class="h-[540px] overflow-hidden w-[1272px] ml-auto mr-auto p-[16px] bg-white/80 flex flex-col rounded-[12px]">
      <!-- 统计信息 -->
      <div class="flex items-center justify-between mb-[14px]">
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2" v-for="(item,index) in tagCount" :key="index">
            <div class="w-[14px] h-[14px]" :style="{ backgroundColor: item.color }"></div>
            <span class="text-sm">{{ item.sampleTubeName }} {{ item.count }}</span>
          </div>
        </div>
      </div>

      <!-- 表格区域 -->
      <div class="flex-1 overflow-hidden">
        <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false" :get-list-api="getListApi" :is-show-selection="true" :index-type="true" @handleSelectionChange="handleSelectionChange">
          <template #tubeType="{ row }">
            <el-tag :color="row.tubeTypeColor" style="color: #fff" :hit="false">{{ row.tubeTypeName }}</el-tag>
          </template>
        </ShowTable>
      </div>
    </div>

  </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { USE_MOCK, mockWqsData, mockApiResponse } from "../mockData";
import { ybqs_wqs_getTableList } from "@/api/server/ybcj/ybcjTest.js";

const emits = defineEmits(["confirm", "refresh"]);

const visible = ref(false);
const loading = ref(false);
const tableRef = ref();
const selectedRows = ref([]);
const searchKeyword = ref("");

const query = reactive({
  date: "",
  keyword: ""
});

const tagCount = ref([]);

// 表格列定义
const columns = [
  { prop: "deliveryTime", label: "送检机构", minWidth: 100 },
  { prop: "arrivalTime", label: "送检科室", minWidth: 100 },
  { prop: "barcode", label: "条码号", minWidth: 120 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "address", label: "性别", minWidth: 60, showOverflowTooltip: true },
  { prop: "age", label: "年龄", minWidth: 60 },
  { prop: "expressSource", label: "就诊类型", minWidth: 100 },
  { prop: "tubeType", label: "分管类型", minWidth: 100, showOverflowTooltip: true },
  { prop: "sampleCode", label: "样本类型", minWidth: 100 },
  { prop: "sampleNo", label: "申请项目", minWidth: 100 }
];

// 获取Mock数据
const getMockData = () => {
  let filteredList = [...mockWqsData.records];
  
  // 关键字搜索
  if (searchKeyword.value) {
    filteredList = filteredList.filter(
      (item) =>
        item.barcode?.includes(searchKeyword.value) ||
        item.patientName?.includes(searchKeyword.value)
    );
  }
  
  return mockApiResponse({
    total: filteredList.length,
    records: filteredList
  });
};

// 获取样本类型统计数据
const getTagCountData = async () => {
  if (USE_MOCK) {
    tagCount.value = [
      { sampleTubeName: "黄管", color: "#FCD34D", count: 210 },
      { sampleTubeName: "灰管", color: "#9CA3AF", count: 100 },
      { sampleTubeName: "粉红色管", color: "#FCA5A5", count: 420 },
      { sampleTubeName: "急", color: "#EF4444", count: 10 }
    ];
    return;
  }

  // 真实API调用
  // const res = await public_tagColorAndCount({});
  // tagCount.value = res.data;
};

// 获取列表数据
const getListApi = async (params) => {
  if (USE_MOCK) {
    return await getMockData();
  }

  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;

  const res = await ybqs_wqs_getTableList({
    pageNum,
    pageSize,
    keyword: searchKeyword.value
  });
  return res;
};

const handleSearch = () => {
  tableRef.value?.getList({}, true);
  getTagCountData();
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 打开弹窗
const open = (data = []) => {
  visible.value = true;
  searchKeyword.value = "";
  query.date = "";
  selectedRows.value = [];
  // 延迟加载数据，确保表格已渲染
  setTimeout(() => {
    handleSearch();
  }, 100);
};

// 确认签收（按钮方式）
const handleConfirmReceive = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请选择要签收的记录");
    return;
  }

  loading.value = true;
  try {
    // 触发父组件的确认事件
    emits("confirm", selectedRows.value);

    ElMessage.success("签收成功");
    visible.value = false;
    emits("refresh");
  } catch (error) {
    console.error("签收失败:", error);
    ElMessage.error(error?.message || "签收失败");
  } finally {
    loading.value = false;
  }
};

// 确认签收（底部按钮）
const handleConfirm = async () => {
  await handleConfirmReceive();
};

// 关闭弹窗
const handleClose = () => {
  selectedRows.value = [];
  searchKeyword.value = "";
  query.date = "";
  visible.value = false;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
/* 弹窗内部样式 */
:deep(.el-dialog__body) {
  padding: 0;
  background: linear-gradient(to bottom, #f5f7fa 0%, #ffffff 100%);
}

/* 表格样式优化 */
:deep(.el-table) {
  background: #fff;
  border: 1px solid #e5e6eb;
}

:deep(.el-table__header-wrapper) {
  background: #f9fafb;
}

:deep(.el-table th) {
  background-color: #f9fafb;
  color: #333;
  font-weight: 600;
  font-size: 14px;
  border-bottom: 1px solid #e5e6eb;
}

:deep(.el-table td) {
  border-bottom: 1px solid #f2f3f5;
  color: #606266;
  font-size: 14px;
}

:deep(.el-table__body tr:hover > td) {
  background-color: #f9fafb;
}

/* 按钮样式 */
:deep(.el-button--primary) {
  background-color: #4361ee;
  border-color: #4361ee;
  font-weight: 500;
  padding: 0 28px;
  border-radius: 10px;
  box-shadow: 0 2px 8px 0 rgba(67, 97, 238, 0.2);
  font-size: 16px;
  border: none;
}

:deep(.el-button--primary:hover) {
  background-color: #5771f0;
  border-color: #5771f0;
  box-shadow: 0 4px 12px 0 rgba(67, 97, 238, 0.3);
}

/* 日期选择器样式 */
:deep(.el-date-editor) {
  background-color: #fff;
  box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.08);
  border-radius: 10px;
  border: none;
}

:deep(.el-date-editor .el-input__wrapper) {
  box-shadow: none;
  border-radius: 10px;
}

/* 搜索框样式 */
:deep(.el-input__wrapper) {
  background-color: #fff;
  box-shadow: none;
  border-radius: 10px 0 0 10px;
  border: none;
  padding-left: 20px;
}

:deep(.el-input__inner) {
  color: #333;
  font-size: 15px;
}

:deep(.el-input__inner::placeholder) {
  color: #c0c4cc;
  font-size: 15px;
}

:deep(.el-input__prefix) {
  color: #999;
  font-size: 18px;
  margin-right: 8px;
}

/* 搜索框右侧按钮组 */
:deep(.el-input-group__append) {
  background-color: #4361ee;
  border: none;
  border-radius: 0 10px 10px 0;
  padding: 0;
  box-shadow: none;
}

:deep(.el-input-group__append .el-button) {
  background-color: #4361ee;
  border: none;
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  margin: 0;
  padding: 0 30px;
  height: 100%;
  border-radius: 0 10px 10px 0;
}

:deep(.el-input-group__append .el-button:hover) {
  background-color: #5771f0;
}

/* 整个搜索框容器阴影 */
:deep(.el-input--large) {
  box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.08);
  border-radius: 10px;
}
</style>
