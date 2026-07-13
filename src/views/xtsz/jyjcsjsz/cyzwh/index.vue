<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <!-- <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.status === 1">启用</el-button> -->
            <!-- <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.status === 0">停用</el-button> -->
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="采样组名称/简码" clearable @change="refreshTable(true)" />
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="cyzwh_getTableList" @handleCurrentChange="onRowClick">
            <template #color="{ row }">
              <div class="flex items-center gap-2">
                <div :style="{ width: '100%', height: '28px', background: row.color, borderRadius: '3px', border: '1px solid #e5e6eb' }"></div>
              </div>
            </template>
            <template #status="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">{{ row.status === 1 ? "启用" : "停用" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[1px] border-l-[#f2f3f5] flex flex-col min-h-0" style="box-sizing: border-box">
        <div class="flex items-center px-1 pb-3">
          <el-tabs v-model="activeTab" class="flex-1">
            <el-tab-pane v-for="(item, index) in tabs" :key="index" :label="item.label" :name="item.name" :disabled="isTabDisabled(item.name)" />
          </el-tabs>
        </div>
        <div class="flex-1 min-h-0">
          <template v-if="isAdding || (selectedRow && selectedRow.id)">
            <component ref="rightComp" :is="compMap[activeTab]" :selected-id="selectedRow?.id" :disabled-delete="isAdding || !selectedRow || !selectedRow.id" :leftTableItem="currentFormRow" @save="handleSave" @delete="handleDeleteCurrent" />
          </template>
          <template v-else>
            <el-empty description="请选择左侧记录" />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, shallowRef, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import { cyzwh_getTableList, cyzwh_save, cyzwh_changeStatus, cyzwh_del, cyzwh_getNextCode } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import ShowTable from "@/components/showTable/index.vue";
import Jbxx from "./components/Jbxx.vue";
import Cyzxm from "./components/Cyzxm.vue";

const props = defineProps({ typeId: { type: [String, Number], default: "" } });

const currentTypeId = ref(props.typeId);

const query = reactive({ keyword: "" });
const tableRef = ref();
const selectedRow = ref(null);
const isAdding = ref(false);
const addFormRow = ref(null);

const tabs = ref([
  { label: "基本信息", name: "Jbxx" },
  { label: "采样组项目", name: "Cyzxm" }
]);
const rightComp = ref();

const compMap = {
  Jbxx,
  Cyzxm
};

const activeTab = ref("Jbxx");

// 右侧表单回填数据，新增时优先使用新增草稿
const currentFormRow = computed(() => {
  if (isAdding.value) return addFormRow.value;
  return selectedRow.value;
});

// 判断 tab 是否禁用
const isTabDisabled = (tabName) => {
  if (tabName === "Jbxx") {
    // 基本信息：新增或选中行时可点击
    return !(isAdding.value || (selectedRow.value && selectedRow.value.id));
  } else {
    // 其他选项：必须选中行（非新增状态）才能点击
    return !(selectedRow.value && selectedRow.value.id && !isAdding.value);
  }
};

const columns = [
  { prop: "tname", label: "采样组名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "nameShort", label: "简码", minWidth: 120, showOverflowTooltip: true },
  { prop: "printNum", label: "打印份数", minWidth: 100 },
  { prop: "specialtyName", label: "专业组", minWidth: 120 },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 120 },
  { prop: "status", label: "是否启用", width: 110 }
];

// 刷新左侧列表，保存场景可保留当前选中行
const refreshTable = async (reset = false, keepCurrentRow = false, targetId = "") => {
  await tableRef.value?.getList({ keyword: query.keyword }, reset);
  if (!keepCurrentRow || !targetId) return;
  const row = tableRef.value?.tableData?.find((item) => item.id == targetId);
  selectedRow.value = row || selectedRow.value;
  tableRef.value?.elTableRef?.setCurrentRow(row);
};

const onRowClick = async (row) => {
  selectedRow.value = row;
  isAdding.value = false;
  addFormRow.value = null;
  // 如果当前 tab 被禁用，切换到基本信息
  if (isTabDisabled(activeTab.value)) {
    activeTab.value = "Jbxx";
  }
};

// 新增时预置编码和显示序号
const handleAdd = async () => {
  try {
    const res = await cyzwh_getNextCode();
    const nextCode = res?.data?.code || "";
    const nextSort = res?.data?.tsort;
    rightComp.value?.formRef?.clearValidate?.();
    // 取消表格高亮
    tableRef.value?.elTableRef?.setCurrentRow();
    selectedRow.value = null;
    addFormRow.value = {
      code: nextCode,
      tsort: nextSort
    };
    isAdding.value = true;
    // 切换到基本信息 tab
    activeTab.value = "Jbxx";
  } catch (e) {}
};

const handleSave = async (data) => {
  try {
    const payload = { ...(data || {}) };
    const targetId = payload?.id || selectedRow.value?.id;
    const res = await cyzwh_save(payload);
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      // 如果是新增，保存后切换为非新增状态
      if (isAdding.value) {
        isAdding.value = false;
        addFormRow.value = null;
      }
      await refreshTable(false, true, targetId || res?.data?.id);
    }
  } catch (e) {}
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("是否确定删除该采样组？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await cyzwh_del({ ids: [selectedRow.value.id] });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      refreshTable();
      selectedRow.value = null;
      isAdding.value = false;
      addFormRow.value = null;
    }
  } catch (e) {}
};

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    const status = enabled ? 1 : 0;
    const res = await cyzwh_changeStatus({ ids: [selectedRow.value.id], status });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("状态已更新");
      selectedRow.value.status = status;
      refreshTable();
    }
  } catch (e) {}
};

watch(
  () => props.typeId,
  (val) => {
    currentTypeId.value = val;
    refreshTable(true);
    selectedRow.value = null;
    isAdding.value = false;
    addFormRow.value = null;
    // 切换到基本信息 tab
    activeTab.value = "Jbxx";
  }
);

onMounted(async () => {
  refreshTable(true);
});

// 外部弹框可见性（由上方定义）
</script>

<style scoped lang="scss">
/* 已改用原子类（如 flex-1 flex overflow-hidden 等），此处保留占位以便后续按需补充页面特定样式 */
</style>
