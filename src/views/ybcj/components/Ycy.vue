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
        <el-input v-model="query.keyword" placeholder="登记号/申请单号/门诊号/住院号" clearable class="w-[240px]" />

        <span class="text-sm text-gray-600">日期</span>
        <el-date-picker v-model="query.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" class="!w-[240px]" />

        <span class="text-sm text-gray-600">科室选择</span>
        <el-select v-model="query.dept" placeholder="请选择" clearable class="w-[160px]" :empty-values="[null, undefined, '']" :value-on-clear="null">
          <el-option label="全部" value="" />
          <el-option label="内科" value="1" />
          <el-option label="外科" value="2" />
        </el-select>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <div class="flex items-center justify-between gap-2 p-[12px] pb-[0]">
      <!-- 操作按钮组 -->
      <div class="flex items-center gap-2">
        <el-button type="danger" plain @click="handleStatusChange('cancel')">
          取消采样
        </el-button>
        <el-button @click="handleStatusChange('print_hd')">
          打印回单
        </el-button>
        <el-button @click="handleStatusChange('print_tm')">
          重打条码
        </el-button>
        <el-button @click="handleStatusChange('fail')">
          作废条码
        </el-button>
        <el-button @click="handleStatusChange('apply')">
          申请单
        </el-button>
      </div>
      <!-- 统计信息标识-->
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
          <span class="text-sm">临检血液 {{ statistics.blood }}</span>
        </div>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden p-[12px]">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi" :is-show-selection="true" :row-style="getRowStyle" @selection-change="handleSelectionChange" />
    </div>
    <Dialog_zftm ref="dialog_zftmRef" @success="handleSearch" />
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import { RefreshLeft, Printer, Document, Tickets } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { ybcj_wcyList_getTableList, ybcj_wcyList_confirmSample, ybcj_wcyList_confirmComplete, ybcj_wcyList_confirmFail, ybcj_wcyList_printBarcode, ybcj_wcyList_reprintBarcode, ybcj_wcyList_printApplication, ybcj_getStatistics } from "@/api/server/ybcj/ybcj.js";
import Dialog_zftm from "./Dialog_zftm.vue";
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

const statistics = reactive({
  urine: 210,
  stool: 2,
  blood: 420
});

const columns = [
  { prop: "registrationNo", label: "申请时间", minWidth: 120 },
  { prop: "patientName", label: "采样时间", minWidth: 100 },
  { prop: "gender", label: "采样员", minWidth: 60 },
  { prop: "age", label: "登记号", minWidth: 70 },
  { prop: "tubeType", label: "患者姓名", minWidth: 100 },
  { prop: "sampleType", label: "性别", minWidth: 100 },
  { prop: "barcode", label: "年龄", minWidth: 140 },
  { prop: "isEmergency", label: "性别", minWidth: 90 },
  { prop: "testItem", label: "分管类型", minWidth: 120 },
  { prop: "price", label: "条码号", minWidth: 80 },
  { prop: "quantity", label: "是否紧急", minWidth: 70 },
  { prop: "amount", label: "申请项目", minWidth: 90 },
  { prop: "orderTime", label: "单价", minWidth: 160 },
  { prop: "dept", label: "数量", minWidth: 100 },
  { prop: "doctor", label: "金额", minWidth: 100 },
  { prop: "applicationNo", label: "样本状态", minWidth: 130 },
  { prop: "patientType", label: "申请科室", minWidth: 90 }
];
const dialog_zftmRef = ref();
// ==================== MOCK 数据开始 - 后期删除 ====================
const useMock = true; // 改为 false 使用真实接口

