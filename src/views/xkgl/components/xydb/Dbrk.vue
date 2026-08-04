<template>
  <div class="transfer-page">
    <div class="query-panel">
      <el-form :model="query" inline @submit.prevent>
        <el-form-item label="创建时间">
          <el-date-picker v-model="query.dateRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" clearable />
        </el-form-item>
        <el-form-item label="入库单号">
          <el-input v-model="query.orderNo" placeholder="请输入调拨入库单号" clearable :prefix-icon="Search" @keyup.enter="handleSearch" />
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
          <el-button type="primary" :icon="Plus" @click="openCreate">新增调拨入库</el-button>
          <el-button :icon="Edit" :disabled="!selectedOrder" @click="openEdit">编辑</el-button>
          <el-button type="danger" plain :disabled="!selectedOrder" @click="handleDeleteOrder">删除</el-button>
          <el-button plain :icon="Download" @click="handleExport">导出</el-button>
        </div>
      </div>

      <el-table ref="orderTableRef" class="data-table" :data="visibleOrders" row-key="id" height="100%" border highlight-current-row empty-text="暂无调拨入库单" @current-change="handleOrderChange">
        <el-table-column type="index" label="序号" width="64" align="center" />
        <el-table-column prop="orderNo" label="调拨入库单号" min-width="150" show-overflow-tooltip />
        <el-table-column prop="operator" label="操作人" min-width="120" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="创建时间" min-width="170" />
        <el-table-column prop="receiver" label="接收人" min-width="120" show-overflow-tooltip />
        <el-table-column prop="receiveTime" label="接收时间" min-width="170" />
        <el-table-column prop="source" label="调入来源" min-width="160" show-overflow-tooltip />
        <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
      </el-table>

      <div class="pagination-row">
        <span>共 {{ filteredOrders.length }} 条</span>
        <el-pagination v-model:current-page="orderPage" v-model:page-size="orderPageSize" :page-sizes="[10, 20, 50]" layout="sizes, prev, pager, next, jumper" :total="filteredOrders.length" background @size-change="handleOrderPageSizeChange" @current-change="handleOrderPageChange" />
      </div>
    </section>

    <section class="data-section bag-section">
      <div class="section-heading">
        <div>
          <h3>血袋明细</h3>
          <span>{{ selectedOrder ? selectedOrder.orderNo : "请选择一张入库单" }}</span>
        </div>
        <div class="section-actions flex gap-2">
          <el-button :icon="CircleCheck" :disabled="!selectedBags.length" @click="handleReceiveBags">血袋接收</el-button>
          <el-button type="primary" :icon="Download" :disabled="!selectedBags.length" @click="handleConfirmInbound">确认入库</el-button>
          <el-button type="danger" plain :disabled="!selectedBags.length" @click="handleDeleteBags">删除</el-button>
          <el-input v-model="bagKeyword" class="bag-search" placeholder="扫描或输入血袋号/产品码" clearable :prefix-icon="Search" />
        </div>
      </div>

      <el-table class="data-table" :data="filteredBags" row-key="id" height="100%" border empty-text="请选择入库单查看血袋" @selection-change="handleBagSelectionChange">
        <el-table-column type="selection" width="48" align="center" />
        <el-table-column type="index" label="序号" width="64" align="center" />
        <el-table-column prop="status" label="入库状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status == '已入库' ? 'success' : row.status == '已接收' ? 'primary' : 'warning'" effect="light">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="bloodCode" label="血袋号" min-width="145" />
        <el-table-column prop="productCode" label="产品码" min-width="110" />
        <el-table-column prop="bloodName" label="血袋名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="volume" label="血量" width="72" align="center" />
        <el-table-column prop="unit" label="单位" width="72" align="center" />
        <el-table-column prop="abo" label="ABO" width="80" align="center" />
        <el-table-column prop="rhd" label="RhD" width="80" align="center">
          <template #default="{ row }">
            <span :class="{ 'is-negative': row.rhd == '阴性' }">{{ row.rhd }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="价格" width="90" align="right" />
        <el-table-column prop="expiryTime" label="失效时间" min-width="160" />
        <el-table-column prop="preparationTime" label="制备时间" min-width="160" />
        <el-table-column prop="temperature" label="血袋温度" width="100" />
        <el-table-column prop="operator" label="入库人" width="100" />
        <el-table-column prop="" label="入库时间" width="100" />
        <el-table-column prop="" label="备注" width="100" />
      </el-table>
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
import { computed, ref } from "vue";
import { CircleCheck, Download, Edit, Plus, Refresh, Search } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import BloodBagReceiveDialog from "./BloodBagReceiveDialog.vue";

// 创建调拨入库页面使用的血袋演示数据。
const createBag = (index, orderId, status, abo, rhd) => ({
  id: `${orderId}-bag-${index}`,
  orderId,
  status,
  bloodCode: `0291126012${String(index).padStart(2, "0")}`,
  productCode: "P0065V00",
  bloodName: "去白细胞悬浮红细胞",
  volume: "2",
  unit: "U",
  abo,
  rhd,
  price: "122.00",
  expiryTime: "2026-04-10 13:01",
  preparationTime: "2026-04-03 13:01",
  temperature: "4.2°C",
  operator: status == "已入库" ? "当前用户" : ""
});

// 创建调拨入库页面使用的单据演示数据。
const createOrder = (index) => {
  const id = `in-${index}`;
  return {
    id,
    orderNo: `B261212${String(index).padStart(4, "0")}`,
    operator: "当前用户",
    createdAt: "2026-04-03 13:01:00",
    receiver: "库房值班员",
    receiveTime: "2026-04-03 13:01:00",
    source: "和硕县妇幼保健院",
    remark: index == 3 ? "常规调拨" : "",
    bags: [createBag(1, id, "未入库", "AB型", "阳性"), createBag(2, id, index == 3 ? "已入库" : "未入库", "A型", "阳性"), createBag(3, id, index == 3 ? "已入库" : "未入库", "B型", "阳性"), createBag(4, id, "未入库", "O型", "阴性")]
  };
};

const orderList = ref(Array.from({ length: 8 }, (_, index) => createOrder(index + 1)));
const query = ref({ dateRange: [], orderNo: "" });
const appliedQuery = ref({ dateRange: [], orderNo: "" });
const orderPage = ref(1);
const orderPageSize = ref(10);
const selectedOrder = ref();
const selectedBags = ref([]);
const bagKeyword = ref("");
const orderTableRef = ref();
const formRef = ref();
const bloodBagReceiveDialogRef = ref();
const dialogVisible = ref(false);
const editingOrderId = ref("");
const dialogForm = ref({});

// 按已提交的查询条件过滤单据，避免输入时频繁改变当前选中结果。
const filteredOrders = computed(() =>
  orderList.value.filter((item) => {
    const orderNoMatched = !appliedQuery.value.orderNo || item.orderNo.includes(appliedQuery.value.orderNo);
    const range = appliedQuery.value.dateRange;
    const dateMatched = !range.length || (item.createdAt.slice(0, 10) >= range[0] && item.createdAt.slice(0, 10) <= range[1]);
    return orderNoMatched && dateMatched;
  })
);

// 根据分页状态计算当前单据页的数据。
const visibleOrders = computed(() => {
  const start = (orderPage.value - 1) * orderPageSize.value;
  return filteredOrders.value.slice(start, start + orderPageSize.value);
});

// 根据选中单据和血袋号过滤明细。
const filteredBags = computed(() => {
  const bags = selectedOrder.value ? selectedOrder.value.bags : [];
  const keyword = bagKeyword.value.trim();
  if (!keyword) return bags;
  return bags.filter((item) => item.bloodCode.includes(keyword) || item.productCode.includes(keyword));
});

// 计算弹窗标题，区分新增和编辑状态。
const dialogTitle = computed(() => (editingOrderId.value ? "编辑调拨入库" : "新增调拨入库"));

// 创建新增和编辑调拨入库单共用的表单初始值。
const createDialogForm = () => ({ receiver: "", receiveTime: "", source: "", remark: "" });

// 配置调拨入库新增/编辑弹窗的表单字段、来源选项和校验规则。
const formConfig = [
  { type: "input", label: "接收人", labelPosition: "left", prop: "receiver", span: 12, rules: [{ required: true, message: "请输入接收人", trigger: "blur" }], attrs: { placeholder: "请输入", clearable: true } },
  { type: "date", label: "接收时间", labelPosition: "left", prop: "receiveTime", span: 12, rules: [{ required: true, message: "请选择接收时间", trigger: "change" }], attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择", clearable: true } },
  { type: "select", label: "调入来源", labelPosition: "left", prop: "source", span: 12, rules: [{ required: true, message: "请选择调入来源", trigger: "change" }], options: [{ label: "和硕县妇幼保健院", value: "和硕县妇幼保健院" }], attrs: { placeholder: "请选择", clearable: true } },
  { type: "input", label: "备注", labelPosition: "left", prop: "remark", span: 24, attrs: { type: "textarea", rows: 4, placeholder: "请输入备注", maxlength: 200, showWordLimit: true } }
];

// 提交筛选条件并刷新当前单据和血袋明细。
const handleSearch = () => {
  appliedQuery.value = {
    dateRange: query.value.dateRange ? [...query.value.dateRange] : [],
    orderNo: query.value.orderNo.trim()
  };
  orderPage.value = 1;
  selectedOrder.value = filteredOrders.value[0];
  selectedBags.value = [];
  orderTableRef.value?.setCurrentRow?.(selectedOrder.value);
};

// 清空筛选条件并恢复默认单据列表。
const handleReset = () => {
  query.value = { dateRange: [], orderNo: "" };
  handleSearch();
};

// 切换当前单据并同步清空血袋选择状态。
const handleOrderChange = (row) => {
  selectedOrder.value = row;
  selectedBags.value = [];
  bagKeyword.value = "";
};

// 切换单据分页并默认选中当前页第一条单据。
const handleOrderPageChange = (page) => {
  orderPage.value = page;
  selectedOrder.value = visibleOrders.value[0];
  selectedBags.value = [];
};

// 修改单据分页大小并回到第一页。
const handleOrderPageSizeChange = (size) => {
  orderPageSize.value = size;
  orderPage.value = 1;
  selectedOrder.value = visibleOrders.value[0];
  selectedBags.value = [];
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
    receiver: selectedOrder.value.receiver,
    receiveTime: selectedOrder.value.receiveTime,
    source: selectedOrder.value.source,
    remark: selectedOrder.value.remark
  };
  dialogVisible.value = true;
};

// 校验并保存新增或编辑的调拨入库单。
const handleDialogConfirm = async () => {
  const valid = await formRef.value?.validate?.((isValid) => isValid);
  if (!valid) return;
  if (editingOrderId.value) {
    const target = orderList.value.find((item) => item.id == editingOrderId.value);
    Object.assign(target, dialogForm.value);
    ElMessage.success("调拨入库单已更新");
  } else {
    const id = `in-${Date.now()}`;
    const newOrder = {
      id,
      orderNo: `B${Date.now()}`,
      operator: "当前用户",
      createdAt: "2026-04-03 13:01:00",
      receiveTime: dialogForm.value.receiveTime,
      receiver: dialogForm.value.receiver,
      source: dialogForm.value.source,
      remark: dialogForm.value.remark,
      bags: []
    };
    orderList.value.unshift(newOrder);
    ElMessage.success("调拨入库单已创建");
  }
  dialogVisible.value = false;
  handleSearch();
};

// 删除当前选中的调拨入库单。
const handleDeleteOrder = () => {
  if (!selectedOrder.value) return ElMessage.warning("请先选择调拨入库单");
  ElMessageBox.confirm(`确认删除调拨入库单“${selectedOrder.value.orderNo}”吗？`, "删除确认", { type: "warning", confirmButtonText: "删除", cancelButtonText: "取消" })
    .then(() => {
      orderList.value = orderList.value.filter((item) => item.id != selectedOrder.value.id);
      selectedOrder.value = filteredOrders.value[0];
      selectedBags.value = [];
      ElMessage.success("调拨入库单已删除");
    })
    .catch(() => {});
};

// 保存血袋多选结果，供批量操作使用。
const handleBagSelectionChange = (rows) => {
  selectedBags.value = rows;
};

// 打开独立的血袋接收弹窗，单袋表单默认加载当前选中的血液。
const handleReceiveBags = () => {
  if (selectedBags.value.length > 1) return ElMessage.warning("血袋接收请一次选择一袋血液");
  bloodBagReceiveDialogRef.value?.open(selectedBags.value[0]);
};

// 接收弹窗保存后回写当前血袋明细，并更新入库状态。
const handleBloodBagReceiveConfirm = (formData) => {
  const target = selectedOrder.value?.bags.find((item) => item.id == formData.id);
  if (!target) return;
  Object.assign(target, {
    status: "已接收",
    bloodCode: formData.donationCode,
    productCode: formData.componentCode,
    volume: formData.volume,
    unit: formData.unit,
    abo: formData.abo,
    rhd: formData.rhd,
    bloodName: formData.bloodComponent,
    price: formData.price,
    expiryTime: formData.expiryTime,
    preparationTime: formData.preparationTime,
    temperature: formData.temperature ? `${formData.temperature}°C` : "",
    source: formData.source,
    remark: formData.remark,
    operator: "当前用户"
  });
  selectedBags.value = [];
  ElMessage.success("血袋接收成功");
};

// 将选中的血袋标记为已入库。
const handleConfirmInbound = () => {
  selectedBags.value.forEach((item) => {
    item.status = "已入库";
    item.operator = "当前用户";
  });
  ElMessage.success(`已确认 ${selectedBags.value.length} 袋血液入库`);
  selectedBags.value = [];
};

// 删除当前单据中选中的血袋。
const handleDeleteBags = () => {
  if (!selectedOrder.value) return;
  ElMessageBox.confirm(`确认删除选中的 ${selectedBags.value.length} 袋血液吗？`, "删除确认", { type: "warning", confirmButtonText: "删除", cancelButtonText: "取消" })
    .then(() => {
      const selectedIds = selectedBags.value.map((item) => item.id);
      selectedOrder.value.bags = selectedOrder.value.bags.filter((item) => !selectedIds.includes(item.id));
      selectedBags.value = [];
      ElMessage.success("血袋已删除");
    })
    .catch(() => {});
};

// 将筛选后的调拨入库单导出为 CSV 文件。
const handleExport = () => {
  const header = ["序号", "调拨入库单号", "操作人", "创建时间", "接收人", "接收时间", "调入来源", "备注"];
  const rows = filteredOrders.value.map((item, index) => [index + 1, item.orderNo, item.operator, item.createdAt, item.receiver, item.receiveTime, item.source, item.remark]);
  const csv = [header, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "调拨入库单.csv";
  link.click();
  URL.revokeObjectURL(url);
};

handleSearch();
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

.is-negative {
  color: #e45656;
}
</style>
