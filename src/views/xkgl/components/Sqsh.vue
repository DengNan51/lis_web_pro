<template>
  <div class="h-full w-full sqsh-page flex flex-col">
    <!-- ========== 顶部：按钮 + 查询筛选 同一行左右布局 ========== -->
    <div class="top-btn-group flex items-start">
      <!-- 左侧：操作按钮 -->
      <div class="btn-left flex items-center flex-wrap flex-shrink-0">
        <el-button type="primary" @click="handleAuditPass">审核通过</el-button>
        <el-button type="danger" plain @click="handleAuditReject">申请驳回</el-button>
        <el-button type="danger" plain @click="handleCancelAudit">取消审核</el-button>
        <el-button @click="handleViewApply">查看申请</el-button>
        <el-button @click="handleRefresh">刷新</el-button>
        <el-button :loading="syncLoading" @click="handleSync">同步</el-button>

        <!-- 右侧统计信息，放在按钮组后面 -->
        <div class="statistics-info flex items-center gap-3 text-sm text-gray-600 flex-shrink-0">
          <div class="medium">
            本次申请：
            <el-tooltip :content="statistics.applyTotal" placement="top">
              <span class="text-blue-600 font-medium cursor-pointer">{{ applyTotalPreview }}</span>
            </el-tooltip>
            <span class="stock-label">
              库存量：
              <el-tooltip :content="statistics.stockCurrent" placement="top">
                <span class="text-blue-600 font-medium cursor-pointer">{{ stockCurrentPreview }}</span>
              </el-tooltip>
            </span>
          </div>
        </div>
      </div>

      <!-- 右侧：查询筛选表单，和按钮同一行 -->
      <div class="search-right ml-auto">
        <el-form :model="queryForm" inline size="default">
          <el-form-item>
            <el-checkbox v-model="queryForm.isUrgent" :true-value="1" :false-value="null" @change="handleSearch">紧急</el-checkbox>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="queryForm.status" placeholder="全部" clearable style="width: 100px" @change="handleSearch">
              <el-option label="全部" value="" />
              <el-option label="已审核" value="1" />
              <el-option label="未审核" value="0" />
              <el-option label="驳回" value="2" />
              <el-option label="取消审核" value="3" />
              <el-option label="已作废" value="4" />
            </el-select>
          </el-form-item>

          <el-form-item label="申请时间">
            <el-date-picker
              v-model="queryForm.dateRange"
              type="daterange"
              range-separator=" - "
              start-placeholder="开始"
              end-placeholder="结束"
              format="YYYY/MM/DD"
              value-format="YYYY/MM/DD"
              style="width: 250px"
              :default-value="defaultDateRange"
              @change="handleSearch"
            />
          </el-form-item>

          <el-form-item>
            <el-input
              v-model="queryForm.keyword"
              placeholder="请输入姓名/住院号/申请单号"
              clearable
              style="width: 260px"
              @keyup.enter="handleSearch"
              @clear="handleReset"
            >
              <template #suffix>
                <el-icon class="search-icon" @click="handleSearch"><Search /></el-icon>
              </template>
            </el-input>
          </el-form-item>
        </el-form>
      </div>
    </div>

    <!-- ========== 主表格（新增列 + 水平滚动） ========== -->
    <div class="main-table-wrap flex-1 flex flex-col">
      <!-- 表格区域：统一使用 ShowTable 默认样式 -->
      <div class="table-scroll-wrapper flex-1 overflow-hidden" v-loading="loading">
        <ShowTable
          ref="mainTableRef"
          :columns="mainColumns"
          :data="tableData"
          :pagination-is-show="false"
          :index-type="false"
          :is-show-selection="true"
          :selection-width="40"
          :highlight-current-row="true"
          :is-loading="false"
          @handleSelectionChange="handleSelectionChange"
          @handleCurrentChange="handleCurrentChange"
        >
          <template #statusText="{ row }">
            <el-tag :type="row.statusTag" size="small" class="figma-status-tag" effect="light">{{ row.statusText }}</el-tag>
          </template>
          <template #applyType="{ row }">
            <span :style="{ color: row.applyType === '紧急' ? '#F56C6C' : '' }">{{ row.applyType }}</span>
          </template>
          <template #rhDName="{ row }">
            <span :style="{ color: row.rhDName == '阴性' ? '#F56C6C' : '' }">{{ row.rhDName }}</span>
          </template>
        </ShowTable>
      </div>

      <!-- 分页 -->
      <div class="pagination-wrap flex items-center justify-between pt-3">
        <span class="text-gray-500 text-sm">共 {{ page.total }} 项数据</span>
        <el-pagination
          v-model:current-page="page.pageNum"
          v-model:page-size="page.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="page.total"
          layout="sizes, prev, pager, next, jumper"
          @size-change="handlePageSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </div>

    <!-- ========== Tab切换：项目明细 / 历史申请明细 ========== -->
    <div class="bottom-tabs-wrap">
      <el-tabs v-model="activeTab" class="bottom-tabs" @tab-change="handleTabChange">
        <el-tab-pane label="项目明细" name="item" />
        <el-tab-pane label="历史申请明细" name="history" />
      </el-tabs>

      <!-- Tab内表格：统一使用 ShowTable 默认样式 -->
      <div class="tab-table-wrap" v-loading="tabLoading">
        <div class="tab-table-inner">
          <ShowTable
            :columns="activeTab == 'history' ? historyColumns : tabColumns"
            :data="tabTableData"
            :pagination-is-show="false"
            :index-type="false"
            :is-loading="false"
          />
        </div>
      </div>
    </div>
  </div>

  <!-- 查看申请由共用弹窗查询完整申请及明细。 -->
  <SqshApplyDialog ref="applyDialogRef" />

  <!-- ========== 申请驳回弹窗 ========== -->
  <el-dialog v-model="rejectDialogVisible" width="700px" top="26vh" :close-on-click-modal="false" destroy-on-close>
    <template #header>
      <div class="reject-dialog-header">
        <el-icon class="reject-dialog-icon" :size="18" color="#E6A23C"><WarningFilled /></el-icon>
        <span>申请驳回</span>
      </div>
    </template>
    <el-form label-position="top">
      <el-form-item label="驳回原因">
        <el-select v-model="rejectReason" placeholder="请选择驳回原因" filterable style="width: 100%">
          <el-option v-for="item in dicts.blood_apply_reject_reason" :key="item.value" :label="item.name" :value="item.name" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="rejectDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="confirmReject">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Refresh, Search, WarningFilled } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import SqshApplyDialog from "./SqshApplyDialog.vue";
