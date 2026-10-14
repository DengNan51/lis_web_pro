<template>
  <div class="transfer-page">
    <div class="query-panel">
      <el-form :model="query" inline @submit.prevent>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="query.dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            clearable
            @change="handleSearch"
          />
        </el-form-item>
        <el-form-item label="入库单号">
          <el-input v-model="query.transferInNo" placeholder="请输入调拨入库单号" clearable :prefix-icon="Search" @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item class="query-actions">
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <section class="data-section order-section">
      <div class="section-heading">
        <div>
          <h3>入库单</h3>
          <span>选择单据后查看下方血袋明细</span>
        </div>
        <div class="section-actions flex gap-2">
          <el-button type="primary" @click="openCreate">新增调拨入库</el-button>
          <el-button :disabled="!selectedOrder" @click="openEdit">编辑</el-button>
          <el-button type="danger" plain :disabled="!selectedOrder" @click="handleDeleteOrder">删除</el-button>
          <el-button plain @click="handleExport">导出</el-button>
        </div>
      </div>

      <ShowTable
        ref="orderTableRef"
        v-loading="orderLoading"
        class="data-table"
        :data="orderList"
        :columns="orderColumns"
        row-key="id"
        :pagination-is-show="false"
        :highlight-current-row="true"
        empty-description="暂无调拨入库单"
        @handleCurrentChange="handleOrderChange"
      >
        <template #empty>暂无调拨入库单</template>
      </ShowTable>

      <div class="pagination-row">
        <span>共 {{ orderTotal }} 条</span>
        <el-pagination
          v-model:current-page="orderPage"
          v-model:page-size="orderPageSize"
          :page-sizes="[10, 20, 50]"
          layout="sizes, prev, pager, next, jumper"
          :total="orderTotal"
          background
          @size-change="handleOrderPageSizeChange"
          @current-change="handleOrderPageChange"
        />
      </div>
    </section>

    <section class="data-section bag-section">
      <div class="section-heading">
        <div>
          <h3>血袋明细</h3>
          <span>{{ selectedOrder ? selectedOrder.transferInNo : "请选择一张入库单" }}</span>
        </div>
        <div class="section-actions flex gap-2">
          <el-button @click="handleReceiveBags">血袋接收</el-button>
          <el-button type="primary" :disabled="!selectedBags.length" @click="handleConfirmInbound">确认入库</el-button>
          <el-button type="danger" plain :disabled="!selectedBags.length" @click="handleDeleteBags">删除</el-button>
        </div>
      </div>

      <ShowTable
        v-loading="bagLoading"
        class="data-table"
        :data="bagList"
        :columns="bagColumns"
        row-key="id"
        :pagination-is-show="false"
        :is-show-selection="true"
        empty-description="请选择入库单查看血袋"
        @handleSelectionChange="handleBagSelectionChange"
      >
        <template #inStatus="{ row }">
          <el-tag :type="row.inStatus == 1 ? 'success' : 'warning'" effect="light">{{ row.inStatus == 1 ? "已入库" : "未入库" }}</el-tag>
        </template>
        <template #rhdBloodType="{ row }">
          <span :class="{ 'is-negative': getRhdBloodTypeName(row) == '阴性' }">{{ getRhdBloodTypeName(row) }}</span>
        </template>
        <template #empty>请选择入库单查看血袋</template>
      </ShowTable>
    </section>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="720px" destroy-on-close>
      <CustomForm ref="formRef" :form-data="dialogForm" :form-config="formConfig" label-position="left" label-width="88px" :gutter="16" />
      <template #footer>
        <div class="dialog-actions flex justify-end gap-2">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleDialogConfirm">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <BloodBagReceiveDialog ref="bloodBagReceiveDialogRef" @confirm="handleBloodBagReceiveConfirm" />
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { CircleCheck, Download, Edit, Plus, Refresh, Search } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import dayjs from "dayjs";
import { basic_baseOrg_getOptionByJobNo } from "@/api/api";
import CustomForm from "@/components/CustomForm/index.vue";
import ShowTable from "@/components/showTable/index.vue";
import { useSso } from "@/stores/sso";
import { getUserPage } from "@/api/server/xtsz/jcsjsz/yhgl";
import { useDicts } from "@/hooks/useDicts";
import {
  confirmBloodTransferIn,
  exportBloodTransferIn,
  getBloodTransferInDetail,
  getBloodTransferInPage,
  receiveBloodTransferInBag,
  removeBloodTransferIn,
  removeBloodTransferInDetail,
  saveBloodTransferIn
} from "@/api/server/xkgl/xydb/bloodTransferIn";
import BloodBagReceiveDialog from "./BloodBagReceiveDialog.vue";

