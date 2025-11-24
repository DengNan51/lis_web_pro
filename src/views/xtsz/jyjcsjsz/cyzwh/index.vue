<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button>
            <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button>
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="采样组名称/简称/简码" clearable @change="refreshTable(true)" />
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
            <template #color="{ row }">
              <div class="flex items-center gap-2">
                <div :style="{ width: '100%', height: '28px', background: row.color, borderRadius: '3px', border: '1px solid #e5e6eb' }"></div>
              </div>
            </template>
            <template #enabled="{ row }">
              <el-tag :type="row.enabled ? 'success' : 'danger'" size="small">{{ row.enabled ? "启用" : "停用" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[1px] border-l-[#f2f3f5] flex flex-col min-h-0">
        <div class="flex items-center px-1 pb-3">
          <el-tabs v-model="activeTab" class="flex-1">
            <el-tab-pane v-for="(item, index) in tabs" :key="index" :label="item.label" :name="item.name" />
          </el-tabs>
        </div>
        <div class="flex-1 min-h-0">
          <template v-if="isAdding || (selectedRow && selectedRow.id)">
            <component :is="compMap[activeTab]" :selected-id="selectedRow?.id" :disabled-delete="isAdding || !selectedRow || !selectedRow.id" :leftTableItem="selectedRow" @save="handleSave" @delete="handleDeleteCurrent" />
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
import { ref, reactive, onMounted, watch, shallowRef } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import { cyzwh_getTableList, cyzwh_save, cyzwh_changeStatus, cyzwh_del } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import ShowTable from "@/components/showTable/index.vue";
import Jbxx from "./components/Jbxx.vue";
import Cyzxm from "./components/Cyzxm.vue";
// 从父级传入当前树id（若父级未传，会使用内部存储）
const props = defineProps({ typeId: { type: [String, Number], default: "" } });

const currentTypeId = ref(props.typeId);

const query = reactive({ keyword: "" });
const tableRef = ref();
const tableData = ref([]); // 保留：供颜色/插槽等可能访问
const pager = reactive({ page: 1, pageSize: 20, total: 0 }); // 兼容旧逻辑（不再直接使用）
const selectedRow = ref(null);
const isAdding = ref(false);

const tabs = [
  { label: "基本信息", name: "Jbxx" },
  { label: "采样组项目", name: "Cyzxm" }
];
const compMap = {
  Jbxx,
  Cyzxm
};
// mock 开关与数据
const USE_MOCK = true;
const MOCK_DATA = Array.from({ length: 37 }).map((_, i) => ({
  id: i + 1,
  name: `xx试管${i + 1}`,
  abbr: `X${i + 1}`,
  capacity: 3,
  minVolume: 1,
  unit: "ml",
  color: i % 3 === 0 ? "#F56C6C" : i % 3 === 1 ? "#67C23A" : "#409EFF",
  enabled: i % 2 === 0
}));

// 右侧 Tabs + 动态组件（外部组件）
const activeTab = ref("Jbxx");

// ShowTable 列配置
const columns = [
  { prop: "name", label: "采样组名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "abbr", label: "简称", minWidth: 100, showOverflowTooltip: true },
  { prop: "capacity", label: "打印份数", minWidth: 100 },
  { prop: "minVolume", label: "专业组", minWidth: 110 },
  { prop: "unit", label: "样本类型", width: 100 },
  { prop: "enabled", label: "是否启用", width: 110 }
];

// ShowTable 数据源函数（兼容 mock 与接口）
const getListApi = async (params) => {
  const keyword = (params?.keyword || query.keyword || "").toLowerCase();
  if (USE_MOCK) {
    const filtered = MOCK_DATA.filter((r) => !keyword || r.name.toLowerCase().includes(keyword) || String(r.abbr).toLowerCase().includes(keyword));
    const start = ((params?.pageIndex || params?.pageNum || params?.currentPage || 1) - 1) * (params?.pageSize || 20);
    const end = start + (params?.pageSize || 20);
    const records = filtered.slice(start, end);
    // 也同步给旧 tableData/pager，方便其他逻辑使用
    tableData.value = records;
    pager.total = filtered.length;
    pager.page = params?.currentPage || params?.pageIndex || 1;
    pager.pageSize = params?.pageSize || 20;
    return { code: 200, data: { records, total: filtered.length } };
  }
  const res = await cyzwh_getTableList({
    keyword: query.keyword,
    typeId: currentTypeId.value,
    page: params?.currentPage || params?.pageIndex || 1,
    pageSize: params?.pageSize || 20
  });
  // 尝试同步给本地状态（非必须）
  const d = res?.data || {};
  const records = Array.isArray(d) ? d : d.records || d.list || d.rows || [];
  tableData.value = records;
  pager.total = typeof d.total === "number" ? d.total : res?.total || records.length;
  return res;
};

const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword, typeId: currentTypeId.value }, reset);
};

// 旧 getTable 已被 ShowTable 取代

const onRowClick = async (row) => {
  selectedRow.value = row;
  isAdding.value = false;
};

const handleAdd = () => {
  selectedRow.value = null;
  isAdding.value = true;
};

const handleSave = async (data) => {
  try {
    const payload = { ...(data || {}), typeId: currentTypeId.value };
    const res = await cyzwh_save(payload);
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      refreshTable();
    }
  } catch (e) {}
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("是否确定删除此检验组", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await cyzwh_del({ id: selectedRow.value.id });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      refreshTable();
      selectedRow.value = null;
      handleAdd();
    }
  } catch (e) {}
};

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    const res = await cyzwh_changeStatus({ id: selectedRow.value.id, enabled });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("状态已更新");
      selectedRow.value.enabled = enabled;
      refreshTable();
    }
  } catch (e) {}
};

// 已移除未使用的 handleDelete（与 handleDeleteCurrent 重复）

// 允许父级动态修改树id
watch(
  () => props.typeId,
  (val) => {
    currentTypeId.value = val;
    refreshTable(true);
    selectedRow.value = null;
    isAdding.value = false;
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
