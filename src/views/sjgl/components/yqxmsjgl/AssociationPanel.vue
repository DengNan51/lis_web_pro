<script setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import ShowTable from "@/components/showTable/index.vue";

const props = defineProps({
  view: { type: String, required: true },
  instrumentName: { type: String, required: true },
  projects: { type: Array, required: true },
  reagents: { type: Array, required: true },
  relatedRows: { type: Array, required: true },
  loading: { type: Boolean, default: false }
});
const emit = defineEmits(["add", "remove", "select"]);
const activeId = ref("");
const selectedRows = ref([]);
const sourceTableRef = ref();
const relationTableRef = ref();
const projectColumns = [
  { prop: "itemCode", label: "LIS编码", minWidth: 100 },
  { prop: "itemName", label: "LIS项目名称", minWidth: 180 },
  { prop: "itemNameShort", label: "简称", minWidth: 100 },
  { prop: "enName", label: "英文名称", minWidth: 100 }
];
const reagentColumns = [
  { prop: "productCode", label: "商品编码", minWidth: 120 },
  { prop: "productName", label: "商品名称", minWidth: 180 },
  { prop: "packageUnit", label: "单位", minWidth: 70 },
  { prop: "spec", label: "规格", minWidth: 110 }
];

// 试剂视角按实际业务展示商品来源和关联项目，修正原型的列内容错位。
const sourceRows = computed(() => (props.view == "project" ? props.projects : props.reagents));

// 按当前配置方向展示项目或试剂列。
const sourceColumns = computed(() => (props.view == "project" ? projectColumns : reagentColumns));

// 两个方向均支持逐条解除关系。
const relationColumns = computed(() => [
  ...(props.view == "project" ? reagentColumns : projectColumns),
  { prop: "operate", label: "操作", width: 80 }
]);

// 步骤标题同步当前选中的项目或试剂名称。
const activeName = computed(() => {
  const row = sourceRows.value.find((item) => (props.view == "project" ? item.itemId : item.productId) == activeId.value);
  return row ? (props.view == "project" ? row.itemName : row.productName) : "";
});

// 当前入口选中后清空右表勾选，避免跨项目或试剂删除关联。
const selectSource = (row) => {
  activeId.value = props.view == "project" ? row.itemId : row.productId;
  sourceTableRef.value.elTableRef.setCurrentRow(row);
  selectedRows.value = [];
  relationTableRef.value.elTableRef.clearSelection();
  emit("select", { view: props.view, sourceId: activeId.value });
};

// 保存右表勾选状态供删除操作使用。
const selectRelated = (rows) => {
  selectedRows.value = rows;
};

// 切换页签时默认选中首项，并同步表格高亮。
const resetSource = async () => {
  selectedRows.value = [];
  activeId.value = "";
  await nextTick();
  relationTableRef.value.elTableRef.clearSelection();
  sourceTableRef.value.elTableRef.setCurrentRow(sourceRows.value[0]);
  if (sourceRows.value.length) selectSource(sourceRows.value[0]);
  else emit("select", { view: props.view, sourceId: "" });
};

// 将新增关联的入口上下文交给父组件处理。
const addRelation = () => {
  emit("add", { view: props.view, sourceId: activeId.value });
};

// 只提交当前入口下勾选的关系，不直接修改父组件数据。
const removeRelations = (rows) => {
  emit("remove", { ids: rows.map((item) => item.id) });
  selectedRows.value = [];
  relationTableRef.value.elTableRef.clearSelection();
};

onMounted(resetSource);
watch(() => props.view, resetSource);
</script>

<template>
  <div class="association-steps">
    <section class="association-step">
      <div class="step-header">
        <span class="step-number">1</span>
        <span class="step-title">{{ view == "project" ? "选择仪器项目" : "选择关联试剂" }}</span>
        <span class="step-context">当前仪器：{{ instrumentName }}</span>
      </div>
      <div class="flex-1 min-h-0">
        <ShowTable
          ref="sourceTableRef"
          :key="view"
          :columns="sourceColumns"
          :data="sourceRows"
          :index-type="false"
          :pagination-is-show="false"
          :highlight-current-row="true"
          :row-key="view == 'project' ? 'itemId' : 'productId'"
          @handleRowClick="selectSource"
        />
      </div>
    </section>
    <section class="association-step">
      <div class="step-header">
        <span class="step-number">2</span>
        <span class="step-title">{{ view == "project" ? "配置关联试剂" : "试剂支持的项目" }}</span>
        <span class="step-context">{{ view == "project" ? "当前项目：" : "当前试剂：" }}{{ activeName }}</span>
        <div class="ml-auto flex items-center gap-[12px] shrink-0">
          <el-popconfirm
            v-if="selectedRows.length"
            title="确认解除选中的关联？"
            confirm-button-text="解除"
            cancel-button-text="取消"
            @confirm="removeRelations(selectedRows)"
          >
            <template #reference>
              <el-button link type="danger" :disabled="loading">解除所选（{{ selectedRows.length }}）</el-button>
            </template>
          </el-popconfirm>
          <el-button type="primary" :disabled="!activeId || loading" @click="addRelation">
            {{ view == "project" ? "添加试剂" : "添加项目" }}
          </el-button>
        </div>
      </div>
      <div v-loading="loading" class="flex-1 min-h-0">
        <ShowTable
          ref="relationTableRef"
          :key="view"
          :columns="relationColumns"
          :data="relatedRows"
          :index-type="false"
          :is-show-selection="true"
          :pagination-is-show="false"
          row-key="id"
          @handleSelectionChange="selectRelated"
        >
          <template #operate="{ row }">
            <el-popconfirm title="确认解除该关联？" confirm-button-text="解除" cancel-button-text="取消" @confirm="removeRelations([row])">
              <template #reference><el-button link type="danger" :disabled="loading">解除</el-button></template>
            </el-popconfirm>
          </template>
        </ShowTable>
      </div>
    </section>
  </div>
</template>

<style scoped>
.association-steps {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: auto;
}
.association-step {
  flex: 1;
  min-height: 220px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.step-header {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  flex-wrap: wrap;
}
.step-number {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--el-color-primary);
  color: white;
  text-align: center;
  line-height: 20px;
  font-size: 12px;
}
.step-title {
  font-size: 14px;
  font-weight: bold;
  color: #303133;
}
.step-context {
  color: #606266;
  font-size: 13px;
  max-width: 360px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
