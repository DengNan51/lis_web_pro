<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-16 13:52:50
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-03 15:30:53
 * @FilePath: \lis_web\src\views\ybqs\components\Dialog_ybqs.vue
 * @Description: 样本签收弹窗
-->
<template>
  <el-dialog v-model="visible" title="样本签收" width="1400px" :close-on-click-modal="false" @close="handleClose">
    <!-- 顶部搜索区域 - 居中布局 -->
    <div class="flex items-center justify-center pt-[20px] pb-[20px]">
      <el-date-picker v-model="query.date" type="date" placeholder="请选择日期" value-format="YYYY-MM-DD" class="w-[140px] !h-[50px]" @change="handleSearch" size="large" />
      <el-input v-model="searchKeyword" placeholder="请输入条码号/包裹号" clearable class="w-[450px] h-[40px] ml-[12px] mr-[12px]" @change="handleSearch" size="large">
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
          <div class="flex items-center gap-2" v-for="(item, index) in tagCount" :key="index">
            <div class="w-[14px] h-[14px]" :style="{ backgroundColor: item.color }"></div>
            <span class="text-sm">{{ item.sampleTubeName }} {{ item.count }}</span>
          </div>
        </div>
      </div>

      <!-- 表格区域 -->
      <div class="flex-1 overflow-hidden">
        <ShowTable ref="tableRef" :columns="columns" :data="tableData" :highlight-current-row="false" :pagination-is-show="false" :is-show-selection="true" :index-type="true" @handleSelectionChange="handleSelectionChange">
          <template #sampleTubeName="{ row }">
            <el-tag class='w-full' :color="row.color" style="color: #fff" :hit="false">{{ row.sampleTubeName }}</el-tag>
          </template>
        </ShowTable>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, nextTick } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { ybqs_getSampleInfoByBarcode, ybqs_batchSignSample_plqs, ybqs_statisticsCount } from "@/api/server/ybqs/ybqs.js";
import dayjs from "dayjs";

const emits = defineEmits(["confirm", "refresh"]);

const visible = ref(false);
const loading = ref(false);
const tableRef = ref();
const selectedRows = ref([]);
const searchKeyword = ref("");
const tableData = ref([]);

const query = reactive({
  date: dayjs().format("YYYY-MM-DD"),
  keyword: ""
});

const tagCount = ref([]);

// 表格列定义（与 Wqs.vue 保持一致）
const columns = [
  { prop: "externalOrgName", label: "送检机构", minWidth: 120 },
  { prop: "sendDeptName", label: "送检科室", minWidth: 100 },
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "genderName", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 60 },
  { prop: "visitTypeName", label: "就诊类型", minWidth: 100 },
  { prop: "sampleTubeName", label: "分管类型", minWidth: 100,showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "appliedItems", label: "检测项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 150, showOverflowTooltip: true }
];

// 获取样本类型统计数据
const getTagCountData = async () => {
  try {
    const res = await ybqs_statisticsCount({
      status: 4, // 4:未签收
      barCode: searchKeyword.value,
      keyword: searchKeyword.value,
      date: query.date ? query.date + " 00:00:00" : "" // 如果有日期筛选
    });
    if (res && res.data) {
      tagCount.value = res.data;
    }
  } catch (error) {
    console.error("获取统计数据失败:", error);
  }
};

// 获取列表数据
const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;

  const res = await ybqs_getSampleInfoByBarcode({
    pageNum,
    pageSize,
    barCode: searchKeyword.value,
    status: 4, // 4:未签收
    date: query.date ? query.date + " 00:00:00" : "" // 如果有日期筛选
  });
  return res;
};

// 合并表格数据，避免重复记录重复追加
const mergeTableData = (list = []) => {
  const dataMap = new Map();
  tableData.value.forEach((item) => {
    dataMap.set(item.labApplyId, item);
  });
  list.forEach((item) => {
    dataMap.set(item.labApplyId, item);
  });
  tableData.value = Array.from(dataMap.values());
};

// 勾选表格全部数据，保证累加后默认全选
const selectAllTableData = async () => {
  await nextTick();
  tableRef.value?.elTableRef?.clearSelection();
  tableData.value.forEach((row) => {
    tableRef.value?.elTableRef?.toggleRowSelection(row, true);
  });
  selectedRows.value = tableRef.value?.elTableRef?.getSelectionRows() || [];
};

const handleSearch = async () => {
  const keyword = searchKeyword.value;
  if (!keyword) {
    return;
  }
  const res = await getListApi();
  const list = res?.data?.records || res?.data?.result || (Array.isArray(res?.data) ? res.data : []);
  mergeTableData(list);
  await selectAllTableData();
  getTagCountData();
  searchKeyword.value = "";
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 打开弹窗
const open = async (data = []) => {
  visible.value = true;
  searchKeyword.value = "";
  query.date = dayjs().format("YYYY-MM-DD");
  tagCount.value = [];
  tableData.value = Array.isArray(data) ? [...data] : [];
  await selectAllTableData();
};

// 确认签收
const handleConfirmReceive = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请选择要签收的记录");
    return;
  }

  loading.value = true;
  try {
    // 调用真实API
    const ids = selectedRows.value.map((row) => row.labApplyId);
    await ybqs_batchSignSample_plqs(ids);

    ElMessage.success("签收成功");
    // 签收成功后保留弹窗，仅移除已签收数据，避免重复签收
    tableData.value = tableData.value.filter((row) => !ids.includes(row.labApplyId));
    tableRef.value?.elTableRef?.clearSelection();
    selectedRows.value = [];
    getTagCountData();

    // 触发父组件刷新
    // emits("confirm", selectedRows.value);
    emits("refresh");
  } catch (error) {
    console.error("签收失败:", error);
    // ElMessage.error(error?.message || "签收失败");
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
  tagCount.value = [];
  query.date = dayjs().format("YYYY-MM-DD");
  tableData.value = [];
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