const { dicts } = useDicts(["blood_abo_type", "blood_rhd_type", "blood_product_unit"]);
const orderList = ref([]);
const orderTotal = ref(0);
// 单据和血袋明细分别展示各自请求的加载状态。
const orderLoading = ref(false);
const bagLoading = ref(false);

// 获取当天日期范围，作为查询默认值。
const getDefaultDateRange = () => {
  const today = dayjs().format("YYYY-MM-DD");
  return [today, today];
};

const query = ref({ dateRange: getDefaultDateRange(), transferInNo: "" });
const orderPage = ref(1);
const orderPageSize = ref(10);
const selectedOrder = ref();
const orderTableRef = ref();
const selectingDefaultOrder = ref(false);
const bagList = ref([]);
const selectedBags = ref([]);
const formRef = ref();
const bloodBagReceiveDialogRef = ref();
const dialogVisible = ref(false);
const editingOrderId = ref("");
const dialogForm = ref({});
const ssoStore = useSso();

// 机构搜索时排除当前登录医院，避免调入来源为本院。
const filterOtherHospitals = (item) => !(item.id == ssoStore.ssoData?.data?.orgId);

// 根据字典编码获取血袋列表展示名称。
const getDictName = (dict, value) => dict?.find((item) => item.value == value)?.name;
// 转换血量单位编码为列表展示名称。
const getBloodUnitName = (row) => getDictName(dicts.value.blood_product_unit, row.bloodUnit);
// 转换 ABO 血型编码为列表展示名称。
const getAboBloodTypeName = (row) => getDictName(dicts.value.blood_abo_type, row.aboBloodType);
// 转换 RhD 血型编码为列表展示名称。
const getRhdBloodTypeName = (row) => getDictName(dicts.value.blood_rhd_type, row.rhdBloodType);
// 表格展示时给血袋温度补充摄氏度单位。
const formatBagTemperature = (row) => (row.bagTemperature || row.bagTemperature == 0 ? `${row.bagTemperature}°C` : "");

// 配置调拨入库单和血袋明细表格列。
const orderColumns = [
  { prop: "transferInNo", label: "调拨入库单号", minWidth: 150 },
  { prop: "operatorName", label: "操作人", minWidth: 120 },
  { prop: "createTime", label: "创建时间", minWidth: 170 },
  { prop: "receiverName", label: "接收人", minWidth: 120 },
  { prop: "receiveTime", label: "接收时间", minWidth: 170 },
  { prop: "transferSource", label: "调入来源", minWidth: 160 },
  { prop: "remark", label: "备注", minWidth: 150 }
];
const bagColumns = [
  { prop: "inStatus", label: "入库状态", minWidth: 100, align: "center" },
  { prop: "donationCode", label: "血袋号", minWidth: 145 },
  { prop: "componentCode", label: "产品码", minWidth: 110 },
  { prop: "bloodProduct", label: "血液名称", minWidth: 180 },
  { prop: "bloodVolume", label: "血量", minWidth: 72, align: "center" },
  { prop: "bloodUnit", label: "单位", minWidth: 72, align: "center", format: getBloodUnitName },
  { prop: "aboBloodType", label: "ABO", minWidth: 80, align: "center", format: getAboBloodTypeName },
  { prop: "rhdBloodType", label: "RhD", minWidth: 80, align: "center", format: getRhdBloodTypeName },
  { prop: "price", label: "价格", minWidth: 90, align: "right" },
  // 失效时间仅展示到分，保留接口原值。
  { prop: "expiryTime", label: "失效时间", minWidth: 160, format: (row) => row.expiryTime && dayjs(row.expiryTime).format("YYYY-MM-DD HH:mm") },
  // 制备时间仅展示到分，保留接口原值。
  { prop: "preparationTime", label: "制备时间", minWidth: 160, format: (row) => row.preparationTime && dayjs(row.preparationTime).format("YYYY-MM-DD HH:mm") },
  { prop: "bagTemperature", label: "血袋温度", minWidth: 100, format: formatBagTemperature },
  { prop: "inOperatorName", label: "入库人", minWidth: 100 },
  { prop: "inTime", label: "入库时间", minWidth: 160 }
];

