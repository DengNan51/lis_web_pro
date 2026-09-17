<!--
 * @Description: 未签收页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden relative" :style="{ backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }">
    <!-- 顶部搜索区域 - 居中布局 -->
    <div class="flex items-center justify-center pt-[70px] pb-[58px]">
      <el-input v-model="searchKeyword" placeholder="就诊号/登记号/条码号/包裹号/姓名" clearable class="w-[480px] h-[50px] ml-[12px] mr-[12px]" @keydown.enter="handleSearch" size="large">
        <template #prefix>
          <el-icon>
            <Search />
          </el-icon>
        </template>
        <template #append>
          <el-button type="primary" @click="handleSearch">查询</el-button>
        </template>
      </el-input>
      <el-select v-model="visitType" placeholder="请选择就诊类型" class="w-[140px] h-[50px]" size="large" clearable @change="handleSearch">
        <el-option v-for="item in fixedDicts.VisitTypeEnum" :key="item.value" :label="item.name" :value="item.value" />
      </el-select>
      <el-button type="primary" size="large" @click="handleConfirmReceive" class="h-[50px]">确认签收</el-button>
    </div>
    <!-- 表格区域 - 白色卡片 -->
    <div class="h-[540px] overflow-hidden w-[1272px] ml-auto mr-auto p-[16px] bg-white/80 flex flex-col rounded-[12px]">
      <!-- 统计信息 -->
      <div class="flex items-center justify-between mb-[14px]">
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2" v-for="(item, index) in tagCount" :key="index">
            <div class="w-[14px] h-[14px]" :style="{ backgroundColor: item.color }"></div>
            <span class="text-sm">{{ item.sampleTubeName }} {{ item.count }}</span>
          </div>
        </div>
      </div>

      <!-- 表格区域 -->
      <div class="flex-1 overflow-hidden">
        <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false" :get-list-api="getListApi" :is-show-selection="true" :highlight-selection="true" :index-type="true" @handleSelectionChange="handleSelectionChange">
          <template #sampleTubeName="{ row }">
            <el-tag class="w-full" :color="row.color" style="color: #fff" :hit="false">{{ row.sampleTubeName }}</el-tag>
          </template>
          <template #labApplyItems="{ row }">
            <el-tooltip placement="top-start" trigger="hover" :popper-style="{ width: '300px' }" popper-class="lab-apply-items-popover">
              <span class="block truncate">{{ row.labApplyItems || "-" }}</span>
              <template #content>
                <div v-if="Array.isArray(row.labApplyItemPrices) && row.labApplyItemPrices.length" class="flex flex-col gap-[4px]">
                  <div v-for="(item, index) in row.labApplyItemPrices" :key="`${item.itemHisName || row.labApplyItems}-${index}`" class="w-full flex items-center justify-between gap-[16px]">
                    <span>医嘱项目：{{ item.itemHisName || "-" }}</span>
                    <span class="shrink-0 ml-3">金额：{{ item.amount ?? "-" }}</span>
                  </div>
                </div>
                <span v-else>{{ row.labApplyItems || "-" }}</span>
              </template>
            </el-tooltip>
          </template>
        </ShowTable>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { ybqs_getSampleInfoByBarcode, ybqs_getTableListByStatus, ybqs_batchSignSample_plqs, ybqs_statisticsCount } from "@/api/server/ybqs/ybqs.js";
import bgImage from "@/assets/image/ybcj_view/ybcj_bg.png";
import dayjs from "dayjs";
import { useFixedDicts } from "@/hooks/useDicts";
const tableRef = ref();
const selectedRows = ref([]);
const searchKeyword = ref("");
const visitType = ref("");
const { fixedDicts } = useFixedDicts(["VisitTypeEnum"]);

const tagCount = ref([]);

const columns = [
  { prop: "externalOrgName", label: "送检机构", minWidth: 120 },
  { prop: "sendDeptName", label: "送检科室", minWidth: 100 },
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "genderName", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 60 },
  { prop: "visitTypeName", label: "就诊类型", minWidth: 100 },
  { prop: "sampleTubeName", label: "分管类型", minWidth: 100, showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "appliedItems", label: "检测项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 150, showOverflowTooltip: false }
];

// 获取样本类型统计数据
const getTagCountData = async () => {
  try {
    const res = await ybqs_statisticsCount({
      status: 4, // 4:未签收
      barCode: searchKeyword.value,
      keyword: searchKeyword.value,
      visitType: visitType.value
    });
    if (res && res.data) {
      tagCount.value = res.data;
    }
  } catch (error) {
    console.error("获取统计数据失败:", error);
  }
};

// ==================== API 调用 ====================
// 获取列表数据
const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;

  const res = await ybqs_getSampleInfoByBarcode({
    pageNum,
    pageSize,
    barCode: searchKeyword.value,
    visitType: visitType.value,
    status: 4 // 4:未签收
  });
  return res;
};

/**
 * 查询数据并默认全选
 * 优化说明：
 * 1. 使用 async/await 等待数据加载完成
 * 2. 使用 nextTick 确保 DOM 更新完成后再执行全选
 * 3. 这样可以确保全选时表格已经有数据了
 */
const handleSearch = async () => {
  //清空勾选数据
  selectedRows.value = [];
  // 等待数据加载完成
  await tableRef.value?.getList({}, true);

  // 等待 DOM 更新完成后再执行全选
  await nextTick();
  if (tableRef.value?.tableData?.length > 0) {
    // 此时数据已加载且 DOM 已更新，可以安全地执行全选
    tableRef.value?.elTableRef?.toggleAllSelection();
    //获取表格勾选数据
    selectedRows.value = tableRef.value?.elTableRef?.getSelectionRows();
    // 更新统计数据
    getTagCountData();
    searchKeyword.value = "";
  }
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 确认签收
const handleConfirmReceive = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请选择记录");
    return;
  }

  try {
    const ids = selectedRows.value.map((row) => row.labApplyId);
    await ybqs_batchSignSample_plqs(ids);
    ElMessage.success("确认签收成功");
    // 签收成功后清空查询条件、勾选状态和表格数据
    searchKeyword.value = "";
    selectedRows.value = [];
    tableRef.value?.elTableRef?.clearSelection();
    tableRef.value.tableData = [];
  } catch (error) {
    console.error("操作失败:", error);
    // ElMessage.error(error?.message || "操作失败");
  }
};

// 组件挂载时加载数据
// onMounted(() => {
//   handleSearch();
// });
</script>

<style scoped lang="scss">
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

/* 分页样式 */
:deep(.el-pagination) {
  margin-top: 16px;
  justify-content: center;
}
</style>
