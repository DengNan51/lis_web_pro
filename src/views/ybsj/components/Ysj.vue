<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 15:30:00
 * @Description: 已送检页面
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

        <el-input v-model="query.keyword" placeholder="请输入患者住院号、门诊号、条码号" clearable class="w-[240px]" />
        <span>送检时间</span>
        <el-date-picker v-model="query.dateRange" type="datetimerange" range-separator="至" start-placeholder="2025-01-01" end-placeholder="2025-01-01" value-format="YYYY-MM-DD HH:mm:ss" class="!w-[320px]" />
        <span>外送机构</span>
        <el-select v-model="query.selectedOption" placeholder="全部" class="w-[120px] ml-4">
          <el-option label="全部" value="" />
          <el-option label="已确认" value="1" />
          <el-option label="未确认" value="2" />
        </el-select>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleRefresh" plain>重置</el-button>
      </div>
    </div>

    <!-- 操作按钮和统计信息 -->
    <div class="flex items-center justify-between gap-2 p-[12px] pb-[0]">
      <!-- 操作按钮组 -->
      <div class="flex items-center gap-2">
        <el-button type="primary" @click="handelConfirm('ysd')">
          运送单
        </el-button>
        <el-button type="primary" @click="handelConfirm('cancel')">
          取消签收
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
          <span class="text-sm">粪便 {{ statistics.stool }}</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-[14px] h-[14px] bg-[#FCA5A5]"></div>
          <span class="text-sm">临检血液 {{ statistics.error }}</span>
        </div>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden p-[12px]">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi" :is-show-selection="true" :row-style="getRowStyle" @selection-change="handleSelectionChange" />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import { Refresh, Star } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { ybsj_ysj_getTableList, ybsj_ysj_search, ybsj_ysj_refresh, ybsj_ysj_evaluate } from "@/api/server/ybcj/ybcj.js";

const tableRef = ref();
const selectedRows = ref([]);
const selectedOption = ref("");

const query = reactive({
  type: "",
  keyword: "",
  dateRange: []
});

const statistics = reactive({
  urine: 210,
  stool: 100,
  error: 420
});

const columns = [
  { prop: "hospitalDeliveryTime", label: "院内送检时间", width: 160 },
  { prop: "sender", label: "送到人", width: 100 },
  { prop: "externalTime", label: "外送时间", width: 140 },
  { prop: "externalPerson", label: "外送人", width: 100 },
  { prop: "packageCode", label: "包装条码", width: 140 },
  { prop: "externalOrderNo", label: "外送单号", width: 140 },
  { prop: "deliveryMethod", label: "配送方式", width: 100 },
  { prop: "externalOrg", label: "外送机构", width: 140 },
  { prop: "patientName", label: "患者姓名", width: 100 },
  { prop: "gender", label: "性别", width: 60 },
  { prop: "age", label: "年龄", width: 70 },
  { prop: "tubeType", label: "分管类型", width: 100 },
  { prop: "barcode", label: "条码号", width: 140 },
  { prop: "isEmergency", label: "是否紧急", width: 90 },
  { prop: "testItem", label: "申请项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "sampleStatus", label: "样本状态", width: 100 },
  { prop: "hospitalReceive", label: "院内签收", width: 140 },
  { prop: "receiver", label: "签收人", width: 100 },
  { prop: "externalReceiveTime", label: "外送签收时间", width: 160 },
  { prop: "externalReceiver", label: "外送签收人", width: 120 },
  { prop: "sampler", label: "采样人", width: 100 },
  { prop: "registrationNo", label: "登记号", width: 120 },
  { prop: "outpatientNo", label: "门诊号", width: 100 },
  { prop: "inpatientNo", label: "住院号", width: 100 },
  { prop: "applyDept", label: "申请科室", width: 120 },
  { prop: "applyDoctor", label: "申请医师", width: 100 },
  { prop: "applyTime", label: "申请时间", width: 160 },
  { prop: "applyOrderNo", label: "申请单号", width: 140 },
  { prop: "patientSource", label: "病人来源", width: 100 },
  { prop: "phone", label: "联系电话", width: 120 },
  { prop: "diagnosis", label: "诊断", minWidth: 140, showOverflowTooltip: true }
];

// 行样式函数
const getRowStyle = ({ row }) => {
  const styles = {
    1: { backgroundColor: "#FEF3C7" }, // 黄色
    2: { backgroundColor: "#E5E7EB" }, // 灰色
    3: { backgroundColor: "#FECACA" } // 粉红色
  };
  return styles[row.status] || {};
};

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;

  const res = await ybsj_ysj_getTableList({
    pageNum,
    pageSize,
    ...query,
    selectedOption: selectedOption.value
  });
  return res;
};

const handleSearch = () => {
  tableRef.value?.getList({}, true);
};

const handleRefresh = () => {
  // 重置筛选条件
  query.type = "";
  query.keyword = "";
  query.dateRange = [];
  query.selectedOption = "";
  handleSearch();
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 统一操作处理
const handelConfirm = async (type) => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请选择记录");
    return;
  }

  const ids = selectedRows.value.map((row) => row.id);

  try {
    switch (type) {
      case "ysd":
        // 运送单（打开弹窗）
        ElMessage.info("运送单弹窗功能待开发");
        return;
      case "cancel":
        // 取消签收
        await ybsj_ysj_evaluate({ ids });
        ElMessage.success("取消签收成功");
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
