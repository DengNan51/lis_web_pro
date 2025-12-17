<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 15:25:00
 * @Description: 未送检页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <div class="flex items-center gap-[12px] flex-wrap">
        <el-select v-model="query.type" placeholder="全部" clearable class="w-[100px]" :empty-values="[null, undefined]" :value-on-clear="null">
          <el-option label="全部" value="" />
          <el-option label="住院" value="1" />
          <el-option label="门诊" value="2" />
          <el-option label="急诊" value="3" />
        </el-select>
        <el-input v-model="query.keyword" placeholder="登记号/申请单号/门诊号/住院号" clearable class="w-[240px]" />

        <span class="text-sm text-gray-600">日期</span>
        <el-date-picker v-model="query.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" class="!w-[240px]" />

        <span class="text-sm text-gray-600">科室选择</span>
        <searchSelectVal v-model="query.dept" placeholder="请选择科室" clearable class="!w-[240px]" :httpFn="getDeptList" :sendData="{ type: query.type }" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" />
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 操作按钮和统计信息 -->
    <div class="flex items-center justify-between gap-2 p-[12px] pb-[0]">
      <!-- 操作按钮组 -->
      <div class="flex items-center gap-2">
        <el-button type="primary" @click="handleConfirm('sjwc')">
          送检完成
        </el-button>
        <el-button @click="handleConfirm('pack')">
          打包
        </el-button>
        <el-button @click="handleConfirm('ysd')">
          运送单
        </el-button>
        <el-button @click="handleConfirm('print_cdtm')">
          重打条码
        </el-button>
        <el-button @click="handleConfirm('cancel')">
          取消采样
        </el-button>
      </div>

      <!-- 统计信息标识-->
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2" v-for="(item,index) in tagCount" :key="index">
          <div class="w-[14px] h-[14px]" :style="{ backgroundColor: item.color }"></div>
          <span class="text-sm">{{ item.sampleTubeName }} {{ item.count }}</span>
        </div>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden p-[12px]">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi" :is-show-selection="true" :row-style="getRowStyle" @handleSelectionChange="handleSelectionChange">
        <template #tubeType="{ row }">
          <el-tag :color="row.tubeTypeColor" style="color: #fff" :hit="false">{{ row.tubeTypeName }}</el-tag>
        </template>
        <template #isEmergency="{ row }">
          <el-tag type="danger" v-if="row.isEmergency">急</el-tag>
        </template>
      </ShowTable>
    </div>
    
    <!-- 送检完成弹框 -->
    <Dialog_sjwc ref="dialogSjwcRef" @confirm="handleSjwcConfirm" />
    
    <!-- 打包弹框 -->
    <Dialog_db ref="dialogDbRef" @openDeliveryDialog="handleOpenDeliveryDialog" @refresh="handleRefresh" />
    
    <!-- 运送单弹框 -->
    <Dialog_ysd ref="dialogYsdRef" @refresh="handleRefresh" />
    
    <!-- 取消采样弹框 -->
    <Dialog_cancel 
      ref="dialogCancelRef" 
      title="取消采样" 
      message="是否取消采样以下条码？"
      :columns="cancelColumns"
      :tableData="cancelDialogData"
      @confirm="handleCancelConfirm"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import Dialog_sjwc from "./Dialog_sjwc.vue";
import Dialog_db from "./Dialog_db.vue";
import Dialog_ysd from "./Dialog_ysd.vue";
import Dialog_cancel from "./Dialog_cancel.vue";
import {
  getDeptList, //科室列表
  public_tagColorAndCount, //统计信息
  ybsj_wsj_getTableList,
  ybsj_wsj_confirmDelivery,
  ybsj_wsj_pack,
  ybsj_wsj_deliveryNote,
  ybsj_wsj_cancelDelivery
} from "@/api/server/ybcj/ybcj.js";
import { USE_MOCK, mockUnsentData, mockTagCount, mockApiResponse } from "../mockData";

const tableRef = ref();
const selectedRows = ref([]);
const dialogSjwcRef = ref();
const dialogDbRef = ref();
const dialogYsdRef = ref();
const dialogCancelRef = ref();
const cancelDialogData = ref([]); // 取消采样弹窗的数据

const query = reactive({
  type: "",
  keyword: "",
  dateRange: [],
  dept: ""
});

const tagCount = ref([]);