import { useDicts } from "@/hooks/useDicts";
import {
  getBloodApplyPage,
  pullBloodApply,
  getBloodApplyDetail,
  auditBloodApply,
  rejectBloodApply,
  cancelBloodApply,
  getBloodApplyHistory
} from "@/api/server/xkgl/bloodApply";

// ============================================================
//  1. 状态定义
// ============================================================
const loading = ref(false);
const syncLoading = ref(false);
const tabLoading = ref(false);
const activeTab = ref("item");
const multipleSelection = ref([]);
const selectedRow = ref(null);
const mainTableRef = ref(null);
const applyDialogRef = ref(null);
const rejectDialogVisible = ref(false);
const rejectReason = ref("");
// 驳回原因取业务字典「申请驳回原因」，提交时传字典项名称
const { dicts } = useDicts(["blood_apply_reject_reason"]);

const queryForm = reactive({
  status: "",
  dateRange: [],
  keyword: "",
  isUrgent: null
});

const page = reactive({
  pageNum: 1,
  pageSize: 20,
  total: 0
});

// ============================================================
//  2. 统计信息
// ============================================================
const statistics = reactive({
  applyTotal: "",
  stockCurrent: "",
  stockTotal: "",
  isLargeAmount: false
});

// 顶部本次申请常显前两项，超过两项追加省略号，完整内容保留给悬浮提示。
const applyTotalPreview = computed(() => {
  const items = statistics.applyTotal.split(" / ");
  return items.slice(0, 2).join(" / ") + (items.length > 2 ? "..." : "");
});

