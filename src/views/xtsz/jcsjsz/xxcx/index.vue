<template>
  <div class="box-border h-full flex flex-col gap-[8px] bg-[#f7f8fa] p-[12px]">
    <div class="rounded-[12px] bg-white px-[16px] py-[14px] shadow-[0_6px_24px_rgba(15,23,42,0.06)]">
      <div class="mb-[14px] flex items-center justify-between gap-[12px]">
        <div>
          <div class="text-[18px] font-[600] leading-[26px] text-[#1f2937]">ESB 日志查询</div>
          <div class="mt-[4px] text-[12px] leading-[20px] text-[#6b7280]">按服务、方向、结果和业务标识快速定位 ESB 调用日志</div>
        </div>
        <div class="rounded-[10px] bg-[#eff6ff] px-[12px] py-[8px] text-[12px] leading-[18px] text-[#1d4ed8]">
          当前仅支持摘要查询与报文详情查看
        </div>
      </div>

      <el-form :model="queryForm" label-width="78px" label-position="left">
        <div class="grid grid-cols-4 gap-x-[12px] gap-y-[8px] max-[1600px]:grid-cols-3 max-[1200px]:grid-cols-2">
          <el-form-item label="关键字">
            <el-input v-model="queryForm.keyword" clearable placeholder="服务编码/名称/错误信息" @keyup.enter="handleSearch" />
          </el-form-item>
          <el-form-item label="服务类型">
            <el-select v-model="queryForm.serviceType" clearable filterable placeholder="请选择">
              <el-option v-for="item in serviceTypeOptions" :key="item.value" :label="item.name" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="调用方向">
            <el-select v-model="queryForm.callDirection" clearable placeholder="请选择">
              <el-option v-for="item in directionOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="调用结果">
            <el-select v-model="queryForm.successFlag" clearable placeholder="请选择">
              <el-option v-for="item in successOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="追踪号">
            <el-input v-model="queryForm.traceId" clearable placeholder="请输入 traceId" @keyup.enter="handleSearch" />
          </el-form-item>
          <el-form-item label="患者编号">
            <el-input v-model="queryForm.patientId" clearable placeholder="请输入患者编号" @keyup.enter="handleSearch" />
          </el-form-item>
          <el-form-item label="就诊号">
            <el-input v-model="queryForm.visitNo" clearable placeholder="请输入就诊号" @keyup.enter="handleSearch" />
          </el-form-item>
          <el-form-item label="申请单号">
            <el-input v-model="queryForm.applyNo" clearable placeholder="请输入申请单号" @keyup.enter="handleSearch" />
          </el-form-item>
          <el-form-item label="报告号">
            <el-input v-model="queryForm.reportNo" clearable placeholder="请输入报告号" @keyup.enter="handleSearch" />
          </el-form-item>
          <el-form-item label="条码号">
            <el-input v-model="queryForm.barCode" clearable placeholder="请输入条码号" @keyup.enter="handleSearch" />
          </el-form-item>
          <el-form-item label="请求时间" class="col-span-2 max-[1200px]:col-span-1">
            <el-date-picker
              v-model="requestDateRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              class="w-full"
            />
          </el-form-item>
        </div>

        <div class="mt-[8px] flex justify-end gap-[8px]">
          <el-button @click="handleReset">重置</el-button>
          <el-button type="primary" @click="handleSearch">查询</el-button>
        </div>
      </el-form>
    </div>

    <div class="flex-1 overflow-hidden rounded-[12px] bg-white px-[16px] py-[14px] shadow-[0_6px_24px_rgba(15,23,42,0.06)]">
      <div class="mb-[12px] flex items-center justify-between gap-[12px]">
        <div class="flex items-center gap-[8px] text-[14px] text-[#374151]">
          <span class="inline-block h-[10px] w-[10px] rounded-full bg-[#2563eb]"></span>
          <span class="font-[600]">日志摘要列表</span>
          <span class="text-[#9ca3af]">共 {{ total }} 条</span>
        </div>
      </div>

      <div class="flex h-[calc(100%-52px)] flex-col">
        <el-table v-loading="loading" :data="tableList" border class="flex-1" height="100%">
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column prop="requestTime" label="请求时间" min-width="168" show-overflow-tooltip />
          <el-table-column prop="responseTime" label="响应时间" min-width="168" show-overflow-tooltip />
          <el-table-column prop="costMs" label="耗时(ms)" min-width="96" align="center" />
          <el-table-column prop="serviceType" label="服务类型" min-width="140" show-overflow-tooltip />
          <el-table-column prop="serviceCode" label="服务编码" min-width="150" show-overflow-tooltip />
          <el-table-column prop="serviceName" label="服务名称" min-width="180" show-overflow-tooltip />
          <el-table-column prop="callDirection" label="方向" min-width="90" align="center">
            <template #default="{ row }">
              <el-tag effect="plain" :type="row.callDirection == 'INBOUND' ? 'success' : 'warning'">
                {{ getDirectionLabel(row.callDirection) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="successFlag" label="结果" min-width="90" align="center">
            <template #default="{ row }">
              <el-tag effect="plain" :type="row.successFlag == 1 ? 'success' : 'danger'">
                {{ getSuccessLabel(row.successFlag) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="traceId" label="追踪号" min-width="220" show-overflow-tooltip />
          <el-table-column prop="patientName" label="患者姓名" min-width="110" show-overflow-tooltip />
          <el-table-column prop="patientId" label="患者编号" min-width="120" show-overflow-tooltip />
          <el-table-column prop="visitNo" label="就诊号" min-width="120" show-overflow-tooltip />
          <el-table-column prop="applyNos" label="申请单号" min-width="180" show-overflow-tooltip />
          <el-table-column prop="reportNos" label="报告号" min-width="180" show-overflow-tooltip />
          <el-table-column prop="barCodes" label="条码号" min-width="180" show-overflow-tooltip />
          <el-table-column prop="errorCode" label="错误码" min-width="120" show-overflow-tooltip />
          <el-table-column prop="errorMsg" label="错误信息" min-width="220" show-overflow-tooltip />
          <el-table-column label="操作" width="88" align="center" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="handleOpenDetail(row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>

        <Pagination class="px-[8px]" :total="total" :page="queryForm.pageNum" :size="queryForm.pageSize" @onChange="handlePageChange" />
      </div>
    </div>

    <el-drawer v-model="detailVisible" title="日志详情" size="58%" destroy-on-close>
      <div v-loading="detailLoading" class="flex h-full flex-col gap-[12px]">
        <div class="rounded-[12px] border border-[#e5e7eb] bg-[#f9fafb] p-[14px]">
          <div class="mb-[10px] text-[14px] font-[600] text-[#1f2937]">日志元信息</div>
          <div class="grid grid-cols-2 gap-x-[18px] gap-y-[10px] text-[13px] leading-[20px] text-[#374151] max-[1200px]:grid-cols-1">
            <div><span class="detail-label">服务类型：</span>{{ detailData.log?.serviceType || "-" }}</div>
            <div><span class="detail-label">服务编码：</span>{{ detailData.log?.serviceCode || "-" }}</div>
            <div><span class="detail-label">服务名称：</span>{{ detailData.log?.serviceName || "-" }}</div>
            <div><span class="detail-label">调用方向：</span>{{ getDirectionLabel(detailData.log?.callDirection) }}</div>
            <div><span class="detail-label">调用结果：</span>{{ getSuccessLabel(detailData.log?.successFlag) }}</div>
            <div><span class="detail-label">追踪号：</span>{{ detailData.log?.traceId || "-" }}</div>
            <div><span class="detail-label">请求时间：</span>{{ detailData.log?.requestTime || "-" }}</div>
            <div><span class="detail-label">响应时间：</span>{{ detailData.log?.responseTime || "-" }}</div>
            <div><span class="detail-label">耗时：</span>{{ detailData.log?.costMs || 0 }} ms</div>
            <div><span class="detail-label">请求大小：</span>{{ detailData.log?.requestSize || 0 }}</div>
            <div><span class="detail-label">响应大小：</span>{{ detailData.log?.responseSize || 0 }}</div>
            <div><span class="detail-label">目标地址：</span>{{ detailData.log?.targetUrl || "-" }}</div>
            <div><span class="detail-label">患者姓名：</span>{{ detailData.log?.patientName || "-" }}</div>
            <div><span class="detail-label">患者编号：</span>{{ detailData.log?.patientId || "-" }}</div>
            <div><span class="detail-label">就诊号：</span>{{ detailData.log?.visitNo || "-" }}</div>
            <div><span class="detail-label">申请单号：</span>{{ detailData.log?.applyNos || "-" }}</div>
            <div><span class="detail-label">报告号：</span>{{ detailData.log?.reportNos || "-" }}</div>
            <div><span class="detail-label">条码号：</span>{{ detailData.log?.barCodes || "-" }}</div>
            <div class="col-span-2 max-[1200px]:col-span-1">
              <span class="detail-label">错误信息：</span>{{ detailData.log?.errorCode || "-" }} {{ detailData.log?.errorMsg || "" }}
            </div>
          </div>
        </div>

        <div class="flex-1 overflow-hidden rounded-[12px] border border-[#e5e7eb] bg-white p-[14px]">
          <el-tabs v-model="activeTab" class="h-full detail-tabs">
            <el-tab-pane label="请求报文" name="request">
              <div class="detail-content">{{ detailData.requestContent || detailData.log?.requestBody || "-" }}</div>
            </el-tab-pane>
            <el-tab-pane label="响应报文" name="response">
              <div class="detail-content">{{ detailData.responseContent || detailData.log?.responseBody || "-" }}</div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import Pagination from "@/components/pagination/index.vue";
import { getEsbLogDetail, getEsbLogServiceTypeList, getEsbLogSummaryPage } from "@/api/server/xtsz/jcsjsz/xxcx.js";

const createQueryForm = () => {
  return {
    pageNum: 1,
    pageSize: 20,
    keyword: "",
    serviceType: "",
    callDirection: "",
    successFlag: "",
    traceId: "",
    patientId: "",
    visitNo: "",
    applyNo: "",
    reportNo: "",
    barCode: "",
    requestDateStart: "",
    requestDateEnd: ""
  };
};

const queryForm = ref(createQueryForm());
const requestDateRange = ref([]);
const serviceTypeOptions = ref([]);
const tableList = ref([]);
const total = ref(0);
const loading = ref(false);
const detailVisible = ref(false);
const detailLoading = ref(false);
const activeTab = ref("request");
const detailData = ref({
  log: {},
  requestContent: "",
  responseContent: ""
});

const directionOptions = [
  { label: "入站", value: "INBOUND" },
  { label: "出站", value: "OUTBOUND" }
];

const successOptions = [
  { label: "成功", value: 1 },
  { label: "失败", value: 0 }
];

// 计算说明：方向枚举统一在前端转换展示文案
const getDirectionLabel = (value) => {
  if (value == "INBOUND") return "入站";
  if (value == "OUTBOUND") return "出站";
  return "-";
};

// 计算说明：调用结果统一在前端转换展示文案
const getSuccessLabel = (value) => {
  if (value == 1 || value == "1") return "成功";
  if (value == 0 || value == "0") return "失败";
  return "-";
};

// 函数说明：组装分页查询参数，时间范围拆分成开始和结束时间
const getQueryParams = () => {
  const params = {
    ...queryForm.value
  };
  params.requestDateStart = requestDateRange.value?.[0] || "";
  params.requestDateEnd = requestDateRange.value?.[1] || "";
  return params;
};

// 函数说明：查询 serviceType 下拉枚举
const fetchServiceTypeOptions = async () => {
  const res = await getEsbLogServiceTypeList();
  if (res.code == 200 || res.code == 0) {
    serviceTypeOptions.value = res.data || [];
  }
};

// 函数说明：查询摘要列表
const fetchTableList = async () => {
  loading.value = true;
  try {
    const res = await getEsbLogSummaryPage(getQueryParams());
    if (res.code == 200 || res.code == 0) {
      tableList.value = res.data?.records || [];
      total.value = res.data?.total || 0;
      queryForm.value.pageNum = Number(res.data?.current || queryForm.value.pageNum);
      queryForm.value.pageSize = Number(res.data?.size || queryForm.value.pageSize);
    }
  } finally {
    loading.value = false;
  }
};

// 函数说明：点击查询后重置到第一页并刷新列表
const handleSearch = () => {
  queryForm.value.pageNum = 1;
  fetchTableList();
};

// 函数说明：重置全部查询条件并刷新列表
const handleReset = () => {
  queryForm.value = createQueryForm();
  requestDateRange.value = [];
  fetchTableList();
};

// 函数说明：分页变化后刷新当前列表
const handlePageChange = ({ page, size }) => {
  queryForm.value.pageNum = page;
  queryForm.value.pageSize = size;
  fetchTableList();
};

// 函数说明：打开详情抽屉时按日志 ID 查询完整报文
const handleOpenDetail = async (row) => {
  detailVisible.value = true;
  detailLoading.value = true;
  activeTab.value = "request";
  detailData.value = {
    log: {},
    requestContent: "",
    responseContent: ""
  };
  try {
    const res = await getEsbLogDetail({ id: row.id });
    if (res.code == 200 || res.code == 0) {
      detailData.value = res.data || {
        log: {},
        requestContent: "",
        responseContent: ""
      };
    }
  } finally {
    detailLoading.value = false;
  }
};

onMounted(async () => {
  await fetchServiceTypeOptions();
  await fetchTableList();
});
</script>

<style scoped lang="scss">
.detail-label {
  color: #6b7280;
}

.detail-content {
  height: calc(100vh - 360px);
  overflow: auto;
  border-radius: 10px;
  background: #0f172a;
  padding: 14px;
  color: #e2e8f0;
  font-size: 12px;
  line-height: 20px;
  white-space: pre-wrap;
  word-break: break-all;
}

:deep(.detail-tabs .el-tabs__content) {
  height: calc(100% - 55px);
}

:deep(.detail-tabs .el-tab-pane) {
  height: 100%;
}
</style>
