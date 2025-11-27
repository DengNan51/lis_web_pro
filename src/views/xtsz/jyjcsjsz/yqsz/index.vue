<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <div class="titile flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="mr-auto flex items-center gap-2">
            <el-input v-model="kw" class="w-[240px]" placeholder="项目名称/代码/英文名称" clearable @change="reloadLeft" />
            <span>专业</span>
            <el-select v-model="filter.major" class="w-[140px]" placeholder="专业" clearable @change="reloadLeft">
              <el-option v-for="m in majorOptions" :key="m.value" :label="m.label" :value="m.value" />
            </el-select>
            <span>项目</span>
            <el-select v-model="filter.group" class="w-[140px]" placeholder="小组" clearable @change="reloadLeft">
              <el-option v-for="g in groupOptions" :key="g.value" :label="g.label" :value="g.value" />
            </el-select>
            <!-- 查询 -->
            <el-button type="primary" @click="reloadLeft">查询</el-button>
            <!-- 重置 -->
            <el-button plain @click="resetQuery">重置</el-button>
          </div>
        </div>
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="addInstrument" :icon="Plus">新增</el-button>
            <el-button type="success" plain :disabled="!selectedRow || !selectedRow.id" @click="handleEnable(true)">启用</el-button>
            <el-button type="warning" plain :disabled="!selectedRow || !selectedRow.id" @click="handleEnable(false)">停用</el-button>
            <el-button type="danger" plain :disabled="!selectedRow || !selectedRow.id" @click="delInstruments">删除</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="leftTbl" :columns="leftColumns" :get-list-api="getLeftApi" :pagination-is-show="true" :highlight-current-row="true" @handleCurrentChange="onRowClick" />
        </div>
      </div>

      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[1px] border-l-[#f2f3f5] flex flex-col min-h-0">
        <div class="flex items-center">
          <el-tabs v-model="activeTab" class="flex-1">
            <el-tab-pane v-for="(t, idx) in tabs" :key="idx" :label="t.label" :name="t.name" />
          </el-tabs>
        </div>
        <div class="flex-1 min-h-0">
          <template v-if="selectedRow">
            <component :is="compMap[activeTab]" :selected-id="selectedRow?.id" :selected-row="selectedRow" @saved="onSavedJbxx" />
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
import { yqsz_getTableList, yqsz_save, yqsz_del, yqsz_changeStatus } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
const kw = ref("");
const filter = reactive({ major: "", group: "", enabledOnly: false });
const tabs = [
  { label: "基本信息", name: "Jbxx" },
  { label: "仪器项目", name: "Cqxm" }
];
const compMap = { Jbxx, Cqxm };
const activeTab = ref("Jbxx");
const leftTbl = ref(null);
const selectedRow = ref(null);
const majorOptions = [
  { label: "生化", value: "sh" },
  { label: "免疫", value: "my" }
];
const groupOptions = [
  { label: "全部", value: "" },
  { label: "生化组", value: "shz" },
  { label: "免疫组", value: "myz" }
];

const leftColumns = [
  { prop: "code", label: "仪器编码", width: 100 },
  { prop: "tname", label: "仪器名称", minWidth: 140 },
  { prop: "nameShort", label: "简称", minWidth: 100 },
  { prop: "groupName", label: "所属小组", minWidth: 120 },
  { prop: "specialtyName", label: "专业", minWidth: 100 },
  { prop: "computerName", label: "计算机名", minWidth: 140 },
  { prop: "communication", label: "通讯程序名称", minWidth: 160 },
  { prop: "bothwayFlag", label: "是否双向", minWidth: 160 },
  { prop: "status", label: "是否启用", minWidth: 160 }
];

const getLeftApi = async (pager) => {
  const pageNum = pager?.currentPage || 1;
  const pageSize = pager?.pageSize || 20;
  const keyword = kw.value || undefined;
  const res = await yqsz_getTableList({ pageNum, pageSize, keyword });
  return res;
};

const reloadLeft = () => {
  //自动点击表格第一行
  leftTbl.value?.getList({ keyword: kw.value, major: filter.major, group: filter.group, enabledOnly: filter.enabledOnly }, true);
};
const resetQuery = () => {
  kw.value = "";
  filter.major = "";
  filter.group = "";
  filter.enabledOnly = false;
  reloadLeft();
};
const onRowClick = (row) => {
  selectedRow.value = row;
};

const delInstruments = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  await ElMessageBox.confirm("是否确定删除此仪器", "提示", { type: "warning" });
  const res = await yqsz_del({ ids: [selectedRow.value.id] });
  if (res?.code === 0 || res?.code === 200) {
    selectedRow.value = null;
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
    reloadLeft();
  }
};

const addInstrument = () => {
  // 准备新增，右侧表单填写后保存
  selectedRow.value = { id: null };
  activeTab.value = "Jbxx";
};

const onSavedJbxx = () => {
  ElMessage.success("保存成功");
  reloadLeft();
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