// 顶部库存量常显前两项，超过两项追加省略号，完整内容保留给悬浮提示。
const stockCurrentPreview = computed(() => {
  const items = statistics.stockCurrent.split(" / ");
  return items.slice(0, 2).join(" / ") + (items.length > 2 ? "..." : "");
});

// ============================================================
//  3. 默认日期范围
// ============================================================
const getDefaultDateRange = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
  const end = now;
  const format = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}/${month}/${day}`;
  };
  return [format(start), format(end)];
};

const defaultDateRange = ref(getDefaultDateRange());
queryForm.dateRange = getDefaultDateRange();

// ============================================================
//  4. 表格数据
// ============================================================
const tableData = ref([]);
const tabTableData = ref([]);
const tabRequestId = ref(0);

// 主表格列配置：血型、抗筛和拟用血时间直接绑定列表接口字段
const mainColumns = [
  { prop: "seq", label: "序号", width: 50, align: "center", fixed: "left" },
  { prop: "statusText", label: "状态", width: 86, align: "center", fixed: "left" },
  { prop: "name", label: "姓名", width: 153, fixed: "left" },
  { prop: "sex", label: "性别", width: 72, align: "center" },
  { prop: "age", label: "年龄", width: 64, align: "center" },
  { prop: "applyType", label: "申请类型", width: 90, align: "center" },
  { prop: "bloodName", label: "血液名称", minWidth: 357 },
  { prop: "aboName", label: "ABO血型", width: 90, align: "center" },
  { prop: "rhDName", label: "RhD血型", width: 83, align: "center" },
  { prop: "antibodyScreenFlagName", label: "抗筛", width: 115, align: "center" },
  { prop: "massiveTransfusionFlagName", label: "是否大量用血", width: 163, align: "center" },
  { prop: "plannedTransfusionTime", label: "拟用血时间", width: 180 },
  { prop: "applyUser", label: "申请医生", width: 132 },
  { prop: "applyDept", label: "申请科室", width: 143 },
  { prop: "inhospitalNo", label: "住院号", width: 175 },
  { prop: "applyNo", label: "申请单号", width: 175 },
  { prop: "transfusionPurpose", label: "输血目的", width: 175 },
  { prop: "clinicalDiagnosisName", label: "临床诊断", width: 175 },
  { prop: "applyTime", label: "申请时间", width: 180 },
  { prop: "auditTime", label: "审核时间", width: 180 },
  { prop: "retrieveTime", label: "驳回时间", width: 180 },
  { prop: "rejectReason", label: "驳回原因", width: 175 }
];

// 底部 Tab 表格列配置
const tabColumns = [
  { prop: "applyTime", label: "申请时间", minWidth: 130 },
  { prop: "bloodProductName", label: "血液品种", minWidth: 160 },
  { prop: "applyABO", label: "申请ABO", minWidth: 90, align: "center" },
  { prop: "applyRh", label: "申请Rh", minWidth: 90, align: "center" },
  { prop: "applyCount", label: "申请量", minWidth: 90, align: "center" },
  { prop: "unit", label: "单位", minWidth: 80, align: "center" },
  { prop: "applyNo", label: "申请单号", minWidth: 140 },
  { prop: "auditTime", label: "审核时间", minWidth: 130 }
];

// 历史申请明细直接使用 history 接口字段。
const historyColumns = [
  { prop: "applyTime", label: "申请时间", minWidth: 130 },
  { prop: "bloodProduct", label: "血液品种", minWidth: 160 },
  { prop: "aboType", label: "申请ABO", minWidth: 90, align: "center" },
  { prop: "rhType", label: "申请Rh", minWidth: 90, align: "center" },
  { prop: "applyAmount", label: "申请量", minWidth: 90, align: "center" },
  { prop: "unit", label: "单位", minWidth: 80, align: "center" },
  { prop: "applyNo", label: "申请单号", minWidth: 140 },
  { prop: "auditTime", label: "审核时间", minWidth: 130 }
];

// 状态映射（接口 auditStatus -> 前端 tag 类型）
const statusMap = {
  0: { text: "未审核", tag: "warning" },
  1: { text: "已审核", tag: "success" },
  2: { text: "驳回", tag: "danger" },
  3: { text: "取消审核", tag: "warning" },
  4: { text: "已作废", tag: "info" }
};

// 把后端混在一起的血液品种字符串解析为 { name, amount, unit }
const parseBloodProductName = (name) => {
  if (!name) return { name: "", amount: "", unit: "" };
  const str = String(name).trim();
  const match = str.match(/^(.*?)\s+(\d+(?:\.\d+)?)\s*([A-Za-z]+)$/);
  if (match) {
    return { name: match[1].trim(), amount: match[2], unit: match[3] };
  }
  return { name: str, amount: "", unit: "" };
};

// 将 detailList 拼接为血液名称（用 / 分隔）
const formatBloodName = (row) => {
  const list = row.detailList || [];
  return (
    list
      .map((d) => {
        const parsed = parseBloodProductName(d.bloodProductName);
        const amount = d.applyAmount || parsed.amount;
        const unit = d.unit || parsed.unit;
        // return `${parsed.name || ''} ${d.aboType || ''}${d.rhType || ''} ${amount || ''}${unit || ''}`.trim()
        return `${parsed.name || ""} ${amount || ""}${unit || ""}`.trim();
      })
      .join(" / ") ||
    row.bloodName ||
    ""
  );
};

// 顶部申请量保留数值 0，单位为空时也正常展示
const formatApplyAmount = (row) => {
  const list = row.detailList || [];
  return list
    .filter((d) => Number.isFinite(d.applyAmount))
    .map((d) => d.unit ? `${d.applyAmount}${d.unit}` : `${d.applyAmount}`)
    .join(" / ");
};

// 顶部库存量为 0 或空时显示无库存，其余展示库存量和单位
const formatInventory = (row) => {
  const list = row.detailList || [];
  return list
    .map((d) => {
      if (!d.inventoryTotalVolume) return "无库存";
      return d.inventoryUnitName ? `${d.inventoryTotalVolume}${d.inventoryUnitName}` : `${d.inventoryTotalVolume}`;
    })
    .join(" / ");
};

// 获取主列表数据
const getList = async () => {
  loading.value = true;
  try {
    const params = {
      pageNum: page.pageNum,
      pageSize: page.pageSize,
      keyword: queryForm.keyword || undefined,
      isUrgent: queryForm.isUrgent == 1 ? 1 : queryForm.isUrgent == 0 ? 0 : undefined,
      auditStatus: queryForm.status !== "" ? Number(queryForm.status) : undefined,
      startTime: queryForm.dateRange && queryForm.dateRange[0] ? `${queryForm.dateRange[0].replace(/\//g, "-")} 00:00:00` : undefined,
      endTime: queryForm.dateRange && queryForm.dateRange[1] ? `${queryForm.dateRange[1].replace(/\//g, "-")} 23:59:59` : undefined
    };
    const res = await getBloodApplyPage(params);
    const records = res.data?.records || [];
    page.total = res.data?.total || 0;
    tableData.value = records.map((item, index) => {
      const status = statusMap[item.auditStatus] || { text: item.auditStatusName || "", tag: "" };
      return {
        ...item,
        seq: (page.pageNum - 1) * page.pageSize + index + 1,
        status: String(item.auditStatus),
        statusTag: status.tag,
        statusText: status.text,
        name: item.patientName,
        sex: item.genderName,
        age: item.age,
        applyType: item.applyType,
        bloodName: formatBloodName(item),
        applyUser: item.applyDoctorName,
        applyDept: item.applyDeptName,
        inhospitalNo: item.inpatientNo,
        applyNo: item.applyNo,
        transfusionPurpose: item.transfusionPurpose,
        applyTime: item.applyTime,
        auditTime: item.auditTime,
        retrieveTime: item.rejectTime,
        rejectReason: item.rejectReason,
        rejectReasonName: item.rejectReasonName
      };
    });
    if (tableData.value.length > 0) {
      // 等待表格数据更新后设置默认当前行，通过当前行事件同步统计和明细
      await nextTick();
      mainTableRef.value.elTableRef.setCurrentRow(tableData.value[0]);
    } else {
      ++tabRequestId.value;
      selectedRow.value = null;
      statistics.applyTotal = "";
      statistics.stockCurrent = "";
      tabTableData.value = [];
      tabLoading.value = false;
    }
  } catch (error) {
    console.error(error);
    ElMessage.error("加载数据失败");
  } finally {
    loading.value = false;
  }
};

