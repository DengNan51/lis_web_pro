<template>
  <div class="w-full h-full p-[12px] flex flex-col">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <div class="flex items-center gap-[12px] flex-wrap">
        <span class="text-sm text-gray-600">报告时间</span>
        <el-date-picker v-model="query.date" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />

        <span class="text-sm text-gray-600">送检机构</span>
        <searchSelectVal
          v-model="query.patientOrgId"
          placeholder="请选择"
          clearable
          class="!w-[230px]"
          :httpFn="getPrganizationPage"
          :sendData="{ status: 1 }"
          label="orgName"
          value="id"
          listName="records"
          pageSizeKey="pageSize"
          pageKey="pageNum"
          :includeKeyword="true"
          :defaults="[]"
          style="width: 230px"
        />

        <span class="text-sm text-gray-600">申请科室</span>
        <SelectPinyin v-model="query.applyDeptCode" :options="dicts.dept" labelKey="name" valueKey="value" placeholder="请选择申请科室" class="w-[230px]" clearable />

        <span class="text-sm text-gray-600">检验组</span>
        <searchSelectVal v-model="query.groupId" placeholder="请选择" clearable class="!w-[230px]" :httpFn="jyzsz_getTableList" :sendData="{ status: 1 }" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]" style="width: 230px" />

        <span class="text-sm text-gray-600">发送状态</span>
        <el-select v-model="query.isCriticalSent" placeholder="请选择通知状态" class="w-[230px]" clearable>
          <el-option label="未处理" value="0" />
          <el-option label="已处理" value="1" />
        </el-select>

        <span class="text-sm text-gray-600">处理状态</span>
        <el-select v-model="query.processStatus" placeholder="请选择通知状态" class="w-[230px]" clearable>
          <el-option label="未处理" value="0" />
          <el-option label="已处理" value="1" />
        </el-select>

        <el-input v-model="query.keyword" placeholder="请输入条码号、项目名称、项目简码、姓名、登记号、就诊号" class="w-[450px]" clearable @keyup.enter="handleSearch"></el-input>

        <el-checkbox label="仅看复查样本" v-model="query.isRecheck" />

        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
        <el-button class="!ml-[0]" @click="handleExport">导出</el-button>
      </div>
    </div>

    <div class="flex-1 mt-2">
      <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="true" :get-list-api="getListApi" :is-loading="true" />
    </div>
  </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs";