// 将日期筛选转换为接口要求的完整时间范围。
const getDateRangeParams = () => ({
  startDate: query.value.dateRange?.[0] ? dayjs(query.value.dateRange[0]).startOf("day").format("YYYY-MM-DD HH:mm:ss") : undefined,
  endDate: query.value.dateRange?.[1] ? dayjs(query.value.dateRange[1]).endOf("day").format("YYYY-MM-DD HH:mm:ss") : undefined
});

// 计算弹窗标题，区分新增和编辑状态。
const dialogTitle = computed(() => (editingOrderId.value ? "编辑调拨入库" : "新增调拨入库"));

// 新增调拨入库单时，接收人默认当前登录用户。
const createDialogForm = () => ({ receiverName: ssoStore.ssoData?.data?.name, receiveTime: dayjs().format("YYYY-MM-DD HH:mm:ss"), transferSource: "", remark: "" });

// 配置调拨入库新增/编辑弹窗的表单字段和校验规则。
const formConfig = computed(() => [
  {
    type: "search-select-val",
    label: "接收人",
    labelPosition: "left",
    prop: "receiverName",
    span: 12,
    rules: [{ required: true, message: "请选择接收人", trigger: "change" }],
    // 用户接口通过 keyword 搜索姓名/简码，按接口字段保存接收人姓名。
    attrs: (form) => ({
      placeholder: "请输入姓名/简码搜索",
      clearable: true,
      httpFn: getUserPage,
      label: "name",
      value: "name",
      listName: "records",
      pageSizeKey: "pageSize",
      pageKey: "pageNum",
      includeKeyword: true,
      defaults: form.receiverName ? [{ name: form.receiverName }] : []
    })
  },
  {
    type: "date",
    label: "接收时间",
    labelPosition: "left",
    prop: "receiveTime",
    span: 12,
    rules: [{ required: true, message: "请选择接收时间", trigger: "change" }],
    attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择", clearable: true }
  },
  {
    type: "search-select-val",
    label: "调入来源",
    labelPosition: "left",
    prop: "transferSource",
    span: 12,
    rules: [{ required: true, message: "请选择调入来源", trigger: "change" }],
    attrs: (form) => ({
      placeholder: "请选择",
      clearable: true,
      httpFn: basic_baseOrg_getOptionByJobNo,
      label: "orgName",
      value: "orgName",
      includeKeyword: true,
      filterFn: filterOtherHospitals,
      defaults: form.transferSource ? [{ orgName: form.transferSource }] : []
    })
  },
  {
    type: "input",
    label: "备注",
    labelPosition: "left",
    prop: "remark",
    span: 24,
    attrs: { type: "textarea", rows: 4, placeholder: "请输入备注", maxlength: 200, showWordLimit: true }
  }
]);

// 请求当前调拨入库单的血袋明细。
const loadBagList = async (transferInId) => {
  bagLoading.value = true;
  try {
    const res = await getBloodTransferInDetail(transferInId);
    bagList.value = res.data;
  } finally {
    bagLoading.value = false;
  }
};

