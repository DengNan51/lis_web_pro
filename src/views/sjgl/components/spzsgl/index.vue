<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import dayjs from "dayjs";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import CertificateDialog from "./CertificateDialog.vue";

const dialogRef = ref();
const keyword = ref("");
const certificateType = ref("");
const status = ref("");
const page = ref(1);
const pageSize = ref(20);
const previewVisible = ref(false);
const previewUrl = ref("");
const previewName = ref("");
const previewIsImage = ref(false);
const certificateTypes = ["注册证", "备案凭证"];
const statuses = ["有效", "临期", "过期"];
const statusTypes = { 有效: "success", 临期: "warning", 过期: "danger" };

// 原型仅提供三个状态示例，证书字段和扫描件保持空白，不生成虚构内容。
const certificates = ref([
  { id: "1", productName: "", certificateCode: "", certificateType: "", registrationNo: "", manufacturer: "", expiryDate: "", status: "有效" },
  { id: "2", productName: "", certificateCode: "", certificateType: "", registrationNo: "", manufacturer: "", expiryDate: "", status: "临期" },
  { id: "3", productName: "", certificateCode: "", certificateType: "", registrationNo: "", manufacturer: "", expiryDate: "", status: "过期" }
]);
const columns = [
  { prop: "productName", label: "商品名称", minWidth: 240 },
  { prop: "certificateCode", label: "证书编号", minWidth: 150 },
  { prop: "certificateType", label: "证书类型", minWidth: 110 },
  { prop: "registrationNo", label: "证号", minWidth: 180 },
  { prop: "manufacturer", label: "厂家", minWidth: 180 },
  { prop: "expiryDate", label: "有效期", minWidth: 120 },
  { prop: "status", label: "状态", width: 90, align: "center" },
  { prop: "scanFile", label: "扫描件", minWidth: 180 },
  { prop: "operation", label: "操作", width: 180, fixed: "right", align: "center" }
];

// 预警统计覆盖全部台账，不受当前搜索条件影响。
const warningCount = computed(() => certificates.value.filter((item) => item.status == "临期").length);

// 联合商品名称、证书编号、证号及类型、状态筛选台账。
const filteredRows = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  return certificates.value.filter((item) => (!certificateType.value || item.certificateType == certificateType.value)
    && (!status.value || item.status == status.value)
    && (!text || [item.productName, item.certificateCode, item.registrationNo].join(" ").toLowerCase().includes(text)));
});

// 对筛选结果进行本地分页。
const pageRows = computed(() => filteredRows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));

// 搜索或筛选变化后回到第一页。
const resetPage = () => {
  page.value = 1;
};

// 同步通用分页组件状态。
const changePage = ({ page: nextPage, size }) => {
  page.value = nextPage;
  pageSize.value = size;
};

// 有效期按自然日计算，当天及未来90天内为临期，早于当天为过期。
const getCertificateStatus = (expiryDate) => {
  if (!expiryDate) return "";
  const days = dayjs(expiryDate).startOf("day").diff(dayjs().startOf("day"), "day");
  if (days < 0) return "过期";
  return days <= 90 ? "临期" : "有效";
};

// 新建或更新仅修改页面内的台账数据和有效期状态。
const saveCertificate = (form) => {
  const row = { ...form, status: getCertificateStatus(form.expiryDate) };
  if (row.id) {
    const index = certificates.value.findIndex((item) => item.id == row.id);
    certificates.value[index] = row;
  } else {
    certificates.value.push({ ...row, id: crypto.randomUUID() });
  }
  page.value = 1;
  ElMessage.success("保存成功");
};

// 为本地扫描件创建预览地址，图片与PDF分别使用对应的浏览器展示方式。
const viewScan = (row) => {
  previewUrl.value = URL.createObjectURL(row.scanFile);
  previewName.value = row.scanFile.name;
  previewIsImage.value = row.scanFile.type.startsWith("image/");
  previewVisible.value = true;
};

// 预览关闭或组件销毁时释放对象地址。
const clearPreview = () => {
  if (!previewUrl.value) return;
  URL.revokeObjectURL(previewUrl.value);
  previewUrl.value = "";
};

// 下载已选择的本地扫描件，下载启动后释放临时地址。
const downloadScan = (row) => {
  const url = URL.createObjectURL(row.scanFile);
  const link = document.createElement("a");
  link.href = url;
  link.download = row.scanFile.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

onBeforeUnmount(clearPreview);
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] bg-white">
    <div class="flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb]">
      <div class="flex items-center gap-[16px]">
        <span class="text-[14px] font-bold text-[#303133]">商品证书管理</span>
        <span class="text-[13px] text-[#909399]">医疗器械注册证 / 备案凭证台账</span>
      </div>
      <el-button type="primary" @click="dialogRef.open()">新建证书</el-button>
    </div>

    <div class="px-[16px]">
      <el-alert :title="`将于 90 天内到期的注册证/备案凭证：${warningCount} 条`" type="warning" show-icon :closable="false" />
    </div>
    <div class="flex items-center flex-wrap gap-[12px] px-[16px]">
      <el-input v-model="keyword" placeholder="请输入商品名称/证书编号/证号" clearable class="!w-[260px]" @input="resetPage" @clear="resetPage" />
      <span class="text-[14px] text-[#303133]">证书类型</span>
      <el-select v-model="certificateType" class="!w-[150px]" @change="resetPage">
        <el-option label="全部" value="" />
        <el-option v-for="item in certificateTypes" :key="item" :label="item" :value="item" />
      </el-select>
      <span class="text-[14px] text-[#303133]">状态</span>
      <el-select v-model="status" class="!w-[120px]" @change="resetPage">
        <el-option label="全部" value="" />
        <el-option v-for="item in statuses" :key="item" :label="item" :value="item" />
      </el-select>
    </div>

    <div class="flex-1 min-h-0 px-[16px]">
      <ShowTable :columns="columns" :data="pageRows" :index-type="false" :pagination-is-show="false" row-key="id">
        <template #status="{ row }">
          <el-tag v-if="row.status" :type="statusTypes[row.status]" effect="light" size="small">{{ row.status }}</el-tag>
        </template>
        <template #scanFile="{ row }">
          <el-button v-if="row.scanFile" link type="primary" class="max-w-full" @click="viewScan(row)"><span class="truncate">{{ row.scanFile.name }}</span></el-button>
        </template>
        <template #operation="{ row }">
          <div class="flex items-center justify-center gap-[12px]">
            <el-button link type="primary" size="small" @click="dialogRef.open(row)">更新</el-button>
            <el-button link type="primary" size="small" :disabled="!row.scanFile" @click="downloadScan(row)">下载</el-button>
            <el-button link type="primary" size="small" :disabled="!row.scanFile" @click="viewScan(row)">查看</el-button>
          </div>
        </template>
      </ShowTable>
    </div>
    <Pagination :total="filteredRows.length" :page="page" :size="pageSize" @onChange="changePage" />
    <CertificateDialog ref="dialogRef" @save="saveCertificate" />

    <el-dialog v-model="previewVisible" :title="previewName" width="900px" append-to-body destroy-on-close @closed="clearPreview">
      <div class="h-[65vh] overflow-auto">
        <img v-if="previewIsImage" :src="previewUrl" :alt="previewName" class="max-w-full mx-auto" />
        <iframe v-else :src="previewUrl" :title="previewName" class="w-full h-full border-0"></iframe>
      </div>
    </el-dialog>
  </div>
</template>