import { useDicts } from "@/hooks/useDicts";
import { reactive, ref, nextTick, onMounted } from "vue";
import { critical_page_api, constant_api, critical_page_export_api } from "@/api/server/tjfx";
import { cyzwh_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { ElMessage } from "element-plus";
import { getRolePage } from "@/api/server/xtsz/jcsjsz/jsgl";
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl";
import { jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { saveAs } from "file-saver";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import SelectPinyin from "@/components/selectPinyin/selectPinyin.vue";

// 表格列配置
const columns = [
  { prop: "criticalSentTime", label: "危急值通报时间", minWidth: 110, showOverflowTooltip: true },
  { prop: "telephoneNotificationTime", label: "电话通知时间", minWidth: 100, showOverflowTooltip: true },
  { prop: "telephoneCaller", label: "通知人", showOverflowTooltip: true },
  { prop: "telephoneRecipient", label: "接电话人", showOverflowTooltip: true },
  { prop: "detail", label: "详情", showOverflowTooltip: true },
  { prop: "finalReviewTime", label: "报告时间", showOverflowTooltip: true },
  { prop: "finalReviewUserName", label: "审核者", showOverflowTooltip: true },
  { prop: "groupName", label: "检验者", showOverflowTooltip: true },
  { prop: "sampleTime", label: "采样时间", showOverflowTooltip: true },
  { prop: "signTime", label: "签收时间", showOverflowTooltip: true },
  { prop: "visitNo", label: "就诊号", width: "120px", showOverflowTooltip: true },
  { prop: "patientId", label: "登记号", showOverflowTooltip: true },
  { prop: "patientName", label: "姓名", showOverflowTooltip: true },
  { prop: "patientSexName", label: "性别", showOverflowTooltip: true },
  { prop: "age", label: "年龄", showOverflowTooltip: true },
  { prop: "processStatusName", label: "处理状态", showOverflowTooltip: true },
  { prop: "processTime", label: "处理时间", showOverflowTooltip: true },
  { prop: "processComment", label: "处理意见", showOverflowTooltip: true },
  { prop: "processUser", label: "处理人", showOverflowTooltip: true },
  { prop: "sampleGroupName", label: "分管类型", showOverflowTooltip: true },
  { prop: "sampleType", label: "样本类型", showOverflowTooltip: true },
  { prop: "barCode", label: "条码号", showOverflowTooltip: true },
  { prop: "urgentFlag", label: "急", showOverflowTooltip: true },
  { prop: "itemName", label: "申请项目", showOverflowTooltip: true },
  { prop: "orderTime", label: "申请时间", showOverflowTooltip: true },
  { prop: "applyDeptName", label: "申请科室", showOverflowTooltip: true },
  { prop: "applyUserName", label: "申请医师", showOverflowTooltip: true },
  { prop: "applyCode", label: "申请单号", showOverflowTooltip: true },
  { prop: "visitType", label: "就诊类型", showOverflowTooltip: true },
  { prop: "diagnosis", label: "诊断", showOverflowTooltip: true },
];

const { dicts } = useDicts([
  "visitType", //就诊类型
  "dept", //科室
  "sample_type" // 样本类型
]);

const tableRef = ref(null);

const emptyForm = {
  date: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
  patientOrgId: "",
  applyDeptCode: "",
  groupId: "",
  isCriticalSent: "",
  processStatus: "",
  keyword: "",
  isRecheck: false
};
const query = reactive({ ...emptyForm });

const getListApi = async (params) => {
  try {
    const { date, patientOrgId, applyDeptCode, groupId, isCriticalSent, processStatus, keyword, isRecheck } = query;
    const [startTime, stopTime] = date || [];

    // 调用列表查询接口
    const res = await critical_page_api({
      pageNum: params?.pageNum || params?.currentPage || 1,
      pageSize: params?.pageSize || 20,
      offset: 0,
      startTime: startTime || "",
      stopTime: stopTime || "",
      patientOrgId,
      applyDeptCode,
      groupId,
      isCriticalSent,
      processStatus,
      keyword,
      isRecheck: isRecheck ? 1 : 0
    });
    if (res.code === 200) {
      return {
        code: 200,
        data: {
          records:
            res.data?.records.map((e) => {
              return {
                ...e,
                urgentFlag: e.urgentFlag ? "急" : ""
              };
            }) || [],
          total: res.data?.total || 0
        }
      };
    }
    return { code: 200, data: { records: [], total: 0 } };
  } catch (error) {
    console.error("查询失败:", error);
    return { code: 200, data: { records: [], total: 0 } };
  }
};

const handleSearch = () => {
  nextTick(() => {
    if (tableRef.value && tableRef.value.getList) {
      tableRef.value.getList();
    }
  });
};

const handleReset = () => {
  Object.assign(query, emptyForm);
  nextTick(() => {
    if (tableRef.value && tableRef.value.getList) {
      tableRef.value.getList();
    }
  });
};

const handleExport = async () => {
  try {
    const { date, patientOrgId, applyDeptCode, groupId, isCriticalSent, processStatus, keyword, isRecheck } = query;
    const [startTime, stopTime] = date || [];

    // 获取当前分页参数
    const pagination = tableRef.value?.pagination || {};
    const pageNum = pagination.currentPage || 1;
    const pageSize = pagination.pageSize || 20;

    const res = await critical_page_export_api({
      pageNum,
      pageSize,
      offset: 0,
      startTime: startTime || "",
      stopTime: stopTime || "",
      patientOrgId,
      applyDeptCode,
      groupId,
      isCriticalSent,
      processStatus,
      keyword,
      isRecheck: isRecheck ? 1 : 0
    });

    // 处理返回的blob数据
    if (res && res instanceof Blob) {
      saveAs(res, `危急值报告列表_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`);
      ElMessage.success('导出成功');
    } else {
      ElMessage.error('导出失败：未获取到文件数据');
    }

  } catch (error) {
    console.error("危急值报告列表导出失败:", error);
    ElMessage.error('导出失败');
  }
};

// 组件挂载时自动加载数据
onMounted(() => {
  if (tableRef.value && tableRef.value.getList) {
    tableRef.value.getList();
  }
});
</script>