// 请求调拨入库单分页列表，并同步当前单据和明细。
const loadOrderList = async () => {
  const dateRangeParams = getDateRangeParams();
  orderLoading.value = true;
  let res;
  try {
    res = await getBloodTransferInPage({
      pageNum: orderPage.value,
      pageSize: orderPageSize.value,
      ...dateRangeParams,
      keyword: query.value.transferInNo.trim()
    });
  } finally {
    orderLoading.value = false;
  }
  orderList.value = res.data.records;
  orderTotal.value = res.data.total;
  selectedOrder.value = orderList.value[0];
  selectedBags.value = [];
  await nextTick();
  selectingDefaultOrder.value = true;
  orderTableRef.value?.elTableRef?.setCurrentRow?.(selectedOrder.value);
  selectingDefaultOrder.value = false;
  if (selectedOrder.value) {
    await loadBagList(selectedOrder.value.id);
  } else {
    bagList.value = [];
  }
};

// 提交筛选条件并刷新服务端分页列表。
const handleSearch = async () => {
  orderPage.value = 1;
  await loadOrderList();
};

// 清空筛选条件并刷新服务端分页列表。
const handleReset = async () => {
  query.value = { dateRange: getDefaultDateRange(), transferInNo: "" };
  await handleSearch();
};

// 切换当前单据并请求对应血袋明细。
const handleOrderChange = async (row) => {
  selectedOrder.value = row;
  selectedBags.value = [];
  if (selectingDefaultOrder.value) return;
  if (selectedOrder.value) {
    await loadBagList(selectedOrder.value.id);
  } else {
    bagList.value = [];
  }
};

// 切换单据分页并请求当前页数据。
const handleOrderPageChange = async (page) => {
  orderPage.value = page;
  await loadOrderList();
};

// 修改单据分页大小并回到第一页。
const handleOrderPageSizeChange = async (size) => {
  orderPageSize.value = size;
  orderPage.value = 1;
  await loadOrderList();
};

// 打开新增调拨入库单弹窗。
const openCreate = () => {
  editingOrderId.value = "";
  dialogForm.value = createDialogForm();
  dialogVisible.value = true;
};

// 打开当前调拨入库单的编辑弹窗。
const openEdit = () => {
  if (!selectedOrder.value) return ElMessage.warning("请先选择调拨入库单");
  editingOrderId.value = selectedOrder.value.id;
  dialogForm.value = {
    receiverName: selectedOrder.value.receiverName,
    receiveTime: selectedOrder.value.receiveTime,
    transferSource: selectedOrder.value.transferSource,
    remark: selectedOrder.value.remark
  };
  dialogVisible.value = true;
};

// 校验并保存新增或编辑的调拨入库单。
const handleDialogConfirm = async () => {
  const valid = await formRef.value?.validate?.();
  if (!valid) return;
  const data = {
    receiverName: dialogForm.value.receiverName,
    receiveTime: dialogForm.value.receiveTime,
    transferSource: dialogForm.value.transferSource,
    remark: dialogForm.value.remark
  };
  if (editingOrderId.value) data.id = editingOrderId.value;
  await saveBloodTransferIn(data);
  dialogVisible.value = false;
  ElMessage.success(editingOrderId.value ? "调拨入库单已更新" : "调拨入库单已创建");
  await loadOrderList();
};

// 删除当前选中的调拨入库单。
const handleDeleteOrder = async () => {
  if (!selectedOrder.value) return ElMessage.warning("请先选择调拨入库单");
  const confirmed = await ElMessageBox.confirm(`确认删除调拨入库单“${selectedOrder.value.transferInNo}”吗？`, "删除确认", {
    type: "warning",
    confirmButtonText: "删除",
    cancelButtonText: "取消"
  }).catch(() => false);
  if (!confirmed) return;
  await removeBloodTransferIn({ ids: [selectedOrder.value.id] });
  ElMessage.success("调拨入库单已删除");
  await loadOrderList();
};

// 保存血袋多选结果，供批量操作使用。
const handleBagSelectionChange = (rows) => {
  selectedBags.value = rows;
};

// 打开新增血袋接收弹窗，并关联当前入库单。
const handleReceiveBags = () => {
  if (!selectedOrder.value) return ElMessage.warning("请先选择调拨入库单");
  bloodBagReceiveDialogRef.value?.open({}, selectedOrder.value.id);
};

