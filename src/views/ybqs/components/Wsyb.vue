<!--
 * @Description: 外送样本页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center gap-[12px] flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <div class="flex items-center gap-[12px] flex-wrap">
        <el-input v-model="query.keyword" placeholder="就诊号/登记号/条码号/包裹号/姓名" clearable class="w-[180px]" @change="handleSearch" />
        <el-radio-group v-model="query.wsStatus">
          <el-radio :value="0" size="large">未外送</el-radio>
          <el-radio :value="1" size="large">已外送</el-radio>
        </el-radio-group>
        <span class="text-sm text-gray-600">外送时间</span>
        <el-date-picker v-model="query.deliveryDate" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" class="!w-[240px]" />

        <span class="text-sm text-gray-600">外送机构</span>
        <searchSelectVal v-model="query.externalOrg" placeholder="请选择" clearable class="!w-[240px]" :httpFn="getDeptList" :sendData="{ type: query.hospital }" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" />

        <span class="text-sm text-gray-600">送检机构</span>
        <searchSelectVal v-model="query.deliveryOrg" placeholder="请选择" clearable class="!w-[240px]" :httpFn="getDeptList" :sendData="{ type: query.hospital }" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" />

        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 按钮和统计信息 -->
    <div class="flex items-center justify-between gap-2 p-[12px] pb-[0]">
      <div class="flex items-center gap-2">
        <el-button type="primary" @click="handelConfig('db')">打包</el-button>
        <!-- <el-button @click="handelConfig('ysd')">运送单</el-button> -->
        <el-button @click="handelConfig('yyqj')">预约取件</el-button>
        <el-button @click="handelConfig('print_cdtm')">重打条码</el-button>
        <el-button @click="handelConfig('thbb')">退回标本</el-button>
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

    <!-- 运送单弹窗（按需求注释保留代码） -->
    <!-- <Dialog_ysd ref="dialogYsdRef" @refresh="handleSearch" /> -->

    <!-- 重打条码弹窗 -->
    <Dialog_cdtm ref="dialogCdtmRef" :title="printDialogTitle" :columns="printDialogColumns" @refresh="handleSearch" />

    <!-- 退回标本弹窗 -->
    <Dialog_thbb ref="dialogThbbRef" @refresh="handleSearch" />

    <!-- 签收失败弹窗 -->
    <Dialog_qssb ref="dialogQssbRef" @refresh="handleSearch" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import Dialog_cdtm from "@/views/ybcj/components/Dialog_print_hd.vue";
import Dialog_thbb from "./Dialog_thbb.vue";
import Dialog_qssb from "./Dialog_qssb.vue";
import Dialog_ysd from "./Dialog_ysd.vue";
import { getDeptList, ybqs_wsyb_getTableList } from "@/api/server/ybcj/ybcjTest.js";
import { USE_MOCK, mockWqsListData, mockApiResponse } from "../mockData";

const tableRef = ref();
const selectedRows = ref([]);
const dialogDbRef = ref(); // 打包弹窗
const dialogYsdRef = ref(); // 运送单弹窗
const dialogYyqjRef = ref(); // 预约取件弹窗
const dialogCdtmRef = ref(); // 重打条码弹窗
const dialogThbbRef = ref(); // 退回标本弹窗
const dialogQssbRef = ref(); // 签收失败弹窗
const printDialogTitle = ref("");
const printDialogColumns = ref([]);

const query = reactive({
  keyword: "",
  wsStatus: 0, // 0-未外送，1-已外送
  deliveryDate: [],
  externalOrg: "",
  deliveryOrg: "",
  hospital: ""
});

const statistics = reactive({
  fail: 5 // 默认值，实际应从Mock或API获取
});

const tagCount = ref([]);

