<template>
  <div class="h-full w-full flex flex-col gap-6">
    <!-- 关联小组 -->
    <div class="flex flex-col flex-1 min-h-0">
      <div class="flex items-center gap-2 mb-2">
        <div class="text-[#666]">关联小组</div>
        <div class="ml-auto flex items-center gap-2">
          <el-button size="small" @click="cancelGroup" :disabled="!selGroups.length">取消分配</el-button>
          <el-button size="small" type="primary" @click="openGroupDialog">分配小组</el-button>
        </div>
      </div>
      <ShowTable ref="groupTbl" :columns="groupColumns" :is-show-selection="true" :pagination-is-show="true" :get-list-api="groupApi" :highlight-current-row="true" @handleSelectionChange="(rows) => (selGroups = rows || [])" @handleCurrentChange="onGroupRowClick">
        <template #defaultFlag="{ row }">
          <el-tag :type="row.defaultFlag == 1 ? 'success' : 'danger'">{{ row.defaultFlag == 1 ? "是" : "否" }}</el-tag>
        </template>
        <template #action="{ row }">
          <el-button size="small" link type="primary" @click="openGroupDialog(row)">编辑</el-button>
        </template>
      </ShowTable>
    </div>

    <!-- 关联仪器 -->
    <div class="flex flex-col flex-1 min-h-0">
      <div class="flex items-center gap-2 mb-2">
        <div class="text-[#666]">关联仪器</div>
        <div class="ml-auto flex items-center gap-2">
          <el-button size="small" @click="cancelDevice" :disabled="!selDevices.length">取消分配</el-button>
          <el-button size="small" type="primary" @click="openDeviceDialog">分配仪器</el-button>
        </div>
      </div>
      <ShowTable v-show="currentGroupId" ref="deviceTbl" :columns="deviceColumns" :is-show-selection="true" :pagination-is-show="true" :get-list-api="deviceApi" @handleSelectionChange="(rows) => (selDevices = rows || [])">
        <template #action="{ row }">
          <el-button size="small" link type="primary" @click="openDeviceDialog(row)">编辑</el-button>
        </template>
      </ShowTable>
      <div v-show="!currentGroupId">
        <el-empty description="请先选择一个小组" />
      </div>
    </div>

    <Dialog_add_xzyqfp_xz ref="dlgGroup" :selected-id="props.selectedId" @success="refreshGroups(true)" />
    <Dialog_add_xzyqfp_yq ref="dlgDevice" :selected-id="props.selectedId" :group-id="currentGroupId" @success="refreshDevices(true)" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { ElMessageBox, ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_add_xzyqfp_xz from "./Dialog_add_xzyqfp_xz.vue";
import Dialog_add_xzyqfp_yq from "./Dialog_add_xzyqfp_yq.vue";
import { xmsz_fpxz_getTableList, xmsz_fpxz_del, xmsz_fpyq_getTableList, xmsz_fpyq_del } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});

const groupTbl = ref(null);
const deviceTbl = ref(null);
const dlgGroup = ref(null);
const dlgDevice = ref(null);

const selGroups = ref([]);
const selDevices = ref([]);
const currentGroupId = ref(null); // 当前选中的小组ID

const groupColumns = [
  { prop: "groupName", label: "小组名称", minWidth: 160 },
  { prop: "defaultFlag", label: "是否缺省", width: 120 },
  { prop: "defaultValue", label: "缺省值", width: 120 },
  { prop: "updateTime", label: "分配时间", width: 120 },
  { prop: "action", label: "操作", width: 60, align: "center", fixed: "right" }
];

const deviceColumns = [
  { prop: "instrumentName", label: "仪器名称", minWidth: 160 },
  { prop: "instrumentChannel", label: "通道号", minWidth: 120 },
  { prop: "groupName", label: "小组", minWidth: 120 },
  { prop: "updateTime", label: "分配时间", minWidth: 120 },
  { prop: "action", label: "操作", width: 60, align: "center", fixed: "right" }
];

const groupApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 10;
  const itemId = props.selectedId;
  const keyword = "";
  const res = await xmsz_fpxz_getTableList({ pageNum, pageSize, keyword, itemId });
  return res;
};
const deviceApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 10;
  const itemId = props.selectedId;
  const groupId = currentGroupId.value;
  const keyword = "";
  const res = await xmsz_fpyq_getTableList({ pageNum, pageSize, keyword, itemId, groupId });
  return res;
};

const refreshGroups = (reset = false) => groupTbl.value?.getList({}, reset);
const refreshDevices = (reset = false) => deviceTbl.value?.getList({}, reset);

const cancelGroup = async () => {
  if (!selGroups.value.length) return;
  try {
    await ElMessageBox.confirm(`确定取消分配选中的 ${selGroups.value.length} 个小组？`, "提示！", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const ids = selGroups.value.map((r) => r.id);
    const res = await xmsz_fpxz_del({ ids });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("已取消分配");
      // 如果删除了当前选中的小组，清空选择
      const deletedGroupIds = selGroups.value.map((r) => r.groupId);
      if (deletedGroupIds.includes(currentGroupId.value)) {
        currentGroupId.value = null;
        refreshDevices(true);
      }
      refreshGroups(true);
    }
  } catch (e) {}
};
const cancelDevice = async () => {
  if (!selDevices.value.length) return;
  try {
    await ElMessageBox.confirm(`确定取消分配选中的 ${selDevices.value.length} 台仪器？`, "提示！", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const ids = selDevices.value.map((r) => r.id);
    const res = await xmsz_fpyq_del({ ids });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("已取消分配");
      refreshDevices(true);
    }
  } catch (e) {}
};

const openGroupDialog = (row) => dlgGroup.value?.open({ ...row });
const openDeviceDialog = (row) => {
  if (!currentGroupId.value) {
    ElMessage.warning("请先点击上方表格选择一个小组");
    return;
  }
  // itemId: props.selectedId
  dlgDevice.value?.open({ ...row });
};

// 点击小组行时触发
const onGroupRowClick = (row) => {
  currentGroupId.value = row?.groupId;
  refreshDevices(true);
};

onMounted(() => {
  if (!props.selectedId) return;
  refreshGroups();
  // 初始不查询设备列表，等待点击小组后再查询
});
watch(
  () => props.selectedId,
  () => {
    if (!props.selectedId) return;
    currentGroupId.value = null; // 重置选中的小组
    refreshGroups();
    // 切换项目时不查询设备列表
  }
);
</script>

<style scoped></style>
