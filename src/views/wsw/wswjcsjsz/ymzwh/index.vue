<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：药敏组列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="mr-auto flex gap-2 items-center">
            <el-input class="w-[200px]" v-model="query.keyword" placeholder="药敏组名称/简称/编码" clearable @change="refreshTable(true)" />
            <span>药敏组</span>
            <el-select v-model="query.drugGroup" placeholder="全部/启用/停用" class="w-[200px]" clearable @change="refreshTable(true)">
              <el-option label="全部" value="all" />
              <el-option label="启用" value="enabled" />
              <el-option label="停用" value="disabled" />
            </el-select>
            <el-button type="primary" @click="refreshTable(true)">查询</el-button>
            <el-button plain @click="resetQuery">重置</el-button>
          </div>
        </div>
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="isAdding || !selectedRow || !selectedRow.id">删除</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
            <template #enabled="{ row }">
              <el-tag :type="row.enabled ? 'success' : 'danger'" size="small">{{ row.enabled ? "是" : "否" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：组详情 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[1px] border-l-[#f2f3f5] flex flex-col min-h-0">
        <el-tabs v-model="activeTab" class="px-1">
          <el-tab-pane label="基本信息" name="Jbxx" />
          <el-tab-pane label="参考范围" name="Ckfw" />
        </el-tabs>
        <div class="flex-1 min-h-0">
          <template v-if="isAdding || (selectedRow && selectedRow.id)">
            <component :is="compMap[activeTab]" :left-table-item="selectedRow" @save="refreshTable" />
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
import { ref, reactive, defineAsyncComponent } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { Plus } from "@element-plus/icons-vue";
// 右侧组件
const compMap = {
  Jbxx: defineAsyncComponent(() => import("./components/Jbxx.vue")),
  Ckfw: defineAsyncComponent(() => import("./components/Ckfw.vue"))
};

const query = reactive({ keyword: "", scope: "all" });
const tableRef = ref();
const selectedRow = ref(null);
const isAdding = ref(false);
const activeTab = ref("Jbxx");

// mock 数据
const USE_MOCK = true;
const MOCK_DATA = Array.from({ length: 60 }).map((_, i) => ({
  id: i + 1,
  name: ["革兰阳性菌", "革兰阴性菌", "厌氧菌"][i % 3] + (i + 1),
  abbr: "YM" + (i + 1),
  quickCode: "Y" + String(i + 1).padStart(3, "0"),
  code: "G" + String(i + 1).padStart(3, "0"),
  enabled: i % 2 === 0,
  orderNo: i + 1
}));

const columns = [
  { type: "index", label: "序号", width: 60 },
  { prop: "name", label: "药敏组名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "abbr", label: "简称", width: 100 },
  { prop: "quickCode", label: "快捷码", width: 100 },
  { prop: "code", label: "编码", width: 120 },
  { prop: "enabled", label: "是否启用", width: 100 },
  { prop: "orderNo", label: "显示顺序", width: 100 }
];

const getListApi = async (params) => {
  const keyword = (params?.keyword || query.keyword || "").toLowerCase();
  const scope = params?.scope ?? query.scope;
  if (USE_MOCK) {
    let filtered = MOCK_DATA.filter((r) => !keyword || r.name.toLowerCase().includes(keyword) || r.abbr.toLowerCase().includes(keyword) || r.code.toLowerCase().includes(keyword));
    if (scope === "enabled") filtered = filtered.filter((r) => r.enabled);
    if (scope === "disabled") filtered = filtered.filter((r) => !r.enabled);
    const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 20);
    const records = filtered.slice(start, start + (params?.pageSize || 20));
    return { code: 200, data: { records, total: filtered.length } };
  }
  return { code: 200, data: { records: [], total: 0 } };
};

const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword, scope: query.scope }, reset);
};

const onRowClick = (row) => {
  selectedRow.value = row;
  isAdding.value = false;
};

const handleAdd = () => {
  selectedRow.value = { id: undefined, name: "", abbr: "", quickCode: "", code: "", orderNo: "", enabled: true };
  isAdding.value = true;
  activeTab.value = "Jbxx";
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前药敏组？", "提示", { type: "warning" });
    ElMessage.success("删除成功（Mock）");
    selectedRow.value = null;
    isAdding.value = false;
    refreshTable(true);
  } catch (e) {}
};
</script>

<style scoped></style>
