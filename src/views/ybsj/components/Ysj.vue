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
        <el-select v-model="query.visitType" placeholder="请选择" class="w-[100px]" @change="handleSearch">
          <el-option v-for="item in visitTypes" :key="item.code" :label="item.name" :value="item.code" />
        </el-select>

        <el-input v-model="query.keyword" placeholder="就诊号/登记号/条码号/姓名" clearable class="w-[240px]" @keydown.enter="handleSearch" />

        <span class="text-sm text-gray-600">日期</span>
        <el-date-picker
          v-model="query.dateRange"
          type="datetimerange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD HH:mm:ss"
          class="!w-[360px]"
          :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
        />

        <span class="text-sm text-gray-600">科室选择</span>
        <SelectPinyin v-model="query.deptId" :options="dicts.dept" labelKey="name" valueKey="code" placeholder="请选择科室" class="w-[200px]" clearable />

        <span class="text-sm text-gray-600">病区选择</span>
        <SelectPinyin v-model="query.wardCode" :options="dicts.ward" labelKey="name" valueKey="value" placeholder="请选择病区" class="w-[200px]" clearable />

        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset" class="!ml-[0]">重置</el-button>
      </div>
    </div>

    <!-- 操作按钮和统计信息 -->
    <div class="flex items-center justify-between gap-2 p-[12px] pb-[0]">
      <!-- 操作按钮组 -->
      <div class="flex items-center gap-2">
        <!-- <el-button type="primary" @click="handelConfirm('ysd')">运送单</el-button> -->
        <el-button type="primary" @click="handelConfirm('cancel')">取消送检</el-button>
      </div>

      <!-- 统计信息标识-->
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2" v-for="(item, index) in tagCount" :key="index">
          <div class="w-[14px] h-[14px]" :style="{ backgroundColor: item.color }"></div>
          <span class="text-sm">{{ item.sampleTubeName }} {{ item.count }}</span>
        </div>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden p-[12px]">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :page-size="200" :get-list-api="getListApi" :is-show-selection="true" :highlight-selection="true" :row-style="getRowStyle" @handleSelectionChange="handleSelectionChange">
        <template #sampleGroupName="{ row }">
          <el-tag class="w-full" :color="row.color" style="color: #fff" :hit="false">{{ row.sampleGroupName }}</el-tag>
        </template>
        <template #labApplyItems="{ row }">
          <el-tooltip placement="top-start" trigger="hover" :popper-style="{ width: '300px' }" popper-class="lab-apply-items-popover">
            <span class="block truncate">{{ row.labApplyItems || "-" }}</span>
            <template #content>
              <div v-if="Array.isArray(row.labApplyItemPrices) && row.labApplyItemPrices.length" class="flex flex-col gap-[4px]">
                <div v-for="(item, index) in row.labApplyItemPrices" :key="`${item.itemHisName || row.labApplyItems}-${index}`" class="w-full flex items-center justify-between gap-[16px]">
                  <span>医嘱项目：{{ item.itemHisName || "-" }}</span>
                  <span class="shrink-0 ml-3">金额：{{ item.amount ?? "-" }}</span>
                </div>
              </div>
              <span v-else>{{ row.labApplyItems || "-" }}</span>
            </template>
          </el-tooltip>
        </template>
        <template #urgentFlag="{ row }">
          <el-tag type="danger" effect="dark" v-if="row.urgentFlag === 1">急</el-tag>
          <span v-else></span>
        </template>
      </ShowTable>
    </div>

    <!-- 运送单弹框（按需求注释保留代码） -->
    <!-- <Dialog_ysd ref="dialogYsdRef" @refresh="handleSearch" /> -->

    <!-- 取消签收弹框 -->
    <Dialog_cancel ref="dialogCancelRef" title="取消签收" message="是否取消签收以下条码？" :columns="cancelColumns" :tableData="cancelDialogData" @confirm="handleCancelConfirm" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from "vue";
import { ElMessage } from "element-plus";
import { useRoute } from "vue-router";
import ShowTable from "@/components/showTable/index.vue";
import SelectPinyin from "@/components/selectPinyin/selectPinyin.vue";
import Dialog_ysd from "./Dialog_ysd.vue";
import Dialog_cancel from "./Dialog_cancel.vue";
import { ybsj_getTableListByStatus, ybcj_batchCancelSend, ybsj_statisticsCount } from "@/api/server/ybsj/ybsj.js";
import { getCurrentUserVisitTypeDefault, useDicts, useCurrentUserVisitTypes } from "@/hooks/useDicts";
import dayjs from "dayjs";

const { dicts } = useDicts([
  "dept", //科室
  "ward", //病区
]);
const { visitTypes, visitTypesReady } = useCurrentUserVisitTypes();

const route = useRoute();
const tableRef = ref();
const isDeptDisabled = ref(false);
const selectedRows = ref([]);
const dialogYsdRef = ref();
const dialogCancelRef = ref();
const cancelDialogData = ref([]); // 取消签收弹窗的数据

