<!--
 * @Description: 未签收列表页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center gap-[12px] flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <div class="flex items-center gap-[12px] flex-wrap">
        <el-input v-model="query.keyword" placeholder="条码号/包裹号" clearable class="w-[180px]" @change="handleSearch"></el-input>
        <span class="text-sm text-gray-600">送检时间</span>
        <el-date-picker v-model="query.deliveryDate" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" class="!w-[240px]" />

        <span class="text-sm text-gray-600">送检机构</span>
        <searchSelectVal v-model="query.receiveType" placeholder="请选择" clearable class="!w-[240px]" :httpFn="getDeptList" :sendData="{ type: query.hospital }" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" />
        <span class="text-sm text-gray-600">送检科室</span>
        <searchSelectVal v-model="query.dept" placeholder="请选择" clearable class="!w-[240px]" :httpFn="getDeptList" :sendData="{ type: query.hospital }" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" />
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 按钮和统计信息 -->
    <div class="flex items-center justify-between gap-2 p-[12px] pb-[0]">
      <div class="flex items-center gap-2">
        <el-button type="primary" @click="handelConfig('ybqs')">样本签收</el-button>
        <el-button @click="handelConfig('qrqs')">确认签收</el-button>
        <el-button @click="handelConfig('sqd')">申请单</el-button>
        <el-button @click="handelConfig('ysd')">运送单</el-button>
        <el-button @click="handelConfig('print_zdzm')">重打条码</el-button>
        <el-button @click="handelConfig('tbsb')">退回标本</el-button>
      </div>

      <!-- 统计信息标识-->
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2" v-for="(item, index) in tagCount" :key="index">
          <div class="w-[14px] h-[14px]" :style="{ backgroundColor: item.color }"></div>
          <span class="text-sm">{{ item.sampleTubeName }} {{ item.count }}</span>
        </div>
        <el-tag type="danger" size="small" class="cursor-pointer" @click="handleShowException">
          签收失败({{ statistics.fail }})
        </el-tag>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden p-[12px]">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi" :is-show-selection="true" @handleSelectionChange="handleSelectionChange">
        <template #tubeType="{ row }">
          <el-tag :color="row.tubeTypeColor" style="color: #fff" :hit="false">{{ row.tubeTypeName }}</el-tag>
        </template>
        <template #isEmergency="{ row }">
          <el-tag type="danger" v-if="row.isEmergency">急</el-tag>
        </template>
      </ShowTable>
    </div>

    <!-- 样本签收弹窗 -->
    <Dialog_ybqs ref="dialogYbqsRef" @confirm="handleYbqsConfirm" @refresh="handleSearch" />

    <!-- 申请单弹窗 -->
    <Dialog_sqd ref="dialogSqdRef" />

    <!-- 运送单弹窗 -->
    <Dialog_ysd ref="dialogYsdRef" @refresh="handleSearch" />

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
import Dialog_ybqs from "./Dialog_ybqs.vue";
import Dialog_sqd from "../../ybcj/components/Dialog_sqd.vue";
import Dialog_ysd from "./Dialog_ysd.vue";
import Dialog_cdtm from "@/views/ybcj/components/Dialog_print_hd.vue";
import Dialog_thbb from "./Dialog_thbb.vue";
import Dialog_qssb from "./Dialog_qssb.vue";
import {
  getDeptList, //科室
  ybqs_wqsList_getTableList,
  ybqs_wqsList_transferReceive,
  ybqs_wqsList_open,
  ybqs_wqsList_checkbox
} from "@/api/server/ybcj/ybcj.js";
import { USE_MOCK, mockWqsListData, mockTagCount, mockApiResponse } from "../mockData";

const tableRef = ref();
const selectedRows = ref([]);
const dialogYbqsRef = ref(); //样本签收
const dialogSqdRef = ref(); //申请单
const dialogYsdRef = ref(); //运送单弹窗
const dialogCdtmRef = ref(); //重打条码弹窗
const dialogThbbRef = ref(); //退回标本弹窗
const dialogQssbRef = ref(); //签收失败弹窗
const printDialogTitle = ref("");
const printDialogColumns = ref([]);
const query = reactive({
  keyword: "",
  deliveryDate: [],
  receiveType: "",
  dept: ""
});
const statistics = reactive({
  fail: 5 // 默认值，实际应从Mock或API获取
});
const tagCount = ref([]);