// 获取 Tab 表格数据
const getTabData = async () => {
  const requestId = ++tabRequestId.value;
  if (!selectedRow.value) {
    tabTableData.value = [];
    return;
  }
  tabLoading.value = true;
  try {
    if (activeTab.value === "item") {
      const row = selectedRow.value;
      tabTableData.value = [];
      const res = await getBloodApplyDetail(row.id);
      if (requestId != tabRequestId.value) return;
      const detail = res.data;
      // 时间和申请单号取详情外层，其余列取详情明细行
      tabTableData.value = detail.detailList.map((d) => ({
        applyTime: detail.applyTime,
        bloodProductName: d.bloodProductName, // 血液品种取 LIS 血液制品名称
        applyABO: d.applyAboName,
        applyRh: d.applyRhDName,
        applyCount: d.applyAmount,
        unit: d.hisUnit,
        applyNo: detail.applyNo,
        auditTime: detail.auditTime
      }));
    } else if (activeTab.value === "history") {
      tabTableData.value = [];
      const res = await getBloodApplyHistory(selectedRow.value.inpatientNo);
      if (requestId != tabRequestId.value) return;
      tabTableData.value = res.data;
    }
  } catch (error) {
    console.error(error);
    if (requestId == tabRequestId.value) tabTableData.value = [];
  } finally {
    if (requestId == tabRequestId.value) tabLoading.value = false;
  }
};

