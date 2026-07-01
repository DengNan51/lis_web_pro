<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <div class="titile flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="mr-auto flex items-center gap-2 whitespace-nowrap">
            <el-input v-model="searchData.keyword" class="w-[240px]" placeholder="仪器名称/编码/简码" clearable @change="reloadLeft" />
            <span class="text-[rgba(0,0,0,.6)] text-[14px]">专业</span>
            <searchSelectVal v-model="searchData.spcialtyId" placeholder="请选择" clearable :httpFn="zylxwh_getTableList" :sendData="{ status: 1 }" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" style="width: 160px" />
            <!-- <span class="text-[rgba(0,0,0,.6)] text-[14px]">项目</span>
            <el-select v-model="searchData.itemType" class="w-[140px]" placeholder="请选择" clearable @change="reloadLeft">
              <el-option v-for="g in fixedDicts.ItemQueryTypeEnum" :key="g.value" :label="g.name" :value="g.value" />
            </el-select> -->
            <!-- 查询 -->
            <el-button type="primary" @click="reloadLeft">查询</el-button>
            <!-- 重置 -->
            <el-button plain @click="resetQuery">重置</el-button>
          </div>
        </div>
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="addInstrument" :icon="Plus">新增</el-button>
            <!-- <el-button type="success" plain :disabled="!selectedRow || !selectedRow.id" @click="handleEnable(true)">启用</el-button> -->
            <!-- <el-button type="warning" plain :disabled="!selectedRow || !selectedRow.id" @click="handleEnable(false)">停用</el-button> -->
            <el-button type="danger" plain :disabled="!selectedRow || !selectedRow.id" @click="delInstruments">删除</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" :columns="leftColumns" :get-list-api="getLeftApi" :pagination-is-show="true" :highlight-current-row="true" @handleCurrentChange="onRowClick">
            <!-- 是否双向 -->
            <template #bothwayFlag="{ row }">
              <el-tag :type="row.bothwayFlag === 1 ? 'success' : 'danger'">{{ row.bothwayFlag === 1 ? "是" : "否" }}</el-tag>
            </template>
            <!-- 是否启用 -->
            <template #status="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'">{{ row.status === 1 ? "是" : "否" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[1px] border-l-[#f2f3f5] flex flex-col min-h-0">
        <div class="flex items-center">
          <el-tabs v-model="activeTab" class="flex-1">
            <el-tab-pane v-for="(t, idx) in tabs" :key="idx" :label="t.label" :name="t.name" :disabled="isTabDisabled(t.name)" />
          </el-tabs>
        </div>
        <div class="flex-1 min-h-0">
          <template v-if="isAdding || (selectedRow && selectedRow.id)">
            <component ref="rightComp" :is="compMap[activeTab]" :selected-id="selectedRow?.id" :selected-row="selectedRow" @saved="onSavedJbxx" />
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
import { ref, reactive, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Jbxx from "./components/Jbxx.vue";
import Cqxm from "./components/Cqxm.vue";
import { Plus } from "@element-plus/icons-vue";
import { yqsz_getTableList, yqsz_save, yqsz_del, yqsz_changeStatus, zylxwh_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { fixedDicts } = useFixedDicts([
  "ItemQueryTypeEnum" //项目类型
]);
const { dicts } = useDicts([
  "ItemQueryTypeEnum" //项目类型
]);
const kw = ref("");
const isAdding = ref(false);
const searchData = reactive({
  keyword: "",
  spcialtyId: ""
  // itemType: '1'
});

const tabs = ref([
  { label: "基本信息", name: "Jbxx" },
  { label: "仪器项目", name: "Cqxm" }
]);

const rightComp = ref();

const compMap = { Jbxx, Cqxm };
const activeTab = ref("Jbxx");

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
const tableRef = ref(null);
const selectedRow = ref(null);

const leftColumns = [
  { prop: "code", label: "仪器编码", width: 100 },
  { prop: "tname", label: "仪器名称", minWidth: 140 },
  { prop: "nameShort", label: "简码", minWidth: 100 },
  { prop: "groupName", label: "所属小组", minWidth: 120 },
  { prop: "specialtyName", label: "专业", minWidth: 100 },
  { prop: "computerName", label: "计算机名称", minWidth: 140 },
  { prop: "communication", label: "通讯程序名称", minWidth: 160 },
  { prop: "bothwayFlag", label: "是否双向", minWidth: 160 },
  { prop: "status", label: "是否启用", minWidth: 160 }
];

const getLeftApi = async (pager) => {
  const pageNum = pager?.currentPage || 1;
  const pageSize = pager?.pageSize || 20;
  const keyword = kw.value || undefined;
  const res = await yqsz_getTableList({ pageNum, pageSize, keyword, ...searchData });
  return res;
};

// 刷新左侧列表，保存场景可保留当前选中行
const reloadLeft = async (keepCurrentRow = false, targetId = "") => {
  await tableRef.value?.getList({ ...searchData }, true);
  if (!keepCurrentRow || !targetId) return;
  const row = tableRef.value?.tableData?.find((item) => item.id == targetId);
  selectedRow.value = row || selectedRow.value;
  tableRef.value?.elTableRef?.setCurrentRow(row);
};
const resetQuery = () => {
  searchData.keyword = "";
  searchData.spcialtyId = "";
  // searchData.itemType = '1';
  reloadLeft();
};
const onRowClick = (row) => {
  selectedRow.value = row;
  isAdding.value = false;
  // 如果当前 tab 被禁用，切换到基本信息
  if (isTabDisabled(activeTab.value)) {
    activeTab.value = "Jbxx";
  }
};

const delInstruments = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  await ElMessageBox.confirm("是否确定删除此仪器", "提示", {
    type: "warning",
    confirmButtonText: "确认",
    cancelButtonText: "取消"
      });
  const res = await yqsz_del({ ids: [selectedRow.value.id] });
  if (res?.code === 0 || res?.code === 200) {
    selectedRow.value = null;
    isAdding.value = false;
    reloadLeft();
    ElMessage.success("删除成功");
  }
};

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  const status = enabled ? 1 : 0;
  const res = await yqsz_changeStatus({ ids: [selectedRow.value.id], status });
  if (res?.code === 0 || res?.code === 200) {
    ElMessage.success("状态已更新");
    reloadLeft(true, selectedRow.value?.id);
  }
};

const addInstrument = () => {
  rightComp.value?.formRef?.clearValidate?.();
  // 取消表格高亮
  tableRef.value?.elTableRef?.setCurrentRow();
  // 准备新增，右侧表单填写后保存
  isAdding.value = true;
  selectedRow.value = null;
  activeTab.value = "Jbxx";
};

const onSavedJbxx = () => {
  isAdding.value = false;
  reloadLeft(true, selectedRow.value?.id);
};
onMounted(() => {
  reloadLeft();
});
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
</style>
