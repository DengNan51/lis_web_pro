<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 10:15:00
 * @Description: 未采样列表页面
 * 
 * 【MOCK 数据使用说明】
 * 1. 当前使用 MOCK 数据进行开发测试
 * 2. 切换到真实接口方法：
 *    - 将 useMock 变量改为 false（第 131 行）
 *    - 删除所有带 "MOCK 数据开始/结束" 注释的代码块
 *    - 删除所有带 "MOCK 模式 - 后期删除" 注释的代码块
 * 3. 表格行颜色说明：
 *    - 绿色：正常/已确认
 *    - 白色：待处理
 *    - 粉红色：警告状态
 *    - 红色：作废条码
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <!-- 左侧筛选条件 -->
      <div class="flex items-center gap-[12px] flex-wrap">
        <el-select v-model="query.hospital" placeholder="请选择" clearable class="w-[80px]" :empty-values="[null, undefined]" :value-on-clear="null">
          <el-option label="全部" value="" />
          <el-option label="住院" value="1" />
          <el-option label="门诊" value="2" />
          <el-option label="急诊" value="3" />
        </el-select>
        <el-input v-model="query.keyword" placeholder="请输入登记号/姓名/门诊号/住院号" clearable class="w-[240px]" />

        <span class="text-sm text-gray-600">日期</span>
        <el-date-picker v-model="query.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" class="!w-[240px]" />

        <span class="text-sm text-gray-600">科室选择</span>
        <searchSelectVal v-model="query.dept" placeholder="请选择采样管" clearable class="!w-[240px]" :httpFn="getDeptList" :sendData="{ type: query.hospital }" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" />
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <div class="flex items-center justify-between gap-2 p-[12px] pb-[0]">
      <!-- 操作按钮组 -->
      <div class="flex items-center">
        <el-button type="danger" plain @click="handleStatusChange('cancel')">取消采样</el-button>
        <el-button @click="handleStatusChange('print_hd')">打印回单</el-button>
        <el-button @click="handleStatusChange('print_tm')">重打条码</el-button>
        <el-button @click="handleStatusChange('fail')">作废条码</el-button>
        <el-button @click="handleStatusChange('apply')">申请单</el-button>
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
        <template #sampleType="{ row }">
          <el-tag :color="row.sampleTypeColor" style="color: #fff" :hit="false">{{ row.sampleTypeName }}</el-tag>
        </template>
        <template #isEmergency="{ row }">
          <el-tag type="danger" v-if="row.isEmergency">急</el-tag>
          <span v-else></span>
        </template>
      </ShowTable>
    </div>
    <Dialog_zftm ref="dialog_zftmRef" @success="handleSearch" />
    <Dialog_print_hd ref="dialog_print_hdRef" :title="printDialogTitle" :columns="printDialogColumns" />
    <Dialog_sqd ref="dialog_sqdRef" />
    <Dialog_zf ref="dialog_zfRef" @success="handleSearch" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import {
  getDeptList, //获取科室列表
  public_tagColorAndCount, //统计信息
  ybcj_wcyList_getTableList, //未采样列表-分页查询
  ybcj_wcyList_confirmSample, //未采样列表-采样确认
  ybcj_wcyList_confirmComplete, //未采样列表-确认完毕
  ybcj_wcyList_confirmFail, //未采样列表-确认失败
  ybcj_wcyList_printBarcode, //未采样列表-打印条码
  ybcj_wcyList_reprintBarcode, //未采样列表-重打条码
  ybcj_wcyList_printApplication, //未采样列表-申请单
  ybcj_getStatistics
} from "@/api/server/ybcj/ybcj.js";
import Dialog_zftm from "./Dialog_zftm.vue";
import Dialog_print_hd from "./Dialog_print_hd.vue";
import Dialog_sqd from "./Dialog_sqd.vue";
import Dialog_zf from "./Dialog_zf.vue";
const tableRef = ref();
const selectedRows = ref([]);
const activeStatus = ref("all");

const query = reactive({
  hospital: "",
  keyword: "",
  dateRange: [],
  dept: "",
  ward: "",
  specimen: ""
});