// ============================================================
//  5. 事件处理
// ============================================================
const handleSearch = () => {
  page.pageNum = 1;
  getList();
};

// 切换页码：保留页码直接查询
const handlePageChange = () => {
  getList();
};

// 切换每页条数：回到第一页再查询
const handlePageSizeChange = () => {
  page.pageNum = 1;
  getList();
};

const handleReset = () => {
  queryForm.status = "";
  queryForm.dateRange = getDefaultDateRange();
  queryForm.keyword = "";
  queryForm.isUrgent = null;
  page.pageNum = 1;
  getList();
};

const handleSelectionChange = (selection) => {
  multipleSelection.value = selection;
};

const handleCurrentChange = (row) => {
  selectedRow.value = row;
  statistics.applyTotal = row ? formatApplyAmount(row) : "";
  statistics.stockCurrent = row ? formatInventory(row) : "";
  getTabData();
};

const handleTabChange = () => {
  getTabData();
};

// 按钮操作
const handleAuditPass = async () => {
  if (multipleSelection.value.length === 0) {
    ElMessage.warning("请先选择需要审核的申请");
    return;
  }
  try {
    await ElMessageBox.confirm(`确定要通过选中的 ${multipleSelection.value.length} 条申请吗？`, "审核通过", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
    for (const row of multipleSelection.value) {
      await auditBloodApply({ id: row.id });
    }
    ElMessage.success(`已通过 ${multipleSelection.value.length} 条申请`);
    multipleSelection.value = [];
    getList();
  } catch {}
};

const handleAuditReject = () => {
  if (multipleSelection.value.length === 0) {
    ElMessage.warning("请先选择需要驳回的申请");
    return;
  }
  rejectReason.value = "";
  rejectDialogVisible.value = true;
};

const confirmReject = async () => {
  if (!rejectReason.value) {
    ElMessage.warning("请选择驳回原因");
    return;
  }
  try {
    for (const row of multipleSelection.value) {
      await rejectBloodApply({ id: row.id, rejectReason: rejectReason.value });
    }
    ElMessage.success(`已驳回 ${multipleSelection.value.length} 条申请`);
    multipleSelection.value = [];
    rejectDialogVisible.value = false;
    getList();
  } catch (error) {
    console.error(error);
  }
};

const handleCancelAudit = async () => {
  if (multipleSelection.value.length === 0) {
    ElMessage.warning("请先选择需要取消审核的申请");
    return;
  }
  try {
    await ElMessageBox.confirm(`确定要取消选中的 ${multipleSelection.value.length} 条申请的审核吗？`, "取消审核", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
    for (const row of multipleSelection.value) {
      await cancelBloodApply(row.id);
    }
    ElMessage.success(`已取消 ${multipleSelection.value.length} 条申请的审核`);
    multipleSelection.value = [];
    getList();
  } catch {}
};

// 校验单选后传入申请标识，由共用弹窗加载数据。
const handleViewApply = () => {
  if (multipleSelection.value.length === 0) {
    ElMessage.warning("请先选择一条申请");
    return;
  }
  if (multipleSelection.value.length > 1) {
    ElMessage.warning("请只选择一条申请查看");
    return;
  }
  const { id, applyNo } = multipleSelection.value[0];
  applyDialogRef.value.open(id, applyNo);
};

const handleRefresh = () => {
  ElMessage.success("刷新成功");
  getList();
};

// 按当前申请时间同步 HIS 待审核申请，并刷新列表
const handleSync = async () => {
  if (!queryForm.dateRange?.[0] || !queryForm.dateRange?.[1]) {
    ElMessage.warning("请选择申请时间");
    return;
  }
  syncLoading.value = true;
  try {
    const res = await pullBloodApply({
      startTime: `${queryForm.dateRange[0].replace(/\//g, "-")} 00:00:00`,
      endTime: `${queryForm.dateRange[1].replace(/\//g, "-")} 23:59:59`,
      applyStatus: 0
    });
    if (res.data.failedCount > 0) {
      ElMessage.warning(`同步完成：成功 ${res.data.persistedCount} 条，失败 ${res.data.failedCount} 条`);
    } else {
      ElMessage.success(`同步成功：${res.data.persistedCount} 条`);
    }
    getList();
  } finally {
    syncLoading.value = false;
  }
};

// 行操作
const handleEdit = (row) => {
  ElMessage.info(`编辑申请：${row.applyNo}`);
};

const handleApprove = async (row) => {
  try {
    await ElMessageBox.confirm(`确定通过 ${row.name} 的申请吗？`, "审核通过", { type: "warning" });
    ElMessage.success(`${row.name} 申请已通过`);
    getList();
  } catch {}
};

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定删除 ${row.name} 的申请吗？`, "删除确认", { type: "error" });
    ElMessage.success(`已删除 ${row.name} 的申请`);
    getList();
  } catch {}
};

// ============================================================
//  6. 生命周期
// ============================================================
onMounted(() => {
  getList();
  getTabData();
});

// ============================================================
//  7. 暴露
// ============================================================
defineExpose({
  refresh: getList,
  getList
});
</script>

<style scoped lang="scss">
// ============================================================
// Figma 设计 Token（节点 #9772:9386）
// ============================================================
$brand-primary: #3562ec;
$brand-focus: #d9e1ff;
$brand-hover: #eaefff;
$gray-1: #f3f3f3;
$gray-2: #f7f7f7;
$gray-3: #e7e7e7;
$gray-4: #dcdcdc;
$gray-6: #999999;
$gray-9: #333333;
$success-bg: #e3f9e9;
$success-border: #c6f3d7;
$success-text: #2ba471;
$error-bg: #fff0ed;
$error-border: #ffd8d2;
$error-text: #d54941;
$warning-bg: #fff1e9;
$warning-border: #ffd9c2;
$warning-text: #e37318;

// ============================================================
// 全局样式
// ============================================================
.sqsh-page {
  background: #ffffff;
  padding: 12px;
  gap: 12px;
  height: 100%;
  display: flex;
  flex-direction: column;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Helvetica, Arial, sans-serif;
}

// ============================================================
// 顶部按钮栏（按钮统计在左，查询表单在右，同一行）
// ============================================================
.top-btn-group {
  background: transparent;
  border: none;
  border-radius: 0;
  box-shadow: none;
  padding: 0;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
  gap: 12px;

  &::-webkit-scrollbar {
    height: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background-color: $gray-4;
    border-radius: 2px;
  }

  .btn-left {
    display: flex;
    align-items: center;
    flex-wrap: nowrap;
    flex-shrink: 0;
    gap: 4px;

    :deep(.el-button) {
      margin-right: 0 !important;
      flex-shrink: 0;
      border-radius: 3px;
      padding: 0 16px;
      height: 32px;
      font-size: 14px;
      font-weight: 400;

      &.el-button--primary {
        background: $brand-primary;
        border-color: $brand-primary;
        color: #fff;
        &:hover {
          background: #2a4ed4;
          border-color: #2a4ed4;
        }
      }

      &.el-button--danger.is-plain {
        color: $error-text;
        background: #fff;
        border-color: $error-border;
        &:hover {
          background: $error-bg;
          border-color: $error-text;
        }
      }

      &.el-button--default {
        background: #fff;
        border-color: $gray-4;
        color: $gray-9;
        &:hover {
          color: $brand-primary;
          border-color: $brand-primary;
        }
      }
    }
  }

  .statistics-info {
    flex-shrink: 0;
    margin-left: 24px;
    white-space: nowrap;
    font-size: 14px;
    color: $gray-9;

    .medium,
    .font-medium,
    .text-gray-400 {
      color: $warning-text;
      font-weight: 500;
    }

    .stock-label {
      margin-left: 5px;
    }
  }

  .search-right {
    flex-shrink: 0;
    margin-left: auto;

    :deep(.el-form) {
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      gap: 12px;

      .el-form-item {
        display: flex;
        align-items: center;
        margin-bottom: 0;
        margin-right: 0;
        flex-shrink: 0;

        .el-form-item__label {
          display: flex;
          align-items: center;
          padding-right: 6px;
          height: auto;
          flex-shrink: 0;
          font-size: 14px;
          color: $gray-9;
        }

        .el-form-item__content {
          display: flex;
          align-items: center;
          line-height: 1;
          flex-shrink: 0;
        }
      }
    }

    :deep(.el-input__inner),
    :deep(.el-select .el-input__inner) {
      height: 32px;
      line-height: 32px;
      border-radius: 3px;
      border-color: $gray-4;
      font-size: 14px;
      color: $gray-9;
      &::placeholder {
        color: $gray-6;
      }
      &:focus {
        border-color: $brand-primary;
      }
    }

    :deep(.el-button) {
      height: 32px;
      padding: 0 16px;
      border-radius: 3px;
      font-size: 14px;
    }
  }
}

.el-checkbox {
  display: flex;
  align-items: center;
  height: 32px;
  flex-shrink: 0;
  font-size: 14px;
  color: $gray-9;
}

// ============================================================
// 搜索栏
// ============================================================
.search-bar {
  background: transparent;
  border: none;
  border-radius: 0;
  box-shadow: none;
  padding: 0;
  flex-shrink: 0;

  :deep(.el-form) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 16px;

    .el-form-item {
      margin-bottom: 0;
      margin-right: 0;

      .el-form-item__label {
        font-size: 14px;
        color: $gray-9;
        padding-right: 6px;
      }

      .el-input__inner,
      .el-select .el-input__inner {
        height: 32px;
        line-height: 32px;
        border-radius: 3px;
        border-color: $gray-4;
        font-size: 14px;
        color: $gray-9;
        &::placeholder {
          color: $gray-6;
        }
        &:focus {
          border-color: $brand-primary;
        }
      }
    }
  }
}

// ============================================================
// 主表格
// ============================================================
.main-table-wrap {
  background: #fff;
  border: 1px solid $gray-3;
  border-radius: 4px;
  padding: 0;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .table-scroll-wrapper {
    flex: 1;
    min-height: 0;
    overflow: hidden;

    :deep(.el-table) {
      font-size: 14px;
      color: $gray-9;

      // 单元格内容一律不换行，超出部分由 show-overflow-tooltip 提示
      .cell {
        white-space: nowrap;
      }

      th.el-table__cell {
        background: $gray-1;
        color: $gray-9;
        font-weight: 600;
        font-size: 14px;
        height: 40px;
        padding: 0;
        .cell {
          line-height: 40px;
          padding: 0 12px;
          white-space: nowrap;
        }
      }

      td.el-table__cell {
        height: 40px;
        padding: 0;
        .cell {
          line-height: 40px;
          padding: 0 12px;
          white-space: nowrap;
        }
      }

      .current-row > td.el-table__cell {
        background: $brand-focus !important;
      }
      tbody tr:hover > td.el-table__cell {
        background: $brand-hover !important;
      }

      th.el-table__cell.is-leaf,
      td.el-table__cell {
        border-bottom-color: $gray-3;
      }
    }
  }
}

.pagination-wrap {
  flex-shrink: 0;
  padding: 12px 16px 0;

  :deep(.el-pagination) {
    font-size: 14px;
    .el-pagination__total {
      color: $gray-9;
    }
    .el-pager li {
      min-width: 28px;
      height: 28px;
      line-height: 28px;
      border-radius: 3px;
      font-size: 14px;
      color: $gray-9;
      &.active {
        background: $brand-primary;
        color: #fff;
      }
      &:hover {
        color: $brand-primary;
      }
    }
    .btn-prev,
    .btn-next {
      min-width: 28px;
      height: 28px;
      line-height: 28px;
    }
  }
}

// ============================================================
// Figma 状态标签
// ============================================================
.figma-status-tag {
  border-radius: 4px;
  padding: 2px 8px;
  height: 22px;
  line-height: 18px;
  font-size: 12px;
  font-weight: 400;
  border-width: 1px;
  border-style: solid;

  &.el-tag--success {
    background: $success-bg;
    border-color: $success-border;
    color: $success-text;
  }
  &.el-tag--danger {
    background: $error-bg;
    border-color: $error-border;
    color: $error-text;
  }
  &.el-tag--warning {
    background: $warning-bg;
    border-color: $warning-border;
    color: $warning-text;
  }
  &.el-tag--info {
    background: $gray-1;
    border-color: $gray-3;
    color: rgba(0, 0, 0, 0.9);
  }
}

// ============================================================
// 底部 Tabs
// ============================================================
.bottom-tabs-wrap {
  background: #fff;
  border: 1px solid $gray-3;
  border-radius: 4px;
  flex-shrink: 0;
  min-height: 280px;
  overflow: hidden;
}

.bottom-tabs {
  :deep(.el-tabs__header) {
    padding-left: 16px;
    margin-bottom: 0;
    border-bottom: 1px solid $gray-3;
  }
  :deep(.el-tabs__nav-wrap::after) {
    display: none;
  }
  :deep(.el-tabs__item) {
    height: 48px;
    line-height: 48px;
    font-size: 14px;
    color: $gray-9;
    padding: 0 16px;
    &.is-active {
      color: $brand-primary;
      font-weight: 500;
    }
    &:hover {
      color: $brand-primary;
    }
  }
  :deep(.el-tabs__active-bar) {
    height: 3px;
    background: $brand-primary;
    border-radius: 2px 2px 0 0;
  }
}

.tab-table-wrap {
  width: 100%;
  padding: 12px 16px;

  .tab-table-inner {
    height: 200px;
  }

  :deep(.el-table) {
    font-size: 14px;
    color: $gray-9;

    .cell {
      white-space: nowrap;
    }

    th.el-table__cell {
      background: $gray-1;
      color: $gray-9;
      font-weight: 600;
      font-size: 14px;
      height: 40px;
      padding: 0;
      .cell {
        line-height: 40px;
        padding: 0 12px;
        white-space: nowrap;
      }
    }
    td.el-table__cell {
      height: 40px;
      padding: 0;
      .cell {
        line-height: 40px;
        padding: 0 12px;
        white-space: nowrap;
      }
    }
    tbody tr:hover > td.el-table__cell {
      background: $brand-hover !important;
    }

    th.el-table__cell.is-leaf,
    td.el-table__cell {
      border-bottom-color: $gray-3;
    }
  }
}

// ============================================================
// 申请驳回弹窗
// ============================================================
.reject-dialog-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 16px;
  font-weight: 500;
  color: $gray-9;
}

// ============================================================
// 响应式
// ============================================================
@media (max-width: 1024px) {
  .top-btn-group {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }

  .search-bar :deep(.el-form) {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
}

@media (max-width: 768px) {
  .sqsh-page {
    padding: 8px;
  }
}
</style>
