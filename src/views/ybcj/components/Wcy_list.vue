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
    <Dialog_cyck ref="dialog_cyckRef" @success="handleSearch"/>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { ybcj_wcyList_getTableList, ybcj_wcyList_confirmSample, ybcj_wcyList_confirmComplete, ybcj_wcyList_confirmFail, ybcj_wcyList_printBarcode, ybcj_wcyList_reprintBarcode, ybcj_wcyList_printApplication, ybcj_getStatistics } from "@/api/server/ybcj/ybcj.js";
import Dialog_cyck from "./Dialog_cyck.vue";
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
  { prop: "registrationNo", label: "登记号", width: 120 },
  { prop: "patientName", label: "姓名", width: 100 },
  { prop: "gender", label: "性别", width: 60 },
  { prop: "age", label: "年龄", width: 70 },
  { prop: "tubeType", label: "分管类型", width: 100 },
  { prop: "sampleType", label: "样本类型", width: 100 },
  { prop: "barcode", label: "条码号", width: 140 },
  { prop: "isEmergency", label: "是否紧急", width: 90 },
  { prop: "testItem", label: "申请项目", width: 120 },
  { prop: "price", label: "单价", width: 80 },
  { prop: "quantity", label: "数量", width: 70 },
  { prop: "amount", label: "金额", width: 90 },
  { prop: "orderTime", label: "医嘱时间", width: 160 },
  { prop: "dept", label: "申请科室", width: 100 },
  { prop: "doctor", label: "申请医生", width: 100 },
  { prop: "applicationNo", label: "申请单号", width: 130 },
  { prop: "patientType", label: "病人类型", width: 90 },
  { prop: "phone", label: "联系电话", width: 120 },
  { prop: "diagnosis", label: "诊断", minWidth: 140, showOverflowTooltip: true }
];
const dialog_cyckRef = ref();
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
    // MOCK 模式 - 后期删除
    // if (useMock) {
    //   await new Promise((resolve) => setTimeout(resolve, 500));
    //   const actions = {
    //     cyck: "采样窗口",
    //     qrcy: "确认采样",
    //     qrtm: "确认条码",
    //     print_hd: "打印回单",
    //     print_tm: "打印条码",
    //     apply: "申请单",
    //     fail: "作废条码"
    //   };
    //   ElMessage.success(`${actions[status]}操作成功，已处理 ${ids.length} 条记录`);
    //   handleSearch();
    //   return;
    // }

    // 真实接口
    switch (status) {
      case "cyck":
        // 打开弹窗
        dialog_cyckRef.value.openDialog(ids);
        break;
      case "qrcy":
        //调接口
        await ybcj_wcyList_confirmSample({ ids });
        ElMessage.success("确认采样成功");
        break;
      case "qrtm":
        //调接口
        await ybcj_wcyList_confirmSample({ ids });
        ElMessage.success("确认采样成功");
        break;
      case "print_hd":
        //调接口
        await ybcj_wcyList_printBarcode({ ids });
        ElMessage.success("打印成功");
        break;
      case "print_tm":
        //调接口
        await ybcj_wcyList_reprintBarcode({ ids });
        ElMessage.success("重打条码成功");
        break;
      case "apply":
        //调接口
        await ybcj_wcyList_confirmComplete({ ids });
        ElMessage.success("确认完毕");
        break;
      case "fail":
        //调接口
        await ybcj_wcyList_confirmFail({ ids });
        ElMessage.success("确认失败");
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