const query = reactive({
  visitType: "",
  keyword: "",
  dateRange: [dayjs().subtract(2, "day").format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")],
  deptId: "",
  inpIdList: "",
  wardCode: ""
});

// 就诊类型加载完成后优先选择接口标记的默认项，没有默认项时选择第一项
watch(visitTypes, (newVisitTypes) => {
  if (newVisitTypes.length > 0 && !query.visitType) {
    query.visitType = getCurrentUserVisitTypeDefault(newVisitTypes);
  }
}, { flush: "sync" });

const tagCount = ref([]);

// 取消签收弹窗的表格列配置
const cancelColumns = [
  { prop: "patientId", label: "登记号", width: 120 },
  { prop: "patientName", label: "患者姓名", width: 100 },
  { prop: "barCode", label: "条码号", width: 150 },
  { prop: "inspectTime", label: "送检时间", width: 160 },
  { prop: "applyItems", label: "检测项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "sampleGroupName", label: "样本类型", minWidth: 120, showOverflowTooltip: true }
];

const columns = [
  { prop: "inspectTime", label: "送检时间", width: 160 },
  { prop: "urgentFlag", label: "急", width: 80 },
  { prop: "patientId", label: "登记号", width: 120 },
  { prop: "patientName", label: "患者姓名", width: 100 },
  { prop: "patientSexName", label: "性别", width: 60 },
  { prop: "patientAge", label: "年龄", width: 80 },
  { prop: "sampleGroupName", label: "分管类型", width: 100 },
  { prop: "barCode", label: "条码号", width: 140 },
  { prop: "wardName", label: "病区", minWidth: 80 },
  { prop: "applyItems", label: "检测项目", minWidth: 140, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 140, showOverflowTooltip: false },
  { prop: "statusName", label: "样本状态", width: 100 },
  { prop: "inspectUser", label: "送检人", width: 100 },
  { prop: "packageCode", label: "包装条码", width: 130 },
  { prop: "sampleTime", label: "采样时间", width: 160 },
  { prop: "sampleUser", label: "采样人", width: 100 },
  { prop: "applyDeptName", label: "申请科室", width: 120 },
  { prop: "applyUserName", label: "申请医师", width: 100 },
  { prop: "applyTime", label: "申请时间", width: 160 },
  { prop: "applyCode", label: "申请单号", width: 140 },
  { prop: "visitTypeName", label: "就诊类型", width: 100 },
  { prop: "phone", label: "联系电话", width: 120 },
  { prop: "diags", label: "诊断", minWidth: 140, showOverflowTooltip: true }
];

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
  const res = await ybsj_getTableListByStatus({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    keyword: query.keyword,
    visitType: query.visitType ? Number(query.visitType) : "",
    sampleTimeStart: query.dateRange?.[0] || undefined,
    sampleTimeEnd: query.dateRange?.[1] || undefined,
    deptId: query.deptId || undefined,
    status: 4, // 4-内部已送检
    inpIdList: query.inpIdList,
    wardCode: query.wardCode
  });
  return res;
};

// 获取统计信息
const getTagCount = async () => {
  try {
    const res = await ybsj_statisticsCount({
      keyword: query.keyword,
      visitType: query.visitType ? Number(query.visitType) : "",
      sampleTimeStart: query.dateRange?.[0],
      sampleTimeEnd: query.dateRange?.[1],
      applyDeptId: query.deptId,
      status: 4, // 4-内部已送检
      inpIdList: query.inpIdList,
      wardCode: query.wardCode
    });
    if (res && res.data) {
      tagCount.value = res.data;
    }
  } catch (error) {
    console.error("获取统计信息失败:", error);
  }
};

// 查询
const handleSearch = () => {
  tableRef.value?.getList();
  getTagCount();
};

// 重置查询条件
const handleReset = () => {
  Object.assign(query, {
    keyword: "",
    dateRange: [dayjs().subtract(2, "day").format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")],
    deptId: "",
    wardCode: ""
  });
  tableRef.value?.getList({}, true);
  getTagCount();
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 取消签收确认回调（取消送检）
const handleCancelConfirm = async (data) => {
  try {
    const ids = data.map((row) => row.id);
    await ybcj_batchCancelSend(ids);
    ElMessage.success("取消送检成功");
    handleSearch();
  } catch (error) {
    console.error("取消送检失败:", error);
    // ElMessage.error(error?.message || "取消送检失败");
  }
};

// 统一操作处理
const handelConfirm = async (action) => {
  const actionConfig = {
    // 运送单
    ysd: {
      needSelection: false,
      handler: () => {
        const ids = selectedRows.value.map((row) => row.id);
        dialogYsdRef.value?.open(ids);
      }
    },
    // 取消签收
    cancel: {
      needSelection: true,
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
    ElMessage.warning("请选择要操作的数据");
    return;
  }

  try {
    const ids = selectedRows.value.map((row) => row.id);
    await config.handler(ids);
    // 弹窗类操作不需要刷新，由弹窗回调处理
    if (action !== "ysd" && action !== "cancel") {
      handleSearch();
    }
  } catch (error) {
    console.error(`${action}操作失败:`, error);
    // ElMessage.error(error?.message || "操作失败");
  }
};

// 组件挂载时加载数据
onMounted(async () => {
  await visitTypesReady;

  // 检查路由参数中是否有 deptCode
  if (route.query.deptCode) {
    query.wardCode = route.query.deptCode;
    query.inpIdList = route.query.inpIdList;
    isDeptDisabled.value = true; // 禁用科室下拉框
  }

  handleSearch();
});
</script>

<style scoped></style>
