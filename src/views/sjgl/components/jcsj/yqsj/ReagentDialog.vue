<script setup>
import { computed, nextTick, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import { getAllInstrumentProducts, removeInstrumentProducts, saveInstrumentProducts } from "@/api/server/sjgl/instrumentReagent";

const emit = defineEmits(["save"]);
const reagents = ref([]);
const instrumentId = ref();
const saving = ref(false);
const visible = ref(false);
const instrumentName = ref("");
const linkedTableRef = ref();
const availableTableRef = ref();
const originalRows = ref([]);
const draftRows = ref([]);
const linkedSelection = ref([]);
const availableSelection = ref([]);
const keyword = ref("");
const query = ref("");
const linkedPage = ref(1);
const linkedSize = ref(20);
const availablePage = ref(1);
const availableSize = ref(20);
const columns = [
  { prop: "productCode", label: "商品编码", minWidth: 120 },
  { prop: "productName", label: "商品名称", minWidth: 240 },
  { prop: "shortName", label: "简称", minWidth: 90 }
];

// 已关联试剂单独分页，编辑草稿与外部列表隔离。
const linkedRows = computed(() => draftRows.value.slice((linkedPage.value - 1) * linkedSize.value, linkedPage.value * linkedSize.value));

// 候选列表排除已关联项，按商品编码、名称和简称查询。
const availableRows = computed(() => {
  const text = query.value.trim().toLowerCase();
  return reagents.value.filter((item) => !draftRows.value.some((linked) => linked.productId == item.productId)
    && [item.productCode, item.productName, item.shortName].filter(Boolean).join(" ").toLowerCase().includes(text));
});

// 候选列表按接口返回的完整商品集合分页。
const availablePageRows = computed(() => availableRows.value.slice((availablePage.value - 1) * availableSize.value, availablePage.value * availableSize.value));

// 打开时复制当前仪器关联，保存前的操作不改变外部数据。
const open = async (instrument, rows) => {
  const available = await getAllInstrumentProducts(instrument.id, true);
  instrumentId.value = instrument.id;
  instrumentName.value = instrument.tname;
  reagents.value = [...rows, ...available];
  originalRows.value = rows.map((item) => ({ ...item }));
  draftRows.value = rows.map((item) => ({ ...item }));
  keyword.value = "";
  query.value = "";
  linkedPage.value = 1;
  availablePage.value = 1;
  linkedSelection.value = [];
  availableSelection.value = [];
  visible.value = true;
};

// 数据移动后清空两表勾选，防止重复移动已处理的记录。
const clearSelection = async () => {
  linkedSelection.value = [];
  availableSelection.value = [];
  await nextTick();
  linkedTableRef.value.elTableRef.clearSelection();
  availableTableRef.value.elTableRef.clearSelection();
};

// 记录已关联表的勾选项。
const selectLinked = (rows) => {
  linkedSelection.value = rows;
};

// 记录候选表的勾选项。
const selectAvailable = (rows) => {
  availableSelection.value = rows;
};

// 将右侧候选加入左侧草稿，加入后两表回到第一页。
const addRows = () => {
  draftRows.value.push(...availableSelection.value.map((item) => ({ ...item })));
  linkedPage.value = 1;
  availablePage.value = 1;
  clearSelection();
};

// 移除左侧勾选项，试剂自动回到右侧候选列表。
const removeRows = () => {
  const ids = linkedSelection.value.map((item) => item.productId);
  draftRows.value = draftRows.value.filter((item) => !ids.includes(item.productId));
  linkedPage.value = 1;
  availablePage.value = 1;
  clearSelection();
};

// 查询只影响候选列表，保留左侧尚未保存的草稿。
const search = () => {
  query.value = keyword.value;
  availablePage.value = 1;
  clearSelection();
};

// 重置回打开弹窗时的关联，并清空查询和勾选。
const reset = () => {
  draftRows.value = originalRows.value.map((item) => ({ ...item }));
  keyword.value = "";
  query.value = "";
  linkedPage.value = 1;
  availablePage.value = 1;
  clearSelection();
};

// 切换已关联表分页时清空勾选。
const changeLinkedPage = ({ page, size }) => {
  linkedPage.value = page;
  linkedSize.value = size;
  clearSelection();
};

// 切换候选表分页时清空勾选。
const changeAvailablePage = ({ page, size }) => {
  availablePage.value = page;
  availableSize.value = size;
  clearSelection();
};

// 只有保存才提交草稿，关闭弹窗直接丢弃本次修改。
const save = async () => {
  saving.value = true;
  try {
    const productIds = draftRows.value.filter((item) => !originalRows.value.some((row) => row.productId == item.productId)).map((item) => item.productId);
    const ids = originalRows.value.filter((item) => !draftRows.value.some((row) => row.productId == item.productId)).map((item) => item.id);
    if (productIds.length) await saveInstrumentProducts({ instrumentId: instrumentId.value, productIds });
    if (ids.length) await removeInstrumentProducts({ ids });
    visible.value = false;
    emit("save");
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="添加关联试剂" width="90%" append-to-body destroy-on-close :close-on-click-modal="false" :close-on-press-escape="!saving" :show-close="!saving">
    <div v-loading="saving" class="flex gap-[16px] h-[60vh] min-h-[360px]">
      <div class="flex-1 min-w-0 flex flex-col gap-[8px]">
        <div class="h-[32px] flex items-center text-[14px] font-bold text-[#303133]">{{ instrumentName }}关联试剂（{{ draftRows.length }}）</div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="linkedTableRef" :columns="columns" :data="linkedRows" :is-show-selection="true" :pagination-is-show="false" row-key="productId" @handleSelectionChange="selectLinked" />
        </div>
        <Pagination :total="draftRows.length" :page="linkedPage" :size="linkedSize" layout="total, prev, pager, next" @onChange="changeLinkedPage" />
      </div>
      <div class="flex flex-col justify-center gap-[16px]">
        <el-button type="primary" :disabled="!availableSelection.length" @click="addRows">&lt; 加入</el-button>
        <el-button class="!ml-0" :disabled="!linkedSelection.length" @click="removeRows">&gt; 移除</el-button>
      </div>
      <div class="flex-1 min-w-0 flex flex-col gap-[8px]">
        <div class="flex items-center gap-[12px]">
          <el-input v-model="keyword" placeholder="请输入商品编码/名称/简称" clearable @keyup.enter="search" @clear="search" />
          <el-button type="primary" @click="search">查询</el-button>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="availableTableRef" :columns="columns" :data="availablePageRows" :is-show-selection="true" :pagination-is-show="false" row-key="productId" @handleSelectionChange="selectAvailable" />
        </div>
        <Pagination :total="availableRows.length" :page="availablePage" :size="availableSize" layout="total, prev, pager, next" @onChange="changeAvailablePage" />
      </div>
    </div>
    <template #footer>
      <el-button :disabled="saving" @click="reset">重置</el-button>
      <el-button :disabled="saving" @click="visible = false">关闭</el-button>
      <el-button type="primary" :loading="saving" @click="save">保存</el-button>
    </template>
  </el-dialog>
</template>
