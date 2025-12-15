<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 10:15:00
 * @Description: 未采样列表页面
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
        <el-input v-model="query.keyword" placeholder="登记号/申请单号/门诊号/住院号" clearable class="w-[240px]" />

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
        <el-button type="primary" @click="handleStatusChange('cyck')">采样窗口</el-button>
        <el-button type="primary" @click="handleStatusChange('qrcy')">确认采样</el-button>
        <el-button type="primary" @click="handleStatusChange('qrtm')">确认条码</el-button>
        <el-button @click="handleStatusChange('print_hd')">打印回单</el-button>
        <el-button @click="handleStatusChange('print_tm')">打印条码</el-button>
        <el-button @click="handleStatusChange('apply')">申请单</el-button>
        <el-button @click="handleStatusChange('fail')">作废条码</el-button>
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
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi" :is-show-selection="true" :row-style="getRowStyle" @selection-change="handleSelectionChange">
        <template #sampleType="{ row }">
          <el-tag :color="row.sampleTypeColor" style="color: #fff" :hit="false">{{ row.sampleTypeName }}</el-tag>
        </template>
        <template #isEmergency="{ row }">
          <el-tag type="danger" v-if="row.isEmergency">急</el-tag>
        </template>
      </ShowTable>
    </div>
    <Dialog_cyck ref="dialog_cyckRef" @success="handleSearch" />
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
  getDeptList, //科室列表
  public_tagColorAndCount, //统计信息
  ybcj_wcyList_getTableList,
  ybcj_wcyList_confirmSample,
  ybcj_wcyList_confirmComplete,
  ybcj_wcyList_confirmFail,
  ybcj_wcyList_printBarcode,
  ybcj_wcyList_reprintBarcode,
  ybcj_wcyList_printApplication,
  ybcj_getStatistics
} from "@/api/server/ybcj/ybcj.js";
import Dialog_cyck from "./Dialog_cyck.vue";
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
  { prop: "registrationNo", label: "登记号", width: 120 },
  { prop: "patientName", label: "姓名", width: 100 },
  { prop: "gender", label: "性别", width: 60 },
  { prop: "age", label: "年龄", width: 70 },
  { prop: "tubeType", label: "分管类型", width: 100 },
  { prop: "sampleType", label: "样本类型", width: 100 },
  { prop: "barcode", label: "条码号", width: 140 },
  { prop: "isEmergency", label: "是否紧急", width: 90 },
  { prop: "testItem", label: "申请项目", width: 120 },
  { prop: "orderTime", label: "医嘱时间", width: 160 },
  { prop: "dept", label: "申请科室", width: 100 },
  { prop: "doctor", label: "申请医生", width: 100 },
  { prop: "applicationNo", label: "申请单号", width: 130 },
  { prop: "patientType", label: "病人类型", width: 90 },
  { prop: "phone", label: "联系电话", width: 120 },
  { prop: "diagnosis", label: "诊断", minWidth: 140, showOverflowTooltip: true }
];
const dialog_cyckRef = ref();
const dialog_print_hdRef = ref();
const dialog_sqdRef = ref();
const dialog_zfRef = ref();
const tagCount = ref([]);
const printDialogTitle = ref("");
const printDialogColumns = ref([]);

// 开发环境可切换为true使用Mock数据测试
const USE_MOCK = true;