const columns = [
  { prop: "orderTime", label: "申请时间", minWidth: 160 },
  { prop: "sampleTime", label: "采样时间", minWidth: 160 },
  { prop: "sampler", label: "采样员", minWidth: 100 },
  { prop: "registrationNo", label: "登记号", minWidth: 120 },
  { prop: "patientName", label: "患者姓名", minWidth: 100 },
  { prop: "gender", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 70 },
  { prop: "tubeType", label: "分管类型", minWidth: 100 },
  { prop: "barcode", label: "条码号", minWidth: 140 },
  { prop: "isEmergency", label: "是否紧急", minWidth: 90 },
  { prop: "testItem", label: "申请项目", minWidth: 120 },
  { prop: "price", label: "单价", minWidth: 80 },
  { prop: "quantity", label: "数量", minWidth: 70 },
  { prop: "amount", label: "金额", minWidth: 90 },
  { prop: "sampleStatus", label: "样本状态", minWidth: 100 },
  { prop: "dept", label: "申请科室", minWidth: 100 },
  { prop: "doctor", label: "申请医生", minWidth: 100 },
  { prop: "applicationNo", label: "申请单号", minWidth: 130 },
  { prop: "patientType", label: "病人类型", minWidth: 90 },
  { prop: "diagnosis", label: "诊断", minWidth: 140, showOverflowTooltip: true }
];
const dialog_zftmRef = ref();
const dialog_print_hdRef = ref();
const dialog_sqdRef = ref();
const dialog_zfRef = ref();
const tagCount = ref([]);
const printDialogTitle = ref("");
const printDialogColumns = ref([]);
// ==================== MOCK 数据开始 - 后期删除 ====================
const useMock = true; // 改为 false 使用真实接口



const mockData = {
  total: 50,
  list: [
    {
      id: 1,
      registrationNo: "REG20221024001",
      patientName: "张三",
      gender: "男",
      age: 20,
      tubeType: "黄管",
      sampleTypeColor: "#FCD34D",
      sampleTypeName: "尿液",
      sampleType: "尿液",
      barcode: "MYZ2506180424",
      isEmergency: false,
      sampleTime: "2025-01-01 11:00",
      sampler: "李护士",
      sampleStatus: "已采样",
      testItem: "尿常规",
      price: "10.00",
      quantity: "1.00",
      amount: "10.00",
      orderTime: "2025-01-01 10:30",
      dept: "内科",
      doctor: "张主任",
      applicationNo: "1243214214312431",
      patientType: "住院",
      phone: "18888888888",
      diagnosis: "住院",
      status:0,
    },
    {
      id: 2,
      registrationNo: "REG20221024002",
      patientName: "李四",
      gender: "男",
      age: 88,
      tubeType: "紫管",
      sampleTypeColor: "#F97316",
      sampleTypeName: "血液",
      sampleType: "血液",
      barcode: "MYZ2506180425",
      isEmergency: true,
      sampleTime: "2025-01-01 11:05",
      sampler: "王护士",
      sampleStatus: "已采样",
      testItem: "血常规",
      price: "10.00",
      quantity: "10.00",
      amount: "10.00",
      orderTime: "2025-01-01 10:30",
      dept: "内科",
      doctor: "张主任",
      applicationNo: "1243214214312431",
      patientType: "住院",
      phone: "18888888888",
      diagnosis: "住院",
      status:1,
    },
    {
      id: 3,
      registrationNo: "REG20221024003",
      patientName: "王五",
      gender: "男",
      age: 20,
      tubeType: "红管",
      sampleTypeColor: "#FCA5A5",
      sampleTypeName: "血液",
      sampleType: "血液",
      barcode: "MYZ2506180426",
      isEmergency: false,
      sampleTime: "2025-01-01 11:10",
      sampler: "李护士",
      sampleStatus: "已采样",
      testItem: "肝功能",
      price: "10.00",
      quantity: "1.00",
      amount: "10.00",
      orderTime: "2025-01-01 10:30",
      dept: "内科",
      doctor: "张主任",
      applicationNo: "1243214214312431",
      patientType: "住院",
      phone: "18888888888",
      diagnosis: "住院",
      status:2,
    },
  ]
};