// 取消采样弹窗的表格列配置
const cancelColumns = [
  { prop: "registrationNo", label: "登记号", width: 120 },
  { prop: "patientName", label: "患者姓名", width: 100 },
  { prop: "barcode", label: "条码号", width: 150 },
  { prop: "sampleTime", label: "送检时间", width: 160 },
  { prop: "testItem", label: "申请项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "sampleType", label: "样本类型", width: 100 }
];

const columns = [
  { prop: "sampleTime", label: "采样时间", width: 160 },
  { prop: "sampler", label: "采样员", width: 100 },
  { prop: "packageCode", label: "包装条码", width: 140 },
  { prop: "registrationNo", label: "登记号", width: 120 },
  { prop: "patientName", label: "姓名", width: 100 },
  { prop: "gender", label: "性别", width: 60 },
  { prop: "age", label: "年龄", width: 70 },
  { prop: "tubeType", label: "分管类型", width: 100 },
  { prop: "sampleType", label: "样本类型", width: 100 },
  { prop: "barcode", label: "条码号", width: 140 },
  { prop: "isEmergency", label: "是否紧急", width: 90 },
  { prop: "testItem", label: "申请项目", width: 120 },
  { prop: "sampleStatus", label: "样本状态", width: 100 },
  { prop: "orderTime", label: "医嘱时间", width: 160 },
  { prop: "dept", label: "申请科室", width: 100 },
  { prop: "doctor", label: "申请医生", width: 100 },
  { prop: "applicationNo", label: "申请单号", width: 130 },
  { prop: "patientType", label: "病人类型", width: 90 },
  { prop: "phone", label: "联系电话", width: 120 },
  { prop: "diagnosis", label: "诊断", minWidth: 140, showOverflowTooltip: true }
];

// ==================== Mock 数据 ====================
// 获取Mock数据（支持分页和搜索）
const getMockData = (pageNum, pageSize, keyword) => {
  let filteredList = [...mockUnsentData.records];
  
  // 关键字搜索
  if (keyword) {
    filteredList = filteredList.filter(
      (item) =>
        item.registrationNo?.includes(keyword) ||
        item.patientName?.includes(keyword) ||
        item.barcode?.includes(keyword)
    );
  }
  
  // 分页
  const start = (pageNum - 1) * pageSize;
  const end = start + pageSize;
  const pagedList = filteredList.slice(start, end);
  
  return mockApiResponse({
    total: filteredList.length,
    records: pagedList
  });
};

// 状态常量
const STATUS = {
  CONFIRMED: 1, // 已确认 - 浅绿色
  INVALID: 2 // 作废 - 红色
};

// 行样式函数 - 根据状态设置背景色
const getRowStyle = ({ row }) => {
  const styles = {
    [STATUS.INVALID]: { backgroundColor: "#FCA5A5" }, // 红色 - 作废
    [STATUS.CONFIRMED]: { backgroundColor: "#D1FAE5" } // 浅绿色 - 已确认
  };
  return styles[row.status] || {};
};

// ==================== API 调用 ====================
// 获取列表数据
const getListApi = async (params) => {
  if (USE_MOCK) {
    return await getMockData(params?.currentPage || 1, params?.pageSize || 20, query.keyword);
  }

  return await ybsj_wsj_getTableList({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    ...query
  });
};

// 获取统计信息
const getTagCount = async () => {
  try {
    if (USE_MOCK) {
      tagCount.value = mockTagCount;
      return;
    }
    
    const res = await public_tagColorAndCount({});
    if (res.code === 200) {
      tagCount.value = res.data || [];
    }
  } catch (error) {
    console.error("获取统计信息失败:", error);
  }
};

// 查询
const handleSearch = () => {
  tableRef.value?.getList({}, true);
  getTagCount();
};

// 重置查询条件
const handleReset = () => {
  Object.assign(query, {
    type: "",
    keyword: "",
    dateRange: [],
    dept: ""
  });
  handleSearch();
};

const handleRefresh = () => {
  handleSearch();
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 打开运送单弹框（从打包弹框触发）
const handleOpenDeliveryDialog = () => {
  const ids = selectedRows.value.map((row) => row.id);
  dialogYsdRef.value?.open(ids);
};

// 送检完成确认回调
const handleSjwcConfirm = async (data) => {
  try {
    await ybsj_wsj_confirmDelivery(data);
    ElMessage.success("送检完成");
    handleSearch();
  } catch (error) {
    console.error("送检完成失败:", error);
    ElMessage.error(error?.message || "送检完成失败");
  }
};

// 取消采样确认回调
const handleCancelConfirm = async (data) => {
  try {
    const ids = data.map((row) => row.id);
    await ybsj_wsj_cancelDelivery({ ids });
    ElMessage.success("取消采样成功");
    handleSearch();
  } catch (error) {
    console.error("取消采样失败:", error);
    ElMessage.error(error?.message || "取消采样失败");
  }
};

// 统一操作处理
const handleConfirm = async (action) => {
  const actionConfig = {
    // 送检完成
    sjwc: {
      needSelection: false,
      handler: () => {
        const ids = selectedRows.value.map((row) => row.id);
        dialogSjwcRef.value?.open(ids);
      }
    },
    // 打包
    pack: {
      needSelection: false,
      handler: () => {
        const ids = selectedRows.value.map((row) => row.id);
        dialogDbRef.value?.open(ids);
      }
    },
    // 运送单
    ysd: {
      needSelection: false,
      handler: () => {
        const ids = selectedRows.value.map((row) => row.id);
        dialogYsdRef.value?.open(ids);
      }
    },
    // 重打条码
    print_cdtm: {
      needSelection: true,
      handler: async (ids) => {
        await ybsj_wsj_pack({ ids });
        ElMessage.success("重打条码成功");
      }
    },
    // 取消采样
    cancel: {
      needSelection: false,
      handler: () => {
        cancelDialogData.value = selectedRows.value;
        dialogCancelRef.value?.open();
      }
    }
  };

  const config = actionConfig[action];
  if (!config) {
    ElMessage.warning("未知操作");
    return;
  }

  if (config.needSelection && !selectedRows.value?.length) {
    ElMessage.warning("请选择要操作的记录");
    return;
  }

  try {
    const ids = selectedRows.value.map((row) => row.id);
    await config.handler(ids);
    // 弹窗类操作不需要刷新，由弹窗回调处理
    if (action !== "pack" && action !== "ysd" && action !== "sjwc" && action !== "cancel") {
      handleSearch();
    }
  } catch (error) {
    console.error(`${action}操作失败:`, error);
    ElMessage.error(error?.message || "操作失败");
  }
};

// 组件挂载时加载数据
onMounted(() => {
  handleSearch();
});
</script>

<style scoped></style>