// Mock数据
const mockData = {
  total: 50,
  list: [
    {
      id: 1,
      registrationNo: "REG20221024001",
      patientName: "张三",
      gender: "男",
      age: 20,
      sampleTypeColor: "#FCD34D",
      sampleTypeName: "黄管",
      sampleType: "尿液",
      barcode: "MYZ2506180424",
      isEmergency: "否",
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
      status: 0
    },
    {
      id: 2,
      registrationNo: "REG20221024002",
      patientName: "李四",
      gender: "男",
      age: 88,
      sampleTypeColor: "#F97316",
      sampleTypeName: "紫管",
      sampleType: "血液",
      barcode: "MYZ2506180425",
      isEmergency: "是",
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
      status: 1
    },
    {
      id: 3,
      registrationNo: "REG20221024003",
      patientName: "王五",
      gender: "男",
      age: 20,
      sampleTypeColor: "#FCA5A5",
      sampleTypeName: "红管",
      sampleType: "血液",
      barcode: "MYZ2506180426",
      isEmergency: "否",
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
      status: 2
    },
    {
      id: 4,
      registrationNo: "REG20221024004",
      patientName: "赵六",
      gender: "男",
      age: 20,
      sampleTypeColor: "#9CA3AF",
      sampleTypeName: "绿管",
      sampleType: "血液",
      barcode: "MYZ2506180427",
      isEmergency: "否",
      testItem: "肾功能",
      price: "10.00",
      quantity: "1.00",
      amount: "10.00",
      orderTime: "2025-01-01 10:30",
      dept: "眼科住院部一区东病房",
      doctor: "张主任",
      applicationNo: "1243214214312431",
      patientType: "住院",
      phone: "18888888888",
      diagnosis: "住院",
      status: 0
    },
    {
      id: 5,
      registrationNo: "REG20221024005",
      patientName: "钱七",
      gender: "男",
      age: 40,
      sampleTypeColor: "#FCD34D",
      sampleTypeName: "红管",
      sampleType: "血液",
      barcode: "MYZ2506180428",
      isEmergency: "是",
      testItem: "血常规",
      price: "10.00",
      quantity: "10.00",
      amount: "10.00",
      orderTime: "2025-01-01 10:30",
      dept: "眼科住院部一区东病房",
      doctor: "张主任",
      applicationNo: "1243214214312431",
      patientType: "住院",
      phone: "18888888888",
      diagnosis: "住院",
      status: 0
    },
  ]
};

const getMockData = (pageNum, pageSize, keyword) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredList = mockData.list;

      if (keyword) {
        filteredList = filteredList.filter((item) => item.registrationNo.includes(keyword) || item.patientName.includes(keyword) || item.barcode.includes(keyword));
      }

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

// 获取列表数据
const getListApi = async (params) => {
  if (USE_MOCK) {
    return await getMockData(params?.currentPage || 1, params?.pageSize || 20, query.keyword);
  }

  return await ybcj_wcyList_getTableList({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    ...query,
    status: activeStatus.value
  });
};

// 获取样本类型统计数据
const getTagCountData = async () => {
  if (USE_MOCK) {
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
// 查询
const handleSearch = () => {
  tableRef.value?.getList({}, true);
  getTagCountData();
};

// 重置查询条件
const handleReset = () => {
  Object.assign(query, {
    hospital: "",
    keyword: "",
    dateRange: [],
    dept: "",
    ward: "",
    specimen: ""
  });
  handleSearch();
};

// 选择变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 状态变更处理
const handleStatusChange = async (action) => {
  const actionConfig = {
    // 采样窗口
    cyck: {
      needSelection: false,
      handler: () => {
        const ids = selectedRows.value.map((row) => row.id);
        dialog_cyckRef.value.openDialog(ids);
      }
    },
    // 确认采样
    qrcy: {
      needSelection: true,
      handler: async (ids) => {
        await ybcj_wcyList_confirmSample({ ids });
        ElMessage.success("确认采样成功");
      }
    },
    // 确认条码
    qrtm: {
      needSelection: false,
      handler: async (ids) => {
        await ybcj_wcyList_confirmComplete({ ids });
        ElMessage.success("确认条码成功");
      }
    },
    // 打印回单
    print_hd: {
      needSelection: false,
      handler: async () => {
        // 打开打印回单弹窗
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
    // 打印条码
    print_tm: {
      needSelection: false,
      handler: async () => {
        // 打开打印条码弹窗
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
    // 申请单
    apply: {
      needSelection: false,
      handler: async () => {
        // 打开申请单弹窗
        dialog_sqdRef.value?.openDialog();
      }
    },
    // 作废
    fail: {
      needSelection: false,
      handler: async () => {
        // 打开作废条码弹窗
        dialog_zfRef.value?.openDialog(selectedRows.value);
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