const getMockData = (pageNum, pageSize, keyword) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredList = mockData.list;

      // 关键字过滤
      if (keyword) {
        filteredList = filteredList.filter((item) => item.registrationNo.includes(keyword) || item.patientName.includes(keyword) || item.barcode.includes(keyword));
      }

      // 分页
      const start = (pageNum - 1) * pageSize;
      const end = start + pageSize;
      const pagedList = filteredList.slice(start, end);

      resolve({
        code: 200,
        data: {
          total: filteredList.length,
          records: pagedList
        }
      });
    }, 300);
  });
};
// 状态常量
const STATUS = {
  INVALID: 1, // 作废 - 红色
  CONFIRMED: 2 // 已确认 - 浅绿色
};
// 行样式函数 - 根据状态设置背景色
const getRowStyle = ({ row }) => {
  const styles = {
    [STATUS.INVALID]: { backgroundColor: "#FCA5A5" }, // 红色 - 作废
    [STATUS.CONFIRMED]: { backgroundColor: "#D1FAE5" } // 浅绿色 - 已确认
  };

  return styles[row.status] || {};
};
// ==================== MOCK 数据结束 - 后期删除 ====================

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;
  const keyword = query.keyword;

  // MOCK 数据模式 - 后期删除这个判断
  if (useMock) {
    return await getMockData(pageNum, pageSize, keyword);
  }

  // 真实接口
  const res = await ybcj_wcyList_getTableList({
    pageNum,
    pageSize,
    ...query,
    status: activeStatus.value
  });
  return res;
};

// 获取样本类型统计数据
const getTagCountData = async () => {
  if (useMock) {
    tagCount.value = [
      { sampleTubeName: "粪便", color: "#FCD34D", count: 210 },
      { sampleTubeName: "尿液", color: "#9CA3AF", count: 100 },
      { sampleTubeName: "血液", color: "#FCA5A5", count: 420 },
      { sampleTubeName: "痰液", color: "#F97316", count: 10 },
      { sampleTubeName: "呕吐物", color: "#F97316", count: 5 }
    ];
    return;
  }

  const res = await public_tagColorAndCount({});
  tagCount.value = res.data;
};

const handleSearch = () => {
  tableRef.value?.getList({}, true);
  getTagCountData();
};

const handleReset = () => {
  query.hospital = "";
  query.keyword = "";
  query.dateRange = [];
  query.dept = "";
  query.ward = "";
  query.specimen = "";
  handleSearch();
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

const handleStatusChange = async (action) => {
  const actionConfig = {
    // 取消采样
    cancel: {
      needSelection: true,
      handler: async (ids) => {
        // 采样完成样本可点【取消采样】 样本状态=1代表未采样
        const selectedRows = tableRef.value?.getSelection();
        if (!selectedRows || selectedRows.every(item => item.status !== 1)) {
          ElMessage.error("已采样的数据才能取消采样！");
          return;
        }
        await ybcj_wcyList_confirmSample({ ids });
        ElMessage.success("取消采样成功");
      }
    },
    // 打印回单
    print_hd: {
      needSelection: false,
      handler: async () => {
        printDialogTitle.value = "打印回单";
        printDialogColumns.value = [
          { prop: "registrationNo", label: "登记号", minWidth: 120 },
          { prop: "patientName", label: "患者姓名", minWidth: 100 },
          { prop: "barcode", label: "条码号", minWidth: 140 },
          { prop: "orderTime", label: "开单时间", minWidth: 160 }
        ];
        dialog_print_hdRef.value?.openDialog(selectedRows.value);
      }
    },
    // 重打条码
    print_tm: {
      needSelection: false,
      handler: async () => {
        printDialogTitle.value = "条码打印";
        printDialogColumns.value = [
          { prop: "registrationNo", label: "登记号", minWidth: 120 },
          { prop: "patientName", label: "患者姓名", minWidth: 100 },
          { prop: "barcode", label: "条码号", minWidth: 140 },
          { prop: "orderTime", label: "开单时间", minWidth: 160 }
        ];
        dialog_print_hdRef.value?.openDialog(selectedRows.value);
      }
    },
    // 作废条码
    fail: {
      needSelection: false,
      handler: async () => {
        dialog_zfRef.value?.openDialog(selectedRows.value);
      }
    },
    // 申请单
    apply: {
      needSelection: false,
      handler: async () => {
        dialog_sqdRef.value?.openDialog();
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
    activeStatus.value = action;
    const ids = selectedRows.value.map((row) => row.id);
    await config.handler(ids);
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

<style scoped></style>
