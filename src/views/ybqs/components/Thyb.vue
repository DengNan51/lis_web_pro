<!--
 * @Description: 退回样本页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center gap-[12px] flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <div class="flex items-center gap-[12px] flex-wrap">
        <el-input v-model="query.keyword" placeholder="就诊号/登记号/条码号/包裹号/姓名" clearable class="w-[180px]" @change="handleSearch" />

        <span class="text-sm text-gray-600">送检时间</span>
        <el-date-picker v-model="query.deliveryDate" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" class="!w-[240px]" />
        <span class="text-sm text-gray-600">就诊类型</span>
        <el-select v-model="query.groupType" placeholder="请选择" class="w-[180px]">
          <el-option v-for="item in visitTypes" :key="item.code" :label="item.name" :value="item.code" />
        </el-select>
        <span class="text-sm text-gray-600">退回科室</span>
        <searchSelectVal v-model="query.returnDept" placeholder="请选择" clearable class="!w-[240px]" :httpFn="getDeptList" :sendData="{ type: query.hospital }" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" />
        <span class="text-sm text-gray-600">检验组</span>
        <searchSelectVal v-model="query.testGroup" placeholder="请选择" clearable class="!w-[240px]" :httpFn="jyzsz_getTableList" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" />

        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 按钮和统计信息 -->
    <div class="flex items-center justify-between gap-2 p-[12px] pb-[0]">
      <div class="flex items-center gap-2">
        <el-button @click="handelConfig('print_cdtm')">重打条码</el-button>
        <el-button type="primary" @click="handelConfig('thbb')">退回标本</el-button>
      </div>

      <!-- 统计信息标识-->
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2" v-for="(item, index) in tagCount" :key="index">
          <div class="w-[14px] h-[14px]" :style="{ backgroundColor: item.color }"></div>
          <span class="text-sm">{{ item.sampleTubeName }} {{ item.count }}</span>
        </div>
        <el-tag type="danger" size="small" class="cursor-pointer" @click="handleShowException">签收失败({{ statistics.fail }})</el-tag>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden p-[12px]">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi" :is-show-selection="true" :highlight-selection="true" @handleSelectionChange="handleSelectionChange">
        <template #tubeType="{ row }">
          <el-tag class="w-full" :color="row.tubeTypeColor" style="color: #fff" :hit="false">{{ row.tubeTypeName }}</el-tag>
        </template>
        <template #urgentFlag="{ row }">
          <el-tag type="danger" effect="dark" v-if="row.urgentFlag">急</el-tag>
          <span v-else></span>
        </template>
      </ShowTable>
    </div>

    <!-- 重打条码弹窗 -->
    <Dialog_cdtm ref="dialogCdtmRef" :title="printDialogTitle" :columns="printDialogColumns" @refresh="handleSearch" />

    <!-- 退回标本弹窗 -->
    <Dialog_thbb ref="dialogThbbRef" @refresh="handleSearch" />

    <!-- 签收失败弹窗 -->
    <Dialog_qssb ref="dialogQssbRef" @refresh="handleSearch" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import Dialog_cdtm from "@/views/ybcj/components/Dialog_print_hd.vue";