const columns = [
  { prop: "externalSeqNo", label: "外送序号", minWidth: 100 },
  { prop: "deliveryMethod", label: "配送方式", minWidth: 100 },
  { prop: "expressCompany", label: "快递公司", minWidth: 120 },
  { prop: "externalTime", label: "外送时间", minWidth: 160 },
  { prop: "externalOrderNo", label: "外送单号", minWidth: 140 },
  { prop: "deliveryTime", label: "送检时间", minWidth: 160 },
  { prop: "deliveryOrg", label: "送检机构", minWidth: 120 },
  { prop: "deliveryDept", label: "送检科室", minWidth: 120 },
  { prop: "sampleCategory", label: "样本类别", minWidth: 100 },
  { prop: "sampleStatus", label: "样本状态", minWidth: 100 },
  { prop: "tubeType", label: "分管类型", minWidth: 100, showOverflowTooltip: true },
  { prop: "reviewBatch", label: "审核批次", minWidth: 100 },
  { prop: "visitNo", label: "就诊号", minWidth: 100 },
  // { prop: "inpatientNo", label: "住院号", minWidth: 100 },
  { prop: "barcode", label: "条码号", minWidth: 140 },
  { prop: "packageNo", label: "包裹号", minWidth: 120 },
  { prop: "registrationNo", label: "登记号", minWidth: 120 },
  { prop: "bedNo", label: "床号", minWidth: 80 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "gender", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 70 },
  { prop: "sampleType", label: "样本类型", minWidth: 100 },
  { prop: "urgentFlag", label: "急", minWidth: 60 },
  { prop: "testItem", label: "检测项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "sampleTime", label: "采样时间", minWidth: 160 },
  { prop: "applyTime", label: "申请时间", minWidth: 160 },
  { prop: "applyDept", label: "申请科室", minWidth: 120 },
  { prop: "applyDoctor", label: "申请医师", minWidth: 100 },
  { prop: "visitType", label: "就诊类型", minWidth: 100 },
  { prop: "phone", label: "联系电话", minWidth: 120 },
  { prop: "diagnosis", label: "诊断", minWidth: 140, showOverflowTooltip: true }
];

// 获取Mock数据
const getMockData = () => {
  let filteredList = [...mockWqsListData.records];

  // 关键字搜索
  if (query.keyword) {
    filteredList = filteredList.filter((item) => item.barcode?.includes(query.keyword) || item.packageNo?.includes(query.keyword));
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

  const res = await ybqs_wsyb_getTableList({
    pageNum,
    pageSize,
    keyword: query.keyword,
    wsStatus: query.wsStatus,
    deliveryDate: query.deliveryDate,
    externalOrg: query.externalOrg,
    deliveryOrg: query.deliveryOrg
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
    wsStatus: 0,
    deliveryDate: [],
    externalOrg: "",
    deliveryOrg: "",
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
    // 打包
    db: {
      needSelection: true,
      handler: async () => {
        if (USE_MOCK) {
          ElMessage.success("打包成功（Mock）");
          return;
        }
        // TODO: 调用打包API
        ElMessage.success("打包成功");
      }
    },
    // 运送单
    ysd: {
      needSelection: true,
      handler: () => {
        dialogYsdRef.value?.open(selectedRows.value);
      }
    },
    // 预约取件
    yyqj: {
      needSelection: true,
      handler: async () => {
        if (USE_MOCK) {
          ElMessage.success("预约取件成功（Mock）");
          return;
        }
        // TODO: 调用预约取件API
        ElMessage.success("预约取件成功");
      }
    },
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
    const result = config.handler();
    // 如果 handler 返回 Promise，则等待
    if (result instanceof Promise) {
      await result;
    }
    // 打包和预约取件是直接操作，需要刷新列表
    // 其他弹窗操作由弹窗的 @refresh 事件触发刷新
    if (["db", "yyqj"].includes(action)) {
      handleSearch();
    }
  } catch (error) {
    console.error(`${action}操作失败:`, error);
    // ElMessage.error(error?.message || "操作失败");
  }
};

// 组件挂载时加载数据
onMounted(() => {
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
