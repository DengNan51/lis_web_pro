<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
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
const view = ref("project");
const relationDetail = ref({});
const instrumentColumns = [
  { prop: "tname", label: "仪器名称", minWidth: 130 },
  { prop: "code", label: "仪器编码", width: 100 }
];

// 按仪器接口的名称、简称和编码检索。
const filteredInstruments = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  return instruments.value.filter((item) => [item.tname, item.nameShort, item.code].filter(Boolean).join(" ").toLowerCase().includes(text));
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
  relationDetail.value = {};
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
  if (currentContext.value.view != context.view || currentContext.value.sourceId != context.sourceId) relationDetail.value = {};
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
    relationDetail.value = res.data;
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
  dialogRef.value.open(context.view, res.data);
};

// 原型逐条添加关联，仅提交接口支持的字段。
const saveRelation = async (row) => {
  const context = pendingRelation.value;
  if (context.view == "project") {
    await saveItemProduct({ instrumentId: context.instrumentId, itemId: context.sourceId, productId: row.productId, singleDosage: row.singleDosage });
  } else {
    await saveProductItem({ instrumentId: context.instrumentId, productId: context.sourceId, itemId: row.itemId });
  }
};

// 添加成功后刷新详情，弹窗保持打开以便继续配置。
const afterSave = async () => {
  await loadRelations(currentContext.value);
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
  <div class="association-page h-full flex flex-col bg-white">
    <!-- 基础数据页标题栏统一高度、间距和文字行高。 -->
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <span class="text-[14px] font-bold text-[#303133]">仪器项目试剂关联</span>
    </div>
    <div class="flex flex-1 min-h-0">
      <div class="association-instruments">
        <el-input v-model="keyword" :prefix-icon="Search" placeholder="仪器名称/简称" clearable />
        <div class="flex-1 min-h-0">
          <ShowTable ref="instrumentTableRef" :columns="instrumentColumns" :data="filteredInstruments" :index-type="false" :pagination-is-show="false" :highlight-current-row="true" row-key="id" @handleRowClick="selectInstrument" />
        </div>
      </div>
      <div v-loading="sourceLoading" class="flex flex-col flex-1 min-w-0 min-h-0 px-[16px] py-[8px]">
        <!-- Tab 仅切换右侧关联配置视角，左侧仪器列表共用。 -->
        <el-tabs v-model="view" class="association-tabs shrink-0">
          <el-tab-pane label="按项目配置" name="project" />
          <el-tab-pane label="按试剂配置" name="reagent" />
        </el-tabs>
        <div class="flex-1 min-h-0">
          <AssociationPanel v-if="activeInstrument.id && !sourceLoading" :key="activeInstrument.id" :view="view" :instrument-name="activeInstrument.tname" :projects="projects" :reagents="reagents" :related-rows="relatedRows" :loading="relationLoading" @select="loadRelations" @add="openAssociation" @remove="removeRelations" />
        </div>
      </div>
    </div>
    <AssociationDialog ref="dialogRef" :detail="relationDetail" :related-rows="relatedRows" :loading="relationLoading" :save-relation="saveRelation" :refresh-relations="afterSave" :remove-relations="removeRelations" />
  </div>
</template>

<style scoped>
.association-tabs :deep(.el-tabs__header) { margin: 0 0 8px; }
.association-instruments { width: 280px; flex-shrink: 0; display: flex; flex-direction: column; gap: 8px; padding: 8px; border-right: 1px solid #e5e6eb; }
</style>
