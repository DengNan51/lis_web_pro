<template>
  <div class="transfer-page">
    <div class="query-panel">
      <el-form :model="query" inline @submit.prevent>
        <el-form-item label="创建时间">
          <el-date-picker v-model="query.dateRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" clearable @change="handleSearch" />
        </el-form-item>
        <el-form-item label="出库单号">
          <el-input v-model="query.transferOutNo" placeholder="请输入调拨出库单号" clearable :prefix-icon="Search" @keyup.enter="handleSearch" />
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
          <h3>出库单</h3>
          <span>选择单据后查看下方血袋明细</span>
        </div>
        <div class="section-actions flex gap-2">
          <el-button type="primary" @click="openCreate">新增调拨出库</el-button>
          <el-button :disabled="!selectedOrder" @click="openEdit">编辑</el-button>
          <el-button type="danger" plain :disabled="!selectedOrder" @click="handleDeleteOrder">删除</el-button>
          <el-button plain @click="handleExport">导出</el-button>
        </div>
      </div>

      <el-table ref="orderTableRef" v-loading="orderLoading" class="data-table" :data="orderList" row-key="id" height="100%" border highlight-current-row empty-text="暂无调拨出库单" @current-change="handleOrderChange">
        <el-table-column type="index" label="序号" width="64" align="center" />
        <el-table-column prop="transferOutNo" label="调拨出库单号" min-width="150" show-overflow-tooltip />
        <el-table-column prop="operatorName" label="操作人" min-width="120" show-overflow-tooltip />
        <el-table-column prop="createTime" label="创建时间" min-width="170" />
        <el-table-column prop="receiverName" label="接收人" min-width="120" show-overflow-tooltip />
        <el-table-column prop="receiveTime" label="接收时间" min-width="170" />
        <el-table-column prop="patientName" label="患者姓名" min-width="100" />
        <el-table-column prop="patientHospitalNo" label="患者住院号" min-width="120" />
        <el-table-column prop="bagTemperature" label="血袋温度" min-width="100">
          <template #default="{ row }">{{ formatBagTemperature(row) }}</template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
      </el-table>

      <div class="pagination-row">
        <span>共 {{ orderTotal }} 条</span>
        <el-pagination v-model:current-page="orderPage" v-model:page-size="orderPageSize" :page-sizes="[10, 20, 50]" layout="sizes, prev, pager, next, jumper" :total="orderTotal" background @size-change="handleOrderPageSizeChange" @current-change="handleOrderPageChange" />
      </div>
    </section>

    <section class="data-section bag-section">
      <div class="section-heading">
        <div>
          <h3>血袋明细</h3>
          <span>{{ selectedOrder ? selectedOrder.transferOutNo : "请选择一张出库单" }}</span>
        </div>
        <div class="section-actions flex gap-2">
          <el-button type="primary" :disabled="!selectedBags.length" @click="handleConfirmOutbound">确认出库</el-button>
          <el-button plain :disabled="!selectedBags.length" @click="handleReturnInventory">退回库存</el-button>
          <el-button type="danger" plain :disabled="!selectedBags.length" @click="handleDeleteBags">删除</el-button>
          <el-input v-model="bagKeyword" class="bag-search" placeholder="扫描血袋号出库" clearable :prefix-icon="Search" @keyup.enter="handleScanBag" />
        </div>
      </div>

      <el-table v-loading="bagLoading" class="data-table" :data="filteredBags" row-key="id" height="100%" border empty-text="请选择出库单查看血袋" @selection-change="handleBagSelectionChange">
        <el-table-column type="selection" width="48" align="center" />
        <el-table-column type="index" label="序号" width="64" align="center" />
        <el-table-column prop="outStatus" label="出库状态" min-width="100">
          <template #default="{ row }">
            <el-tag :type="row.outStatus == 1 ? 'success' : 'warning'" effect="light">{{ row.outStatus == 1 ? "已出库" : "未出库" }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="inboundNo" label="入库单号" min-width="130" />
        <el-table-column prop="donationCode" label="血袋号" min-width="145" />
        <el-table-column prop="componentCode" label="产品码" min-width="110" />
        <el-table-column prop="bloodProduct" label="血液名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="bloodVolume" label="血量" min-width="72" align="center" />
        <el-table-column prop="bloodUnit" label="单位" min-width="72" align="center">
          <template #default="{ row }">{{ getBloodUnitName(row) }}</template>
        </el-table-column>
        <el-table-column prop="aboBloodType" label="ABO" min-width="80" align="center">
          <template #default="{ row }">{{ getAboBloodTypeName(row) }}</template>
        </el-table-column>
        <el-table-column prop="rhdBloodType" label="RhD" min-width="80" align="center">
          <template #default="{ row }">
            <span :class="{ 'is-negative': getRhdBloodTypeName(row) == '阴性' }">{{ getRhdBloodTypeName(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="价格" min-width="90" align="right" />
        <!-- 失效时间和制备时间仅展示到分，保留接口原值。 -->
        <el-table-column prop="expiryTime" label="失效时间" min-width="160">
          <template #default="{ row }">{{ row.expiryTime && dayjs(row.expiryTime).format("YYYY-MM-DD HH:mm") }}</template>
        </el-table-column>
        <el-table-column prop="preparationTime" label="制备时间" min-width="160">
          <template #default="{ row }">{{ row.preparationTime && dayjs(row.preparationTime).format("YYYY-MM-DD HH:mm") }}</template>
        </el-table-column>
        <el-table-column prop="bagTemperature" label="血袋温度" min-width="100">
          <template #default="{ row }">{{ formatBagTemperature(row) }}</template>
        </el-table-column>
        <el-table-column prop="outOperatorName" label="出库人" min-width="100" />
        <el-table-column prop="outTime" label="出库时间" min-width="160" />
      </el-table>
    </section>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="720px" destroy-on-close>
      <CustomForm ref="formRef" class="transfer-dialog-form" :form-data="dialogForm" :form-config="formConfig" label-position="left" label-width="88px" :gutter="16">
        <template #bagTemperature>
          <el-input v-model="dialogForm.bagTemperature" placeholder="请输入">
            <template #append>°C</template>
          </el-input>
        </template>
      </CustomForm>
      <template #footer>
        <div class="dialog-actions flex justify-end gap-2">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleDialogConfirm">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { Refresh, Search } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import dayjs from "dayjs";
import { basic_baseOrg_getOptionByJobNo } from "@/api/api";
import { useSso } from "@/stores/sso";
import { useDicts } from "@/hooks/useDicts";
import CustomForm from "@/components/CustomForm/index.vue";
import {
  confirmBloodTransferOut,
  exportBloodTransferOut,
  getBloodTransferOutDetail,
  getBloodTransferOutPage,
  removeBloodTransferOut,
  removeBloodTransferOutDetail,
  returnBloodTransferOutStock,
  saveBloodTransferOut,
  scanBloodTransferOutBag
} from "@/api/server/xkgl/xydb/bloodTransferOut";

const orderList = ref([]);
const orderTotal = ref(0);
// 单据和血袋明细分别展示各自请求的加载状态。
const orderLoading = ref(false);
const bagLoading = ref(false);
// 获取创建时间默认值，按当天范围查询。
const getTodayDate = () => dayjs().format("YYYY-MM-DD");
const query = ref({ dateRange: [getTodayDate(), getTodayDate()], transferOutNo: "" });
const orderPage = ref(1);
const orderPageSize = ref(10);
const selectedOrder = ref();
const orderTableRef = ref();
const selectingDefaultOrder = ref(false);
const bagList = ref([]);
const selectedBags = ref([]);
const bagKeyword = ref("");
const formRef = ref();
const dialogVisible = ref(false);
const editingOrderId = ref();
const dialogForm = ref({});
const ssoStore = useSso();

// 机构搜索时排除当前登录医院，避免调拨到本院。
const filterOtherHospitals = (item) => !(item.id == ssoStore.ssoData?.data?.orgId);
const { dicts } = useDicts(["blood_abo_type", "blood_rhd_type", "blood_product_unit"]);

// 根据字典编码获取血袋明细展示名称。
const getDictName = (dict, value) => dict?.find((item) => item.value == value)?.name;
// 转换血量单位编码为列表展示名称。
const getBloodUnitName = (row) => getDictName(dicts.value.blood_product_unit, row.bloodUnit);
// 转换 ABO 血型编码为列表展示名称。
const getAboBloodTypeName = (row) => getDictName(dicts.value.blood_abo_type, row.aboBloodType);
// 转换 RhD 血型编码为列表展示名称。
const getRhdBloodTypeName = (row) => getDictName(dicts.value.blood_rhd_type, row.rhdBloodType);

// 将日期筛选转换为接口要求的完整时间范围。
const getDateRangeParams = () => ({
  startDate: query.value.dateRange?.[0] ? dayjs(query.value.dateRange[0]).startOf("day").format("YYYY-MM-DD HH:mm:ss") : undefined,
  endDate: query.value.dateRange?.[1] ? dayjs(query.value.dateRange[1]).endOf("day").format("YYYY-MM-DD HH:mm:ss") : undefined
});

// 根据血袋号或产品码过滤当前单据明细。
const filteredBags = computed(() => {
  const keyword = bagKeyword.value.trim();
  if (!keyword) return bagList.value;
  return bagList.value.filter((item) => item.donationCode.includes(keyword) || item.componentCode.includes(keyword));
});

// 表格展示时给血袋温度补充摄氏度单位。
const formatBagTemperature = (row) => (row.bagTemperature || row.bagTemperature == 0 ? `${row.bagTemperature}°C` : "");

// 计算弹窗标题，区分新增和编辑状态。
const dialogTitle = computed(() => (editingOrderId.value ? "编辑调拨出库" : "新增调拨出库"));

// 创建新增和编辑调拨出库单共用的表单初始值。
const createDialogForm = () => ({
  receiverName: "",
  transferHospital: "",
  receiveTime: dayjs().format("YYYY-MM-DD HH:mm:ss"),
  patientHospitalNo: "",
  patientName: "",
  bagTemperature: "",
  remark: ""
});

// 配置调拨出库新增/编辑弹窗的接口字段和必填校验。
const formConfig = computed(() => [
  { type: "input", label: "接收人", labelPosition: "left", prop: "receiverName", span: 12, rules: [{ required: true, message: "请输入接收人", trigger: "blur" }], attrs: { placeholder: "请输入", clearable: true } },
  {
    type: "search-select-val",
    label: "调往医院",
    labelPosition: "left",
    prop: "transferHospital",
    span: 12,
    rules: [{ required: true, message: "请选择调往医院", trigger: "change" }],
    attrs: (form) => ({
      placeholder: "请选择",
      clearable: true,
      httpFn: basic_baseOrg_getOptionByJobNo,
      label: "orgName",
      value: "orgName",
      includeKeyword: true,
      filterFn: filterOtherHospitals,
      defaults: form.transferHospital ? [{ orgName: form.transferHospital }] : []
    })
  },
  { type: "date", label: "接收时间", labelPosition: "left", prop: "receiveTime", span: 12, rules: [{ required: true, message: "请选择接收时间", trigger: "change" }], attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择", clearable: true } },
  { type: "input", label: "患者住院号", labelPosition: "left", prop: "patientHospitalNo", span: 12, attrs: { placeholder: "请输入", clearable: true } },
  { type: "input", label: "患者姓名", labelPosition: "left", prop: "patientName", span: 12, attrs: { placeholder: "请输入", clearable: true } },
  { type: "slot", label: "血袋温度", labelPosition: "left", prop: "bagTemperature", span: 12, rules: [{ required: true, message: "请输入血袋温度", trigger: "blur" }] },
  { type: "input", label: "备注", labelPosition: "left", prop: "remark", span: 24, attrs: { type: "textarea", rows: 4, placeholder: "请输入备注", maxlength: 200, showWordLimit: true } }
]);

// 请求当前调拨出库单的血袋明细。
const loadBagList = async (transferOutId) => {
  bagLoading.value = true;
  try {
    const res = await getBloodTransferOutDetail(transferOutId);
    bagList.value = res.data;
  } finally {
    bagLoading.value = false;
  }
};

// 请求调拨出库单分页列表，并默认选中第一条单据。
const loadOrderList = async () => {
  const dateRangeParams = getDateRangeParams();
  orderLoading.value = true;
  let res;
  try {
    res = await getBloodTransferOutPage({
      pageNum: orderPage.value,
      pageSize: orderPageSize.value,
      ...dateRangeParams,
      keyword: query.value.transferOutNo.trim()
    });
  } finally {
    orderLoading.value = false;
  }
  orderList.value = res.data.records;
  orderTotal.value = res.data.total;
  selectedOrder.value = orderList.value[0];
  selectedBags.value = [];
  bagKeyword.value = "";
  await nextTick();
  selectingDefaultOrder.value = true;
  orderTableRef.value?.setCurrentRow?.(selectedOrder.value);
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
  query.value = { dateRange: [getTodayDate(), getTodayDate()], transferOutNo: "" };
  await handleSearch();
};

// 切换当前单据并请求对应血袋明细。
const handleOrderChange = async (row) => {
  if (row?.id == selectedOrder.value?.id) return;
  selectedOrder.value = row;
  selectedBags.value = [];
  bagKeyword.value = "";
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

// 打开新增调拨出库单弹窗。
const openCreate = () => {
  editingOrderId.value = undefined;
  dialogForm.value = createDialogForm();
  dialogVisible.value = true;
};

// 打开当前调拨出库单的编辑弹窗。
const openEdit = () => {
  if (!selectedOrder.value) return ElMessage.warning("请先选择调拨出库单");
  editingOrderId.value = selectedOrder.value.id;
  dialogForm.value = {
    receiverName: selectedOrder.value.receiverName,
    transferHospital: selectedOrder.value.transferHospital,
    receiveTime: selectedOrder.value.receiveTime,
    patientHospitalNo: selectedOrder.value.patientHospitalNo,
    patientName: selectedOrder.value.patientName,
    bagTemperature: selectedOrder.value.bagTemperature,
    remark: selectedOrder.value.remark
  };
  dialogVisible.value = true;
};

// 校验并保存新增或编辑的调拨出库单。
const handleDialogConfirm = async () => {
  const valid = await formRef.value?.validate?.();
  if (!valid) return;
  const data = {
    receiverName: dialogForm.value.receiverName,
    transferHospital: dialogForm.value.transferHospital,
    receiveTime: dialogForm.value.receiveTime,
    patientHospitalNo: dialogForm.value.patientHospitalNo,
    patientName: dialogForm.value.patientName,
    bagTemperature: Number(dialogForm.value.bagTemperature),
    remark: dialogForm.value.remark
  };
  if (editingOrderId.value) data.id = editingOrderId.value;
  await saveBloodTransferOut(data);
  dialogVisible.value = false;
  ElMessage.success(editingOrderId.value ? "调拨出库单已更新" : "调拨出库单已创建");
  await loadOrderList();
};

// 删除当前选中的调拨出库单。
const handleDeleteOrder = async () => {
  if (!selectedOrder.value) return ElMessage.warning("请先选择调拨出库单");
  const confirmed = await ElMessageBox.confirm(`确认删除调拨出库单“${selectedOrder.value.transferOutNo}”吗？`, "删除确认", { type: "warning", confirmButtonText: "删除", cancelButtonText: "取消" }).catch(() => false);
  if (!confirmed) return;
  await removeBloodTransferOut({ ids: [selectedOrder.value.id] });
  ElMessage.success("调拨出库单已删除");
  await loadOrderList();
};

// 保存血袋多选结果，供批量操作使用。
const handleBagSelectionChange = (rows) => {
  selectedBags.value = rows;
};

// 扫描血袋号并刷新当前单据明细。
const handleScanBag = async () => {
  if (!selectedOrder.value) return ElMessage.warning("请先选择调拨出库单");
  const donationCode = bagKeyword.value.trim();
  if (!donationCode) return;
  await scanBloodTransferOutBag({ transferOutId: selectedOrder.value.id, donationCode });
  bagKeyword.value = "";
  selectedBags.value = [];
  ElMessage.success("血袋扫描成功");
  await loadBagList(selectedOrder.value.id);
};

// 将选中的血袋提交为已出库。
const handleConfirmOutbound = async () => {
  if (!selectedBags.value.length) return ElMessage.warning("请选择要确认出库的血袋");
  await confirmBloodTransferOut({ ids: selectedBags.value.map((item) => item.id) });
  selectedBags.value = [];
  ElMessage.success("确认出库成功");
  await loadBagList(selectedOrder.value.id);
};

// 将选中的血袋退回库存。
const handleReturnInventory = async () => {
  if (!selectedBags.value.length) return ElMessage.warning("请选择要退回库存的血袋");
  await returnBloodTransferOutStock({ ids: selectedBags.value.map((item) => item.id) });
  selectedBags.value = [];
  ElMessage.success("退回库存成功");
  await loadBagList(selectedOrder.value.id);
};

// 删除当前单据中选中的血袋。
const handleDeleteBags = async () => {
  if (!selectedBags.value.length) return ElMessage.warning("请选择要删除的血袋");
  const confirmed = await ElMessageBox.confirm(`确认删除选中的 ${selectedBags.value.length} 袋血液吗？`, "删除确认", { type: "warning", confirmButtonText: "删除", cancelButtonText: "取消" }).catch(() => false);
  if (!confirmed) return;
  await removeBloodTransferOutDetail({ ids: selectedBags.value.map((item) => item.id) });
  selectedBags.value = [];
  ElMessage.success("血袋已删除");
  await loadBagList(selectedOrder.value.id);
};

// 导出当前筛选条件下的全部调拨出库单。
const handleExport = () => {
  const dateRangeParams = getDateRangeParams();
  exportBloodTransferOut({
    pageNum: 1,
    pageSize: 999999,
    ...dateRangeParams,
    keyword: query.value.transferOutNo.trim()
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

.bag-search {
  width: 240px;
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

.transfer-dialog-form :deep(.el-input-group__append) {
  padding: 0 12px;
}

.is-negative {
  color: #e45656;
}
</style>