// 接收弹窗保存后提交血袋接收接口并刷新明细。
const handleBloodBagReceiveConfirm = async (formData) => {
  await receiveBloodTransferInBag(formData);
  // 接收成功后刷新表单，保持弹窗打开以继续接收血袋。
  bloodBagReceiveDialogRef.value.handleRefresh();
  selectedBags.value = [];
  ElMessage.success("血袋接收成功");
  await loadBagList(selectedOrder.value.id);
};

// 将选中的血袋提交为已入库。
const handleConfirmInbound = async () => {
  if (!selectedBags.value.length) return ElMessage.warning("请选择要确认入库的血袋");
  await confirmBloodTransferIn({ ids: selectedBags.value.map((item) => item.id) });
  selectedBags.value = [];
  ElMessage.success("确认入库成功");
  await loadBagList(selectedOrder.value.id);
};

// 删除当前单据中选中的血袋。
const handleDeleteBags = async () => {
  if (!selectedBags.value.length) return ElMessage.warning("请选择要删除的血袋");
  const confirmed = await ElMessageBox.confirm(`确认删除选中的 ${selectedBags.value.length} 袋血液吗？`, "删除确认", {
    type: "warning",
    confirmButtonText: "删除",
    cancelButtonText: "取消"
  }).catch(() => false);
  if (!confirmed) return;
  await removeBloodTransferInDetail({ ids: selectedBags.value.map((item) => item.id) });
  selectedBags.value = [];
  ElMessage.success("血袋已删除");
  await loadBagList(selectedOrder.value.id);
};

// 导出当前筛选条件下的全部调拨入库单。
const handleExport = () => {
  const dateRangeParams = getDateRangeParams();
  exportBloodTransferIn({
    pageNum: 1,
    pageSize: 999999,
    ...dateRangeParams,
    keyword: query.value.transferInNo.trim()
  });
};

onMounted(() => {
  loadOrderList();
});
</script>

<style scoped lang="scss">
.transfer-page {
  display: flex;
  min-height: 0;
  height: 100%;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  overflow: hidden;
  background: #f4f6fa;
}

.page-heading,
.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.page-heading {
  flex-shrink: 0;
}

.page-heading h2,
.section-heading h3 {
  margin: 0;
  color: #1f2a37;
  font-weight: 600;
}

.page-heading h2 {
  font-size: 20px;
  line-height: 28px;
}

.page-heading p,
.section-heading span {
  margin: 4px 0 0;
  color: #7b8794;
  font-size: 13px;
}

.query-panel,
.data-section {
  padding: 14px 16px;
  border: 1px solid #e5e9f0;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(30, 55, 90, 0.04);
}

.query-panel {
  flex-shrink: 0;
}

.query-panel :deep(.el-form-item) {
  margin-right: 18px;
  margin-bottom: 0;
}

.query-panel :deep(.el-date-editor) {
  width: 280px;
}

.query-panel :deep(.el-input) {
  width: 240px;
}

.query-actions :deep(.el-form-item__content) {
  gap: 8px;
}

.query-actions :deep(.el-button) {
  margin-left: 0;
}

.data-section {
  display: flex;
  min-height: 0;
  flex-direction: column;
  gap: 12px;
}

.order-section {
  height: 42%;
}

.bag-section {
  height: 58%;
}

.section-heading {
  flex-shrink: 0;
}

.section-heading h3 {
  font-size: 16px;
  line-height: 24px;
}

.section-actions {
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
}

.section-actions :deep(.el-button),
.dialog-actions :deep(.el-button) {
  margin-left: 0;
}

.data-table {
  min-height: 0;
  flex: 1;
}

.data-table :deep(.el-table__header th) {
  color: #526173;
  background: #f7f9fc;
  font-weight: 600;
}

.data-table :deep(.el-table__cell) {
  height: 42px;
}

.data-table :deep(.el-table__body tr.current-row > td) {
  background: #edf4ff;
}

.pagination-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  color: #7b8794;
  font-size: 13px;
}

.pagination-row :deep(.el-pagination) {
  padding: 0;
}

.form-control {
  width: 100%;
}

.is-negative {
  color: #e45656;
}
</style>