const columns = [
  { prop: "barcode", label: "条码号", width: 140 },
  { prop: "registrationNo", label: "登记号", width: 120 },
  { prop: "bedNo", label: "床号", width: 80 },
  { prop: "patientName", label: "姓名", width: 100 },
  { prop: "gender", label: "性别", width: 60 },
  { prop: "age", label: "年龄", width: 70 },
  { prop: "tubeType", label: "分管类型", width: 100 },
  { prop: "sampleType", label: "样本类型", width: 100 },
  { prop: "isEmergency", label: "急", width: 60 },
  { prop: "testItem", label: "申请项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "sampleStatus", label: "样本状态", width: 100 },
  { prop: "deliveryTime", label: "送检时间", width: 160 },
  { prop: "deliveryOrg", label: "送检机构", width: 120 },
  { prop: "deliveryDept", label: "送检科室", width: 120 },
  { prop: "outpatientNo", label: "门诊号", width: 100 },
  { prop: "inpatientNo", label: "住院号", width: 100 },
  { prop: "sampleTime", label: "采样时间", width: 160 },
  { prop: "applyTime", label: "申请时间", width: 160 },
  { prop: "applyDept", label: "申请科室", width: 120 },
  { prop: "applyDoctor", label: "申请医师", width: 100 },
  { prop: "applyOrderNo", label: "申请单号", width: 140 },
  { prop: "visitType", label: "就诊类型", width: 100 },
  { prop: "phone", label: "联系电话", width: 120 },
  { prop: "diagnosis", label: "诊断", minWidth: 140, showOverflowTooltip: true }
];

// ==================== Mock 数据 ====================
// 获取Mock数据（支持分页和搜索）
const getMockData = (pageNum, pageSize) => {
  let filteredList = [...mockWqsListData.records];

  // 关键字搜索
  if (query.keyword) {
    filteredList = filteredList.filter((item) => item.barcode?.includes(query.keyword) || item.patientName?.includes(query.keyword) || item.registrationNo?.includes(query.keyword));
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

// 行样式函数
const getRowStyle = ({ row }) => {
  const styles = {
    1: { backgroundColor: "#FEF3C7" }, // 黄色
    2: { backgroundColor: "#E5E7EB" }, // 灰色
    3: { backgroundColor: "#FECACA" } // 粉红色
  };
  return styles[row.status] || {};
};

// ==================== API 调用 ====================
// 获取列表数据
const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;

  if (USE_MOCK) {
    return await getMockData(pageNum, pageSize);
  }

  const res = await ybqs_wqsList_getTableList({
    pageNum,
    pageSize,
    ...query
  });
  return res;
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

const handleSearch = () => {
  tableRef.value?.getList({}, true);
  getTagCountData();
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 重置
const handleReset = () => {
  Object.assign(query, {
    keyword: "",
    deliveryDate: [],
    receiveType: "",
    dept: ""
  });
  handleSearch();
};

// 查看签收失败
const handleShowException = () => {
  dialogQssbRef.value?.open();
};

// 样本签收确认回调
const handleYbqsConfirm = async (data) => {
  try {
    if (USE_MOCK) {
      ElMessage.success("样本签收成功（Mock）");
      return;
    }

    const ids = data.map((row) => row.id);
    await ybqs_wqsList_transferReceive({ ids });
    ElMessage.success("样本签收成功");
    handleSearch();
  } catch (error) {
    console.error("签收失败:", error);
    ElMessage.error(error?.message || "签收失败");
  }
};

// 统一操作处理
const handelConfig = async (action) => {
  const actionConfig = {
    // 样本签收
    ybqs: {
      needSelection: false,
      handler: () => {
        dialogYbqsRef.value?.open(selectedRows.value);
      }
    },
    // 确认签收
    qrqs: {
      needSelection: true,
      handler: async (ids) => {
        if (USE_MOCK) {
          ElMessage.success("确认签收成功（Mock）");
          return;
        }
        await ybqs_wqsList_transferReceive({ ids });
        ElMessage.success("确认签收成功");
      }
    },
    // 申请单
    sqd: {
      needSelection: true,
      handler: () => {
        // 模拟申请单图片数据
        const mockApplications = [
          {
            thumbnail: "https://via.placeholder.com/200x280/409EFF/FFFFFF?text=申请单1",
            fullImage: "https://via.placeholder.com/800x1200/409EFF/FFFFFF?text=申请单详情1"
          },
          {
            thumbnail: "https://via.placeholder.com/200x280/67C23A/FFFFFF?text=申请单2",
            fullImage: "https://via.placeholder.com/800x1200/67C23A/FFFFFF?text=申请单详情2"
          }
        ];
        dialogSqdRef.value?.openDialog(mockApplications);
      }
    },
    // 运送单
    ysd: {
      needSelection: true,
      handler: (ids) => {
        dialogYsdRef.value?.open(ids, selectedRows.value);
      }
    },
    // 重打条码
    print_zdzm: {
      needSelection: true,
      handler: (ids) => {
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
    tbsb: {
      needSelection: true,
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
    ElMessage.warning("请选择要操作的记录");
    return;
  }

  try {
    const ids = selectedRows.value.map((row) => row.id);
    const result = config.handler(ids);
    // 如果 handler 返回 Promise，则等待
    if (result instanceof Promise) {
      await result;
    }
    handleSearch();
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
