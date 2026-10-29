<script setup>
import { onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import CertificateDialog from "./CertificateDialog.vue";
import { getCertificatePage, getCertificateWarningCount, getReagentEnums, getScanFileUrl } from "@/api/server/sjgl/reagentBaseData";

const dialogRef = ref();
const keyword = ref("");
const certificateType = ref("");
const status = ref("");
const page = ref(1);
const pageSize = ref(20);
const rows = ref([]);
const total = ref(0);
const loading = ref(false);
const warningCount = ref(0);
const certificateTypeOptions = ref([]);
const statusOptions = ref([]);
const previewVisible = ref(false);
const previewUrl = ref("");
const previewName = ref("");
const previewIsImage = ref(false);
// 状态编码：1-有效，2-临期，3-过期
const statusTypes = { 1: "success", 2: "warning", 3: "danger" };
let searchTimer = null;

const columns = [
  { prop: "productName", label: "商品名称", minWidth: 240 },
  { prop: "certificateCode", label: "证书编号", minWidth: 150 },
  { prop: "certificateTypeName", label: "证书类型", minWidth: 110 },
  { prop: "registrationNo", label: "证号", minWidth: 180 },
  { prop: "manufacturer", label: "厂家", minWidth: 180 },
  { prop: "expiryDate", label: "有效期", minWidth: 120 },
  { prop: "status", label: "状态", width: 90, align: "center" },
  { prop: "scanFile", label: "扫描件", minWidth: 180 },
  { prop: "operation", label: "操作", width: 180, fixed: "right", align: "center" }
];

// 预警统计覆盖全部台账，不受当前搜索条件影响。
const loadWarningCount = async () => {
  const res = await getCertificateWarningCount();
  warningCount.value = res.data || 0;
};

// 联合商品名称、证书编号、证号及类型、状态查询台账，状态由后端按有效期计算。
const loadPage = async () => {
  loading.value = true;
  try {
    const res = await getCertificatePage({ pageNum: page.value, pageSize: pageSize.value, keyword: keyword.value.trim(), certificateType: certificateType.value, status: status.value });
    rows.value = res.data?.records || [];
    total.value = res.data?.total || 0;
  } finally {
    loading.value = false;
  }
};

// 筛选条件变化后回到第一页。
const resetPage = () => {
  page.value = 1;
  loadPage();
};

// 搜索输入防抖。
const search = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(resetPage, 300);
};

// 同步通用分页组件状态。
const changePage = ({ page: nextPage, size }) => {
  page.value = nextPage;
  pageSize.value = size;
  loadPage();
};

// 保存后刷新列表和预警数量。
const afterSave = () => {
  page.value = 1;
  loadPage();
  loadWarningCount();
};

// 扫描件存放在 MinIO，查看时获取临时地址；图片直接展示，PDF 用浏览器内嵌预览。
const viewScan = async (row) => {
  const res = await getScanFileUrl(row.scanFileName);
  previewUrl.value = res.data;
  previewName.value = row.scanFileOriginalName || row.scanFileName;
  previewIsImage.value = /\.(png|jpe?g|gif|bmp|webp)$/i.test(previewName.value);
  previewVisible.value = true;
};

// 下载扫描件：临时地址跨域时浏览器不认 download 属性，统一在新窗口打开。
const downloadScan = async (row) => {
  const res = await getScanFileUrl(row.scanFileName);
  window.open(res.data, "_blank");
};

onMounted(async () => {
  const enums = await getReagentEnums();
  certificateTypeOptions.value = enums.ReagentCertificateTypeEnum;
  statusOptions.value = enums.ReagentCertificateStatusEnum;
  loadWarningCount();
  loadPage();
});
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] bg-white">
    <!-- 基础数据页标题栏统一高度、间距和文字行高。 -->
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="flex items-center gap-[16px]">
        <span class="text-[14px] font-bold text-[#303133]">商品证书管理</span>
        <!--<span class="text-[13px] text-[#909399]">医疗器械注册证 / 备案凭证台账</span>-->
      </div>
      <el-button type="primary" @click="dialogRef.open()">新建证书</el-button>
    </div>

    <div class="px-[16px]">
      <el-alert :title="`将于 90 天内到期的注册证/备案凭证：${warningCount} 条`" type="warning" show-icon :closable="false" />
    </div>
    <div class="flex items-center flex-wrap gap-[12px] px-[16px]">
      <el-input v-model="keyword" placeholder="请输入商品名称/证书编号/证号" clearable class="!w-[260px]" @input="search" @clear="search" />
      <span class="text-[14px] text-[#303133]">证书类型</span>
      <el-select v-model="certificateType" class="!w-[150px]" @change="resetPage">
        <el-option label="全部" value="" />
        <el-option v-for="item in certificateTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <span class="text-[14px] text-[#303133]">状态</span>
      <el-select v-model="status" class="!w-[120px]" @change="resetPage">
        <el-option label="全部" value="" />
        <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </div>

    <div class="flex-1 min-h-0 px-[16px]" v-loading="loading">
      <ShowTable :columns="columns" :data="rows" :index-type="false" :pagination-is-show="false" row-key="id">
        <template #status="{ row }">
          <el-tag v-if="row.status" :type="statusTypes[row.status]" effect="light" size="small">{{ row.statusName }}</el-tag>
        </template>
        <template #scanFile="{ row }">
          <el-button v-if="row.scanFileName" link type="primary" class="max-w-full" @click="viewScan(row)"><span class="truncate">{{ row.scanFileOriginalName || row.scanFileName }}</span></el-button>
        </template>
        <template #operation="{ row }">
          <div class="flex items-center justify-center gap-[12px]">
            <el-button link type="primary" size="small" @click="dialogRef.open(row)">更新</el-button>
            <el-button link type="primary" size="small" :disabled="!row.scanFileName" @click="downloadScan(row)">下载</el-button>
            <el-button link type="primary" size="small" :disabled="!row.scanFileName" @click="viewScan(row)">查看</el-button>
          </div>
        </template>
      </ShowTable>
    </div>
    <Pagination :total="total" :page="page" :size="pageSize" @onChange="changePage" />
    <CertificateDialog ref="dialogRef" :certificate-type-options="certificateTypeOptions" @saved="afterSave" />

    <el-dialog v-model="previewVisible" :title="previewName" width="900px" append-to-body destroy-on-close>
      <div class="h-[65vh] overflow-auto">
        <img v-if="previewIsImage" :src="previewUrl" :alt="previewName" class="max-w-full mx-auto" />
        <iframe v-else :src="previewUrl" :title="previewName" class="w-full h-full border-0"></iframe>
      </div>
    </el-dialog>
  </div>
</template>
