<script setup>
import { computed, ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import HttpSelect from "@/components/httpSelect/httpSelect.vue";
import { ElMessage } from "element-plus";
import { getEnabledWarehouseList } from "@/api/server/sjgl/reagentBaseData";
import { getProductInstruments } from "@/api/server/sjgl/reagentRequisition";
import { getUserPage } from "@/api/server/xtsz/jcsjsz/yhgl";
import { getDirectOutStockBatch, saveDirectOut, updateDirectOut } from "@/api/server/sjgl/reagentAdjustment";

const emit = defineEmits(["submit"]);
const visible = ref(false);
const form = ref({});
const items = ref([]);
const warehouses = ref([]);
const receiverDefaults = ref([]);
const availableBatches = ref([]);
const saving = ref(false);
const loading = ref(false);
const readonly = ref(false);

// 每次打开弹窗重新查询，同一商品的各批次共用仪器选项。
const productInstruments = ref({});
let instrumentRequests = new Map();

// 根据商品 ID 查询仪器，同一商品已有查询时复用该请求。
const loadProductInstruments = async (productId) => {
  if (productInstruments.value[productId] || instrumentRequests.has(productId)) return;
  const requests = instrumentRequests;
  requests.set(productId, getProductInstruments(productId));
  try {
    const res = await requests.get(productId);
    if (res.code == 200 && requests == instrumentRequests) productInstruments.value[productId] = res.data;
  } finally {
    requests.delete(productId);
  }
};

// 切换库房清空已选批号，避免保留上一个库房的待出库内容。
const clearItems = async () => {
  items.value = [];
  availableBatches.value = [];
  const warehouseId = form.value.warehouseId;
  if (!warehouseId) return;
  const res = await getDirectOutStockBatch(warehouseId);
  if (res.code == 200 && warehouseId == form.value.warehouseId) availableBatches.value = res.data;
};

// 下拉选项使用真实仓库、人员数据，提交字段与接口一致。
const formConfig = computed(() => [
  {
    type: "select",
    prop: "outType",
    label: "出库方式",
    span: 12,
    labelPosition: "right",
    options: ["使用出库", "报损出库", "盘亏出库"].map((label, index) => ({ label, value: String(index + 1) }))
  },
  {
    type: "select",
    prop: "warehouseId",
    label: "出库库房",
    span: 12,
    labelPosition: "right",
    options: warehouses.value,
    events: { change: clearItems }
  },
  { type: "slot", prop: "receiverId", label: "领用人", span: 12, labelPosition: "right" },
  { type: "input", prop: "deptName", label: "使用部门", span: 12, labelPosition: "right" },
  { type: "input", prop: "remark", label: "出库说明", labelPosition: "right" }
]);

// 已出库仅查看保存的单据明细，修改时读取当前库存。
const open = async (row) => {
  if (loading.value || saving.value) return;
  loading.value = true;
  try {
    readonly.value = row?.status == "1";
    form.value = row
      ? {
          id: row.id,
          outType: row.outType,
          warehouseId: row.warehouseId,
          receiverId: row.receiverId,
          receiverName: row.receiverName,
          deptId: row.deptId,
          deptName: row.deptName,
          remark: row.remark
        }
      : { outType: "1", warehouseId: undefined, receiverId: undefined, deptName: "", remark: "" };
    receiverDefaults.value = row?.receiverId ? [{ id: row.receiverId, name: row.receiverName }] : [];
    items.value = [];
    availableBatches.value = [];
    productInstruments.value = {};
    instrumentRequests = new Map();
    visible.value = true;
    if (readonly.value) {
      warehouses.value = [{ label: row.warehouseName, value: row.warehouseId }];
      items.value = row.details.map((detail) => ({ ...detail, warehouseName: row.warehouseName }));
      return;
    }
    const warehouseRes = await getEnabledWarehouseList();
    if (warehouseRes.code == 200) warehouses.value = warehouseRes.data.map((item) => ({ label: item.warehouseName, value: item.id }));
    if (row) {
      const res = await getDirectOutStockBatch(row.warehouseId);
      if (res.code != 200) return;
      availableBatches.value = res.data;
      items.value = (row.details || []).map((detail) => {
        const stock = res.data.find((item) => item.id == detail.stockId);
        return {
          ...detail,
          ...stock,
          id: detail.stockId,
          stockQuantity: stock?.stockQuantity ?? 0,
          quantity: detail.quantity,
          instrumentId: detail.instrumentId,
          warehouseName: row.warehouseName
        };
      });
      await Promise.all(items.value.map((item) => loadProductInstruments(item.productId)));
    }
  } finally {
    loading.value = false;
  }
};

// 按库存批次和仪器区分明细，避免同一库存被不同仪器明细超量领用。
const getStockQuantity = (stockId) =>
  items.value.filter((item) => item.id == stockId).reduce((total, item) => total + (Number(item.quantity) || 0), 0);

// 加入批次后，加载该商品在仪器试剂中配置的启用仪器。
const addBatch = async (row) => {
  if (row.stockQuantity <= 0) return;
  items.value.push({
    ...row,
    quantity: 1,
    instrumentId: undefined,
    warehouseName: warehouses.value.find((item) => item.value == form.value.warehouseId)?.label
  });
  await loadProductInstruments(row.productId);
};

// 只移除当前批次和仪器组合对应的明细行。
const removeBatch = (index) => {
  items.value.splice(index, 1);
};

// 保存待确认单据后关闭弹窗并刷新记录。
const submit = async () => {
  if (readonly.value || saving.value || loading.value) return;
  if (!form.value.outType || !form.value.warehouseId || !items.value.length) {
    ElMessage.warning("请选择出库方式、出库库房并添加出库明细");
    return;
  }
  const invalidItem = items.value.find(
    (item) => !Number.isFinite(item.quantity) || item.quantity <= 0 || getStockQuantity(item.id) > item.stockQuantity
  );
  if (invalidItem) {
    const { productName, batchNo, quantity, stockQuantity, unit } = invalidItem;
    const reason = !Number.isFinite(quantity) || quantity <= 0 ? "出库数量须大于0" : "同批号出库总量不能超过现有库存";
    ElMessage.warning(
      `${productName}（批号：${batchNo}）：${reason}，当前输入：${quantity ?? "未填写"}${unit || ""}，现有库存：${stockQuantity}${unit || ""}`
    );
    return;
  }
  saving.value = true;
  try {
    const save = form.value.id ? updateDirectOut : saveDirectOut;
    const res = await save({
      ...form.value,
      receiverName: form.value.receiverId ? form.value.receiverName : undefined,
      details: items.value.map((item) => ({ stockId: item.id, quantity: item.quantity, instrumentId: item.instrumentId }))
    });
    if (res.code != 200) return;
    ElMessage.success("保存成功，请在列表中确认出库");
    visible.value = false;
    emit("submit");
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="readonly ? '查看出库单（直接出库）' : form.id ? '修改出库单（直接出库）' : '新增出库单（直接出库）'"
    width="1200px"
    append-to-body
    destroy-on-close
    :close-on-click-modal="false"
    :close-on-press-escape="!saving && !loading"
    :show-close="!saving && !loading"
  >
    <div v-loading="loading" class="max-h-[70vh] overflow-auto pr-[8px]">
      <div class="text-[14px] font-bold mb-[12px]">{{ readonly ? "出库信息" : "填写出库信息" }}</div>
      <CustomForm :form-data="form" :form-config="formConfig" :gutter="24" :disabled="readonly">
        <template #receiverId>
          <HttpSelect
            v-model="form.receiverId"
            :http-fn="getUserPage"
            :send-data="{ status: 1 }"
            :defaults="receiverDefaults"
            label="name"
            value="id"
            list-name="records"
            page-key="pageNum"
            page-size-key="pageSize"
            :default-page-size="20"
            clearable
            placeholder="不选则取当前登录人"
            @change="(rows) => (form.receiverName = rows[0]?.name)"
          />
        </template>
      </CustomForm>
      <div v-if="!readonly" class="text-[14px] font-bold my-[12px]">在库批号，双击加入待出库</div>
      <el-table v-if="!readonly" :data="availableBatches" border height="190px">
        <el-table-column show-overflow-tooltip prop="productName" label="商品名称" min-width="240" />
        <el-table-column prop="batchNo" label="批号" width="100" />
        <el-table-column prop="expiryDate" label="效期" width="120" />
        <el-table-column show-overflow-tooltip prop="stockQuantity" label="库存量" width="90" />
        <el-table-column prop="unit" label="单位" width="70" />
        <el-table-column prop="registrationNo" label="注册证" min-width="210" />
        <el-table-column show-overflow-tooltip prop="expiryDays" label="距效期天数" width="110">
          <template #default="{ row }">
            <span :class="{ 'text-red-500': row.expiryDays != null && row.expiryDays <= 30 }">{{ row.expiryDays }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="110" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :disabled="row.stockQuantity <= 0" @click="addBatch(row)">加入出库</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="text-[14px] font-bold my-[12px]">{{ readonly ? "出库明细" : "出库明细（填出库数量 / 单位 / 使用仪器）" }}</div>
      <el-table :data="items" border height="210px">
        <el-table-column show-overflow-tooltip prop="productName" label="商品名称" min-width="230" />
        <el-table-column prop="batchNo" label="批号" width="100" />
        <el-table-column v-if="!readonly" prop="stockQuantity" label="现有库存" width="100" />
        <el-table-column show-overflow-tooltip label="出库数量" width="145">
          <template #default="{ row }">
            <span v-if="readonly">{{ row.quantity }}</span>
            <el-input-number
              v-else
              v-model="row.quantity"
              :controls="false"
              :min="0"
              :max="row.stockQuantity - getStockQuantity(row.id) + row.quantity"
              class="!w-full"
            />
          </template>
        </el-table-column>
        <el-table-column show-overflow-tooltip prop="unit" label="单位" width="80" />
        <el-table-column label="使用仪器" min-width="170">
          <template #default="{ row, $index }">
            <span v-if="readonly">{{ row.instrumentName }}</span>
            <el-select v-else v-model="row.instrumentId" placeholder="请选择仪器" clearable>
              <el-option
                v-for="item in productInstruments[row.productId]"
                :key="item.id"
                :label="item.tname"
                :value="item.id"
                :disabled="items.some((detail, index) => index != $index && detail.id == row.id && detail.instrumentId == item.id)"
              />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column show-overflow-tooltip prop="warehouseName" label="库房" width="110" />
        <el-table-column v-if="!readonly" label="操作" width="80" fixed="right">
          <template #default="{ $index }"><el-button link type="danger" @click="removeBatch($index)">移除</el-button></template>
        </el-table-column>
      </el-table>
    </div>
    <template #footer>
      <el-button :disabled="saving || loading" @click="visible = false">{{ readonly ? "关闭" : "取消" }}</el-button>
      <el-button v-if="!readonly" type="primary" :loading="saving" :disabled="loading || !items.length" @click="submit">保存</el-button>
    </template>
  </el-dialog>
</template>
