<script setup>
import { computed, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage } from "element-plus";

const props = defineProps({ saveRelation: { type: Function, required: true } });
const emit = defineEmits(["save"]);
const saving = ref(false);
const rowKey = ref("");
const visible = ref(false);
const title = ref("");
const columns = ref([]);
const rows = ref([]);
const keyword = ref("");
const selectedRows = ref([]);
const tableRef = ref();

// 候选项目或试剂按本页已提供的编码、名称和简称进行检索。
const filteredRows = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  return rows.value.filter((item) => [item.itemCode, item.itemName, item.itemNameShort, item.enName, item.shortName, item.productCode, item.productName]
    .filter(Boolean).join(" ").toLowerCase().includes(text));
});

// 每次打开重新载入未关联候选，关闭弹窗不提交勾选内容。
const open = (dialogTitle, tableColumns, candidates, key) => {
  title.value = dialogTitle;
  columns.value = tableColumns;
  rows.value = candidates.map((item) => ({ ...item }));
  rowKey.value = key;
  keyword.value = "";
  selectedRows.value = [];
  visible.value = true;
};

// 保存当前勾选，表格不直接改变外部关联。
const selectRows = (items) => {
  selectedRows.value = items;
};

// 搜索变化后清空勾选，避免提交已被筛选隐藏的候选。
const clearSelection = () => {
  selectedRows.value = [];
  tableRef.value.elTableRef.clearSelection();
};

// 逐条保存，成功的候选立即移出，失败时保留尚未保存的勾选项。
const save = async () => {
  saving.value = true;
  try {
    for (const row of [...selectedRows.value]) {
      await props.saveRelation(row);
      rows.value = rows.value.filter((item) => item[rowKey.value] != row[rowKey.value]);
      selectedRows.value = selectedRows.value.filter((item) => item[rowKey.value] != row[rowKey.value]);
      emit("save");
    }
    ElMessage.success("新增关联成功");
    visible.value = false;
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" :title="title" width="900px" append-to-body destroy-on-close :close-on-click-modal="false" :close-on-press-escape="!saving" :show-close="!saving">
    <div v-loading="saving" class="flex flex-col gap-[12px] h-[50vh] min-h-[300px]">
      <el-input v-model="keyword" placeholder="请输入名称/编码/简称" clearable @input="clearSelection" @clear="clearSelection" />
      <div class="flex-1 min-h-0">
        <ShowTable ref="tableRef" :columns="columns" :data="filteredRows" :index-type="false" :is-show-selection="true" :pagination-is-show="false" :row-key="rowKey" @handleSelectionChange="selectRows">
          <template #singleDosage="{ row }">
            <el-input v-model="row.singleDosage" placeholder="请输入" />
          </template>
        </ShowTable>
      </div>
    </div>
    <template #footer>
      <el-button :disabled="saving" @click="visible = false">关闭</el-button>
      <el-button type="primary" :loading="saving" :disabled="!selectedRows.length" @click="save">保存</el-button>
    </template>
  </el-dialog>
</template>
