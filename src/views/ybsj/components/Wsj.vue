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
        <el-input v-model="query.keyword" placeholder="请输入关键字、门诊、住院" clearable class="w-[240px]" />
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-date-picker v-model="query.dateRange" type="datetimerange" range-separator="-" start-placeholder="开始时间" end-placeholder="结束时间" value-format="YYYY-MM-DD HH:mm:ss" class="!w-[380px]" />
        <span class="text-sm text-gray-600 ml-4">科室选择</span>
        <el-select v-model="query.selectedOption" placeholder="全部" class="w-[120px] ml-4">
          <el-option label="全部" value="" />
          <el-option label="已确认" value="1" />
          <el-option label="未确认" value="2" />
        </el-select>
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

      <!-- 统计信息 -->
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2">
          <div class="w-[14px] h-[14px] bg-[#FCD34D]"></div>
          <span class="text-sm">尿常规 {{ statistics.urine }}</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-[14px] h-[14px] bg-[#9CA3AF]"></div>
          <span class="text-sm">粪便 {{ statistics.delivered }}</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-[14px] h-[14px] bg-[#FCA5A5]"></div>
          <span class="text-sm">临检血液 {{ statistics.error }}</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-[14px] h-[14px] bg-[#FBBF24]"></div>
          <span class="text-sm">未送检 {{ statistics.sampled }}</span>
        </div>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden p-[12px]">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi" :is-show-selection="true" :row-style="getRowStyle" @selection-change="handleSelectionChange" />
    </div>
    
    <!-- 打包弹框 -->
    <Dialog_db ref="dialogDbRef" @openDeliveryDialog="handleOpenDeliveryDialog" @refresh="handleRefresh" />
    
    <!-- 运送单弹框 -->
    <Dialog_ysd ref="dialogYsdRef" @refresh="handleRefresh" />
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import { Refresh, Check, Box, Document, Close } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_db from "./Dialog_db.vue";
import Dialog_ysd from "./Dialog_ysd.vue";
import { ybsj_wsj_getTableList, ybsj_wsj_confirmDelivery, ybsj_wsj_pack, ybsj_wsj_deliveryNote, ybsj_wsj_cancelDelivery } from "@/api/server/ybcj/ybcj.js";

const tableRef = ref();
const selectedRows = ref([]);
const dialogDbRef = ref();
const dialogYsdRef = ref();

const query = reactive({
  type: "",
  keyword: "",
  dateRange: [],
  selectedOption: ""
});

const statistics = reactive({
  urine: 310,
  delivered: 100,
  error: 0,
  sampled: 16
});

const columns = [
  { prop: "sampleTime", label: "采样时间", width: 160 },
  { prop: "sampler", label: "采样员", width: 120 },
  { prop: "packageCode", label: "包装条码", width: 120 },
  { prop: "patientName", label: "患者姓名", width: 120 },
  { prop: "gender", label: "性别", width: 80 },
  { prop: "age", label: "年龄", width: 80 },
  { prop: "tubeType", label: "分管类型", width: 100 },
  { prop: "barcode", label: "条码号", width: 140 },
  { prop: "isEmergency", label: "是否紧急", width: 90 },
  { prop: "testItem", label: "申请项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "sampleStatus", label: "样本状态", width: 100 },
  { prop: "registrationNo", label: "登记号", width: 120 },
  { prop: "outpatientNo", label: "门诊号", width: 100 },
  { prop: "inpatientNo", label: "住院号", width: 100 },
  { prop: "applyDept", label: "申请科室", width: 120 },
  { prop: "applyDoctor", label: "申请医生", width: 100 }
];

// 行样式函数
const getRowStyle = ({ row }) => {
  const styles = {
    1: { backgroundColor: "#FEF3C7" }, // 黄色
    2: { backgroundColor: "#E5E7EB" }, // 灰色
    3: { backgroundColor: "#FECACA" } // 红色
  };
  return styles[row.status] || {};
};

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;

  const res = await ybsj_wsj_getTableList({
    pageNum,
    pageSize,
    ...query
  });
  return res;
};

const handleSearch = () => {
  tableRef.value?.getList({}, true);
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

// 统一操作处理
const handleConfirm = async (type) => {
  // if (!selectedRows.value || selectedRows.value.length === 0) {
  //   ElMessage.warning("请选择记录");
  //   return;
  // }

  const ids = selectedRows.value.map((row) => row.id);

  try {
    switch (type) {
      case "sjwc":
        // 送检完成
        await ybsj_wsj_confirmDelivery({ ids });
        ElMessage.success("送检完成");
        break;
      case "pack":
        // 打包（打开弹窗）
        dialogDbRef.value?.open(ids);
        return;
      case "ysd":
        // 运送单（打开弹窗）
        dialogYsdRef.value?.open(ids);
        return;
      case "print_cdtm":
        // 重打条码
        await ybsj_wsj_pack({ ids });
        ElMessage.success("重打条码成功");
        break;
      case "cancel":
        // 取消采样
        await ybsj_wsj_cancelDelivery({ ids });
        ElMessage.success("取消采样成功");
        break;
    }
    handleSearch();
  } catch (error) {
    console.error("操作失败:", error);
    ElMessage.error(error?.message || "操作失败");
  }
};
</script>

<style scoped></style>