import Dialog_thbb from "./Dialog_thbb.vue";
import Dialog_qssb from "./Dialog_qssb.vue";
import { getDeptList, ybqs_thyb_getTableList } from "@/api/server/ybcj/ybcjTest.js";
import { jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import { USE_MOCK, mockWqsListData, mockApiResponse } from "../mockData";
import { useCurrentUserVisitTypes } from "@/hooks/useDicts";

const { visitTypes, visitTypesReady } = useCurrentUserVisitTypes();

const tableRef = ref();
const selectedRows = ref([]);
const dialogCdtmRef = ref(); // 重打条码弹窗
const dialogThbbRef = ref(); // 退回标本弹窗
const dialogQssbRef = ref(); // 签收失败弹窗
const printDialogTitle = ref("");
const printDialogColumns = ref([]);

const query = reactive({
  keyword: "",
  deliveryDate: [],
  groupType: "",
  returnDept: "",
  testGroup: "",
  hospital: ""
});

// 就诊类型加载完成后默认选择第一项
watch(visitTypes, (newVisitTypes) => {
  if (newVisitTypes.length > 0 && !query.groupType) {
    query.groupType = newVisitTypes[0].code;
  }
}, { flush: "sync" });

const statistics = reactive({
  fail: 5 // 默认值，实际应从Mock或API获取
});

const tagCount = ref([]);

const columns = [
  { prop: "barcode", label: "条码号", minWidth: 140 },
  { prop: "packageNo", label: "包裹号", minWidth: 120 },
  { prop: "registrationNo", label: "登记号", minWidth: 120 },
  { prop: "bedNo", label: "床号", minWidth: 80 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "gender", label: "性别", minWidth: 60 },
  { prop: "tubeType", label: "分管类型", minWidth: 100,showOverflowTooltip: true },
  { prop: "sampleType", label: "样本类型", minWidth: 100 },
  { prop: "urgentFlag", label: "急", minWidth: 60 },
  { prop: "testItem", label: "检测项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "sampleStatus", label: "样本状态", minWidth: 100 },
  { prop: "testGroup", label: "检验组", minWidth: 100 },
  { prop: "distributionTime", label: "分发时间", minWidth: 160 },
  { prop: "deliveryMethod", label: "配送方式", minWidth: 120 },
  { prop: "expressCompany", label: "快递公司", minWidth: 120 },
  { prop: "visitNo", label: "就诊号", minWidth: 100 }
];

// 获取Mock数据
const getMockData = () => {
  let filteredList = [...mockWqsListData.records].map((item) => ({
    ...item,
    testGroup: "生化组",
    distributionTime: "2025-01-01 10:30:00",
    deliveryMethod: "快递配送",
    expressCompany: "顺丰速运"
  }));

  // 关键字搜索
  if (query.keyword) {
    filteredList = filteredList.filter((item) => item.barcode?.includes(query.keyword) || item.patientName?.includes(query.keyword));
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
      { sampleTubeName: "尿常规", color: "#FCD34D", count: 210 },
      { sampleTubeName: "粪便", color: "#9CA3AF", count: 100 },
      { sampleTubeName: "临检血液", color: "#FCA5A5", count: 420 },
      { sampleTubeName: "痰液", color: "#F97316", count: 10 },
      { sampleTubeName: "呕吐物", color: "#F97316", count: 5 }
    ];
    // 同时更新失败数量
    statistics.fail = 5;
    return;
  }

  // 真实API调用
  // const res = await public_tagColorAndCount({});
  // tagCount.value = res.data;
  // statistics.fail = res.data.fail || 0;
};

const getListApi = async (params) => {
  if (USE_MOCK) {
    return await getMockData();
  }

  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;

  const res = await ybqs_thyb_getTableList({
    pageNum,
    pageSize,
    keyword: query.keyword,
    deliveryDate: query.deliveryDate,
    groupType: query.groupType,
    returnDept: query.returnDept,
    testGroup: query.testGroup
  });
  return res;
};

const handleSearch = () => {
  tableRef.value?.getList();
  getTagCountData();
};

const handleReset = () => {
  Object.assign(query, {
    keyword: "",
    deliveryDate: [],
    returnDept: "",
    testGroup: "",
    hospital: ""
  });
  tableRef.value?.getList({}, true);
  getTagCountData();
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 查看签收失败
const handleShowException = () => {
  dialogQssbRef.value?.open();
};

// 统一操作处理 - 使用配置化模式
const handelConfig = async (action) => {
  const actionConfig = {
    // 重打条码
    print_cdtm: {
      needSelection: true,
      handler: () => {
        // 打开打印回单弹窗
        printDialogTitle.value = "打印回单";
        printDialogColumns.value = [
          { prop: "registrationNo", label: "登记号", minWidth: 120 },
          { prop: "patientName", label: "患者姓名", minWidth: 100 },
          { prop: "barcode", label: "条码号", minWidth: 140 },
          { prop: "orderTime", label: "开单时间", minWidth: 160 }
        ];
        dialogCdtmRef.value?.openDialog(selectedRows.value);
      }
    },
    // 退回标本
    thbb: {
      needSelection: false,
      handler: () => {
        dialogThbbRef.value?.open(selectedRows.value);
      }
    }
  };

  // 配置验证
  const config = actionConfig[action];
  if (!config) {
    ElMessage.warning("未知操作");
    return;
  }

  if (config.needSelection && !selectedRows.value?.length) {
    ElMessage.warning("请选择要操作的数据");
    return;
  }

  try {
    config.handler();
  } catch (error) {
    console.error(`${action}操作失败:`, error);
    // ElMessage.error(error?.message || "操作失败");
  }
};

// 组件挂载时加载数据
onMounted(async () => {
  await visitTypesReady;

  handleSearch();
});
</script>

<style scoped lang="scss">
/* 签收失败标签点击效果 */
.cursor-pointer {
  cursor: pointer;
  transition: all 0.3s;
}

.cursor-pointer:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 8px rgba(220, 38, 38, 0.3);
}
</style>
