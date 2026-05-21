<template>
  <el-dialog :model-value="visible" title="添加关联项目" width="1500px" :close-on-click-modal="false" @close="onClose">
    <div class="h-[60vh] flex gap-3 min-w-0 overflow-hidden">
      <!-- 左：已关联项目 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 min-w-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <div class="text-[#666]">{{ leftTitle }}</div>
        </div>
        <div class="flex-1 min-h-0 overflow-auto">
          <ShowTable ref="leftTbl" class="flex-1" :columns="leftColumns" :is-show-selection="true" :pagination-is-show="true" :get-list-api="leftApi" row-key="id" :reserve-selection="true" @handleSelectionChange="onLeftSelection" />
        </div>
      </div>

      <!-- 中间按钮 -->
      <div class="w-[80px] flex flex-col items-center justify-center gap-3">
        <el-button type="primary" @click="moveToLeft" :disabled="!rightSel.length">< 加入</el-button>
        <el-button type="primary" @click="moveToRight" :disabled="!leftSel.length" style="margin-left: 0">移除 ></el-button>
      </div>

      <!-- 右：未指定至样本组 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <div class="ml-auto flex items-center gap-2">
            <el-input class="w-[280px]" v-model="rightKeyword" placeholder="项目名称/编码/英文名称" clearable @change="$refs.rightTbl?.getList({}, true)" />
            <el-button type="primary" @click="$refs.rightTbl?.getList({}, true)">查询</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0 overflow-auto">
          <ShowTable ref="rightTbl" class="flex-1" :columns="rightColumns" :is-show-selection="true" :pagination-is-show="true" :get-list-api="rightApi" row-key="id" :reserve-selection="true" @handleSelectionChange="onRightSelection" />
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, nextTick, computed } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { yqsz_yqxm_save, yqsz_yqxm_del, yqsz_yqxm_getTableList, xmsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  groupName: { type: String, default: "" },
  selectedRow: { type: Object, default: () => ({}) }
});
const emits = defineEmits(["success"]);

const visible = ref(false);
// UI 文本
const leftTitle = computed(() => (props.groupName ? `${props.groupName} 已关联项目` : "已关联项目"));

// 查询关键字
const leftKeyword = ref("");
const rightKeyword = ref("");

// 列配置（对齐后端返回字段）
const leftColumns = [
  { prop: "itemCode", label: "项目编码", width: 120 },
  { prop: "itemName", label: "项目名称", minWidth: 160 },
  { prop: "enName", label: "英文名称", minWidth: 120 }
];
const rightColumns = [
  { prop: "code", label: "项目编码", width: 120 },
  { prop: "tname", label: "项目名称", minWidth: 160 },
  { prop: "enName", label: "英文名称", minWidth: 120 }
];

// 选择缓存（仅用于前端勾选，不再用本地数据源）

// 表接口：左侧=已关联项目，右侧=项目库
const leftApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 10;
  const offset = (pageNum - 1) * pageSize;
  const keyword = leftKeyword.value || undefined;
  const instrumentId = props.selectedId || undefined;
  const res = await yqsz_yqxm_getTableList({ pageNum, pageSize, offset, keyword, instrumentId });
  return res;
};
const rightApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 10;
  const keyword = rightKeyword.value || undefined;
  const res = await xmsz_getTableList({ pageNum, pageSize, keyword, excludeInstrumentId: props.selectedId, testGroupId: props.selectedRow?.groupId });
  return res;
};
const leftTbl = ref(null);
const rightTbl = ref(null);
// 勾选
const leftSel = ref([]);
const rightSel = ref([]);
const mergeSelectedRows = (cache, rows) => {
  // 按 id 合并当前页与历史勾选，翻页后继续保留已选项目
  const map = new Map();
  cache.forEach((item) => {
    map.set(item.id, item);
  });
  rows.forEach((item) => {
    map.set(item.id, item);
  });
  return Array.from(map.values());
};
const onLeftSelection = (rows) => {
  leftSel.value = mergeSelectedRows(leftSel.value, rows || []);
};
const onRightSelection = (rows) => {
  rightSel.value = mergeSelectedRows(rightSel.value, rows || []);
};

// 加入/移除（与参照弹窗一致，调用后端接口）
const moveToLeft = async () => {
  if (!rightSel.value.length || !props.selectedId) return;
  const itemIds = rightSel.value.map((r) => r.id);
  await yqsz_yqxm_save({ instrumentId: props.selectedId, itemIds });
  // 操作完成后清空已选，避免翻页缓存继续保留本次勾选
  leftSel.value = [];
  rightSel.value = [];
  leftTbl.value?.elTableRef?.clearSelection?.();
  rightTbl.value?.elTableRef?.clearSelection?.();
  // 重新拉取列表，刷新勾选状态
  rightTbl.value?.getList({ instrumentId: props.selectedId }, true);
  leftTbl.value?.getList({ instrumentId: props.selectedId }, true);
  ElMessage.success("加入成功");
};
const moveToRight = async () => {
  if (!leftSel.value.length) return;
  const ids = leftSel.value.map((r) => r.id);
  await yqsz_yqxm_del({ ids });
  // 操作完成后清空已选，避免翻页缓存继续保留本次勾选
  leftSel.value = [];
  rightSel.value = [];
  leftTbl.value?.elTableRef?.clearSelection?.();
  rightTbl.value?.elTableRef?.clearSelection?.();
  // 重新拉取列表，刷新勾选状态
  rightTbl.value?.getList({ instrumentId: props.selectedId }, true);
  leftTbl.value?.getList({ instrumentId: props.selectedId }, true);
  ElMessage.success("移除成功");
};

const open = () => {
  visible.value = true;
  nextTick(() => {
    leftSel.value = [];
    rightSel.value = [];
    leftTbl.value?.getList({}, true);
    rightTbl.value?.getList({}, true);
  });
};
const onClose = () => {
  visible.value = false;
  emits("success");
};
defineExpose({ open });
</script>

<style scoped>
/* 保证弹窗内容不会溢出到外部，内部各面板自带滚动 */
:deep(.el-dialog__body) {
  overflow: hidden;
}
</style>
