<script setup>
import { computed, ref } from "vue";
import { Delete, Search } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";

const props = defineProps({
  detail: { type: Object, required: true },
  relatedRows: { type: Array, required: true },
  loading: { type: Boolean, default: false },
  saveRelation: { type: Function, required: true },
  refreshRelations: { type: Function, required: true },
  removeRelations: { type: Function, required: true }
});
const visible = ref(false);
const view = ref("project");
const saving = ref(false);
const rows = ref([]);
const keyword = ref("");
const selectedId = ref("");
const selectedRow = ref({});

// 关联方向决定弹窗标题及候选记录的接口主键。
const projectView = computed(() => view.value == "project");
// 标题始终使用当前详情中的项目或商品名称。
const title = computed(() => projectView.value ? `关联试剂-${props.detail.itemName}` : `关联项目-${props.detail.productName}`);
// 添加和解除期间禁用重复操作及弹窗关闭。
const busy = computed(() => saving.value || props.loading);
// 按编码、名称、简称过滤当前尚未关联的候选。
const filteredRows = computed(() => {
  const text = keyword.value.trim().toLowerCase();
  return rows.value.filter((item) => {
    const values = projectView.value ? [item.productCode, item.productName, item.shortName] : [item.itemCode, item.itemName, item.itemNameShort, item.enName];
    return values.filter(Boolean).join(" ").toLowerCase().includes(text);
  });
});

// 每次打开重新取得候选，新增区不沿用上一次的选择或用量。
const open = (direction, candidates) => {
  view.value = direction;
  rows.value = candidates;
  keyword.value = "";
  selectedId.value = "";
  selectedRow.value = {};
  visible.value = true;
};

// 搜索下拉展示匹配结果，编码与简称也可参与检索。
const filterCandidates = (value) => {
  keyword.value = value;
};

// 切换候选时复制接口记录，单次用量只在新增表单内编辑。
const selectCandidate = (id) => {
  keyword.value = "";
  selectedRow.value = {};
  if (!id) return;
  const row = rows.value.find((item) => (projectView.value ? item.productId : item.itemId) == id);
  selectedRow.value = { ...row };
};

// 单条添加成功后移出候选并刷新已关联列表，继续保留弹窗。
const save = async () => {
  if (!selectedId.value || busy.value) return;
  saving.value = true;
  try {
    await props.saveRelation(selectedRow.value);
    rows.value = rows.value.filter((item) => (projectView.value ? item.productId : item.itemId) != selectedId.value);
    selectedId.value = "";
    selectedRow.value = {};
    keyword.value = "";
    await props.refreshRelations();
    ElMessage.success("添加关联成功");
  } finally {
    saving.value = false;
  }
};