// 状态常量
const STATUS = {
  NORMAL: 1, // 正常 - 绿色
  PENDING: 2, // 待处理 - 白色
  WARNING: 3, // 警告 - 粉红色
  INVALID: 4, // 作废 - 红色
  CONFIRMED: 5 // 已确认 - 浅绿色
};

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
      status: STATUS.CONFIRMED
    },
    {
      id: 2,
      registrationNo: "REG20221024002",
      patientName: "李四",
      gender: "男",
      age: 88,
      tubeType: "紫管",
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
      status: STATUS.PENDING
    },
    {
      id: 3,
      registrationNo: "REG20221024003",
      patientName: "王五",
      gender: "男",
      age: 20,
      tubeType: "红管",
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
      status: STATUS.PENDING
    },
    {
      id: 4,
      registrationNo: "REG20221024004",
      patientName: "赵六",
      gender: "男",
      age: 20,
      tubeType: "绿管",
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
      status: STATUS.WARNING
    },
    {
      id: 5,
      registrationNo: "REG20221024005",
      patientName: "钱七",
      gender: "男",
      age: 40,
      tubeType: "红管",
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
      status: STATUS.INVALID
    },
    {
      id: 6,
      registrationNo: "REG20221024006",
      patientName: "孙八",
      gender: "男",
      age: 60,
      tubeType: "红管",
      sampleType: "血液",
      barcode: "MYZ2506180429",
      isEmergency: "否",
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
      status: STATUS.INVALID
    },
    {
      id: 7,
      registrationNo: "REG20221024007",
      patientName: "周九",
      gender: "女",
      age: 40,
      tubeType: "黄管",
      sampleType: "尿液",
      barcode: "MYZ2506180430",
      isEmergency: "否",
      testItem: "尿常规",
      price: "10.00",
      quantity: "1.00",
      amount: "10.00",
      orderTime: "2025-01-01 10:30",
      dept: "内科",
      doctor: "李医生",
      applicationNo: "1243214214312431",
      patientType: "住院",
      phone: "18888888888",
      diagnosis: "住院",
      status: STATUS.WARNING
    },
    {
      id: 8,
      registrationNo: "REG20221024008",
      patientName: "吴十",
      gender: "女",
      age: 40,
      tubeType: "黄管",
      sampleType: "尿液",
      barcode: "MYZ2506180430",
      isEmergency: "否",
      testItem: "尿常规",
      price: "10.00",
      quantity: "1.00",
      amount: "10.00",
      orderTime: "2025-01-01 10:30",
      dept: "内科",
      doctor: "李医生",
      applicationNo: "1243214214312431",
      patientType: "住院",
      phone: "18888888888",
      diagnosis: "住院",
      status: STATUS.WARNING
    }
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
          list: pagedList
        }
      });
    }, 300);
  });
};

// 行样式函数 - 根据状态设置背景色
const getRowStyle = ({ row }) => {
  const styles = {
    [STATUS.NORMAL]: { backgroundColor: "#D1FAE5" }, // 绿色 - 正常
    [STATUS.PENDING]: { backgroundColor: "#FFFFFF" }, // 白色 - 待处理
    [STATUS.WARNING]: { backgroundColor: "#FECACA" }, // 粉红色 - 警告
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

const handleSearch = () => {
  tableRef.value?.getList({}, true);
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

const handleStatusChange = async (status) => {
  //   if (!selectedRows.value || selectedRows.value.length === 0) {
  //     ElMessage.warning("请选择记录");
  //     return;
  //   }

  activeStatus.value = status;
  const ids = selectedRows.value.map((row) => row.id);

  try {
    // 真实接口
    switch (status) {
      case "cancel":
        // 取消采样
        await ybcj_wcyList_confirmSample({ ids });
        ElMessage.success("取消采样成功");
        break;
      case "print_hd":
        // 打印回单
        await ybcj_wcyList_printBarcode({ ids });
        ElMessage.success("打印回单成功");
        break;
      case "print_tm":
        // 重打条码
        await ybcj_wcyList_reprintBarcode({ ids });
        ElMessage.success("重打条码成功");
        break;
      case "fail":
        // 打开作废条码弹窗
        dialog_zftmRef.value.openDialog(ids, selectedRows.value);
        return; // 弹窗操作不需要刷新
      case "apply":
        // 申请单
        await ybcj_wcyList_printApplication({ ids });
        ElMessage.success("打印申请单成功");
        break;
    }
    handleSearch();
  } catch (error) {
    console.error("操作失败:", error);
    ElMessage.error(error?.message || "操作失败");
  }
};

const handlePrintApplication = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请选择记录");
    return;
  }

  try {
    const ids = selectedRows.value.map((row) => row.id);

    // MOCK 模式 - 后期删除
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      ElMessage.success(`已打印 ${ids.length} 条记录的申请单`);
      return;
    }

    // 真实接口
    await ybcj_wcyList_printApplication({ ids });
    ElMessage.success("打印申请单成功");
  } catch (error) {
    console.error("打印失败:", error);
    ElMessage.error(error?.message || "打印失败");
  }
};
</script>

<style scoped></style>
