<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import AssociationPanel from "./AssociationPanel.vue";
import AssociationDialog from "./AssociationDialog.vue";
import { yqsz_yqxm_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { getAllInstrumentProducts, getInstrumentList, getItemProductDetail, getItemProductOptions, getProductItemDetail, getProductItemOptions, removeItemProducts, saveItemProduct, saveProductItem } from "@/api/server/sjgl/instrumentReagent";

const instrumentTableRef = ref();
const dialogRef = ref();
const keyword = ref("");
const pendingRelation = ref({});
const instruments = ref([]);
const activeInstrument = ref({});
const projects = ref([]);
const reagents = ref([]);
const relatedRows = ref([]);
const sourceLoading = ref(false);
const relationLoading = ref(false);
const currentContext = ref({});
const instrumentColumns = [
  { prop: "code", label: "仪器编码", width: 100 },
  { prop: "tname", label: "仪器名称", minWidth: 150 }
];
const projectColumns = [
  { prop: "itemCode", label: "LIS编码", minWidth: 100 },
  { prop: "itemName", label: "项目名称", minWidth: 220 },
  { prop: "itemNameShort", label: "项目简称", minWidth: 100 },
  { prop: "enName", label: "英文名称", minWidth: 100 }
];
const reagentColumns = [
  { prop: "productCode", label: "商品编码", minWidth: 130 },
  { prop: "productName", label: "商品名称", minWidth: 220 },
  { prop: "packageUnit", label: "单位", minWidth: 80 },
  { prop: "spec", label: "规格", minWidth: 120 },
  { prop: "singleDosage", label: "单次用量", minWidth: 120 }
];

// 按接口返回的仪器名称或编码检索。
const filteredInstruments = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  return instruments.value.filter((item) => `${item.code} ${item.tname}`.toLowerCase().includes(text));
});

// 仪器项目逐页读取，使用接口itemId作为项目标识。
const loadProjects = async (instrumentId) => {
  const rows = [];
  let pageNum = 1;
  let total = 0;
  do {
    const res = await yqsz_yqxm_getTableList({ instrumentId, pageNum, pageSize: 100 });
    rows.push(...res.data.records);
    total = res.data.total;
    pageNum += 1;
  } while (rows.length < total);
  return rows;
};

// 切换仪器重新加载项目和试剂，旧请求不得覆盖当前仪器。
const selectInstrument = async (row) => {
  activeInstrument.value = row;
  sourceLoading.value = true;
  projects.value = [];
  reagents.value = [];
  relatedRows.value = [];
  currentContext.value = {};
  try {
    const [itemRows, productRows] = await Promise.all([loadProjects(row.id), getAllInstrumentProducts(row.id)]);
    if (row.id != activeInstrument.value.id) return;
    projects.value = itemRows;
    reagents.value = productRows;
  } finally {
    if (row.id == activeInstrument.value.id) sourceLoading.value = false;
  }
};

// 两个方向分别查询详情，保留关联记录ID用于删除。
const loadRelations = async (context) => {
  currentContext.value = context;
  relatedRows.value = [];
  relationLoading.value = false;
  if (!context.sourceId) return;
  const instrumentId = activeInstrument.value.id;
  relationLoading.value = true;
  try {
    const res = await (context.view == "project" ? getItemProductDetail : getProductItemDetail)({ instrumentId, ...(context.view == "project" ? { itemId: context.sourceId } : { productId: context.sourceId }) });
    if (instrumentId != activeInstrument.value.id || currentContext.value.view != context.view || currentContext.value.sourceId != context.sourceId) return;
    relatedRows.value = context.view == "project" ? res.data.productList : res.data.itemList;
  } finally {
    if (instrumentId == activeInstrument.value.id && currentContext.value.view == context.view && currentContext.value.sourceId == context.sourceId) relationLoading.value = false;
  }
};

// 可添加范围由接口限定为当前仪器已关联、当前入口尚未关联的记录。
const openAssociation = async (context) => {
  const instrumentId = activeInstrument.value.id;
  const projectView = context.view == "project";
  const res = await (projectView ? getItemProductOptions : getProductItemOptions)({ instrumentId, ...(projectView ? { itemId: context.sourceId } : { productId: context.sourceId }) });
  if (instrumentId != activeInstrument.value.id || context.sourceId != currentContext.value.sourceId || context.view != currentContext.value.view) return;
  pendingRelation.value = { ...context, instrumentId };
  dialogRef.value.open(projectView ? "新增关联试剂" : "新增关联项目", projectView ? reagentColumns : projectColumns, res.data, projectView ? "productId" : "itemId");
};

// 接口一次保存一条关联，弹窗逐条提交已勾选记录。
const saveRelation = async (row) => {
  const context = pendingRelation.value;
  if (context.view == "project") {
    await saveItemProduct({ instrumentId: context.instrumentId, itemId: context.sourceId, productId: row.productId, singleDosage: row.singleDosage });
  } else {
    await saveProductItem({ instrumentId: context.instrumentId, productId: context.sourceId, itemId: row.itemId });
  }
};

// 每条保存完成后刷新当前方向，双向列表均从接口读取。
const afterSave = () => {
  loadRelations(currentContext.value);
};

// 只移除勾选的关联记录，不删除项目或商品。
const removeRelations = async ({ ids }) => {
  relationLoading.value = true;
  try {
    await removeItemProducts({ ids });
    ElMessage.success("删除关联成功");
    await loadRelations(currentContext.value);
  } finally {
    relationLoading.value = false;
  }
};

// 初始化高亮原型中的第一台仪器。
onMounted(async () => {
  const res = await getInstrumentList({ status: 1 });
  instruments.value = res.data;
  if (instruments.value.length) await selectInstrument(instruments.value[0]);
  await nextTick();
  if (activeInstrument.value.id) instrumentTableRef.value.elTableRef.setCurrentRow(activeInstrument.value);
});
</script>

<template>
  <div class="h-full flex flex-col bg-white">
    <div class="flex items-center justify-between px-[16px] py-[8px] border-b border-[#e5e6eb]">
      <span class="text-[14px] font-bold text-[#303133]">仪器项目试剂关联</span>
      <span class="text-[14px] text-[#606266]">{{ activeInstrument.tname }}</span>
    </div>
    <div class="flex flex-1 min-h-0">
      <div class="w-[280px] shrink-0 flex flex-col gap-[8px] p-[8px] border-r border-[#e5e6eb]">
        <el-input v-model="keyword" placeholder="请输入仪器名称/编码" clearable />
        <div class="flex-1 min-h-0">
          <ShowTable ref="instrumentTableRef" :columns="instrumentColumns" :data="filteredInstruments" :index-type="false" :pagination-is-show="false" :highlight-current-row="true" row-key="id" @handleRowClick="selectInstrument" />
        </div>
      </div>
      <div v-loading="sourceLoading" class="flex-1 min-w-0">
        <AssociationPanel v-if="activeInstrument.id && !sourceLoading" :key="activeInstrument.id" :projects="projects" :reagents="reagents" :related-rows="relatedRows" :loading="relationLoading" @select="loadRelations" @add="openAssociation" @remove="removeRelations" />
      </div>
    </div>
    <AssociationDialog ref="dialogRef" :save-relation="saveRelation" @save="afterSave" />
  </div>
</template>