// 解除后将该记录放回候选，重新添加时不沿用已解除关联的单次用量。
const remove = async (row) => {
  if (busy.value) return;
  saving.value = true;
  try {
    await props.removeRelations({ ids: [row.id] });
    rows.value.push({ ...row, singleDosage: undefined });
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" :title="title" width="640px" top="8vh" append-to-body destroy-on-close :close-on-click-modal="false" :close-on-press-escape="!busy" :show-close="!busy">
    <div class="association-dialog">
      <div class="detail-info">
        <template v-if="projectView">
          <span>项目编码：{{ detail.itemCode }}</span>
          <span>专业组：{{ detail.specialtyName }}</span>
          <span>方法学：{{ detail.testMethodName }}</span>
        </template>
        <template v-else>
          <span class="info-wide">试剂名称：{{ detail.productName }}</span>
          <span>专业组：{{ detail.professionName }}</span>
          <span>试剂规格：{{ detail.spec }}</span>
          <span>收费单价：{{ detail.price }}</span>
          <!-- 接口未定义可靠的单次用量字段，保留原型位置，不将理论测试量当作用量。 -->
          <span>单次用量：</span>
        </template>
        <span class="info-wide">执行仪器：{{ detail.instrumentName }}</span>
      </div>
      <h3>已关联{{ projectView ? '试剂' : '项目' }}（{{ relatedRows.length }}）</h3>
      <div v-loading="loading" class="related-list">
        <div v-for="row in relatedRows" :key="row.id" class="related-item">
          <el-tag v-if="projectView" type="info" size="small" effect="light">{{ row.categoryName }}</el-tag>
          <span class="related-name" :title="projectView ? row.productName : row.itemName">{{ projectView ? row.productName : row.itemName }}</span>
          <template v-if="projectView">
            <span v-if="row.singleDosage" class="related-value">{{ row.singleDosage }}</span>
            <span v-if="row.instrumentChannel" class="related-value">{{ row.instrumentChannel }}</span>
          </template>
          <span v-else-if="row.itemNameShort" class="related-value">{{ row.itemNameShort }}</span>
          <el-popconfirm title="确认解除该关联？" confirm-button-text="解除" cancel-button-text="取消" @confirm="remove(row)">
            <template #reference><el-button link :icon="Delete" :disabled="busy" :aria-label="`解除${projectView ? row.productName : row.itemName}`" /></template>
          </el-popconfirm>
        </div>
        <div v-if="!relatedRows.length && !loading" class="empty-related">暂无关联</div>
      </div>
      <div class="add-panel">
        <h3>新增关联{{ projectView ? '试剂' : '项目' }}</h3>
        <el-select v-model="selectedId" filterable clearable :filter-method="filterCandidates" :disabled="busy" :placeholder="projectView ? '搜索试剂/耗材名称，简称' : '搜索项目名称，简称'" class="w-full" @change="selectCandidate">
          <template #prefix><el-icon><Search /></el-icon></template>
          <el-option v-for="row in filteredRows" :key="projectView ? row.productId : row.itemId" :value="projectView ? row.productId : row.itemId" :label="projectView ? row.productName : row.itemName">
            <div class="candidate-option"><span>{{ projectView ? row.productName : row.itemName }}</span><small>{{ projectView ? row.productCode : row.itemNameShort }}</small></div>
          </el-option>
        </el-select>
        <div class="add-fields">
          <template v-if="projectView">
            <label>类别：<el-input :model-value="selectedRow.categoryName" readonly /></label>
            <label>单次用量：<el-input v-model="selectedRow.singleDosage" :disabled="!selectedId || busy" placeholder="根据仪器说明设置" /></label>
            <!-- 仪器通道由仪器项目配置提供，关联保存接口不接收该字段。 -->
            <label>仪器通道：<el-input :model-value="selectedRow.instrumentChannel" readonly /></label>
          </template>
          <template v-else>
            <label>项目名称：<el-input :model-value="selectedRow.itemName" readonly /></label>
            <label>项目简称：<el-input :model-value="selectedRow.itemNameShort" readonly /></label>
          </template>
        </div>
        <el-button type="primary" :loading="saving" :disabled="!selectedId || busy" class="w-full" @click="save">添加关联</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<style scoped>
.association-dialog { display: flex; flex-direction: column; gap: 12px; }
.detail-info { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 20px; padding: 12px; background: #f5f7fa; color: #606266; font-size: 13px; overflow-wrap: anywhere; }
.info-wide { grid-column: 1 / -1; }
h3 { margin: 0; color: #303133; font-size: 14px; font-weight: bold; }
.related-list { max-height: 210px; overflow: auto; display: flex; flex-direction: column; gap: 8px; min-height: 40px; }
.related-item { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border: 1px solid #dcdfe6; }
.related-name { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.related-value { padding: 2px 8px; border: 1px solid #dcdfe6; border-radius: 14px; font-size: 12px; }
.empty-related { color: #909399; padding: 12px; text-align: center; }
.add-panel { padding-top: 12px; border-top: 1px solid #e5e6eb; display: flex; flex-direction: column; gap: 12px; }
.add-fields { display: flex; flex-wrap: wrap; gap: 12px; }
.add-fields label { display: flex; flex-direction: column; gap: 6px; flex: 1; min-width: 120px; font-size: 12px; }
.candidate-option { display: flex; gap: 16px; justify-content: space-between; }
.candidate-option small { color: #909399; }
</style>
