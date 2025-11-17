<template>
  <el-dialog :model-value="visible" title="添加关联项目" width="80%" :close-on-click-modal="false" @close="onClose">
    <div class="h-[60vh] flex gap-3 min-w-0 overflow-hidden">
      <!-- 左：已关联项目 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 min-w-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <div class="text-[#666]">{{ leftTitle }}</div>
          <div class="ml-auto flex items-center gap-2">
            <el-button type="primary" @click="saveLeft">保存</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0 overflow-auto">
          <ShowTable ref="leftTbl" class="flex-1" :columns="leftColumns" :is-show-selection="true" :pagination-is-show="true" :get-list-api="leftApi" @handleSelectionChange="onLeftSelection" />
        </div>
      </div>

      <!-- 中间按钮 -->
      <div class="w-[80px] flex flex-col items-center justify-center gap-3">
        <el-button type="primary" @click="moveToLeft" :disabled="!rightSel.length">< 加入</el-button>
        <el-button type="primary" @click="moveToRight" :disabled="!leftSel.length" style="margin-left: 0;">移除 ></el-button>
      </div>

      <!-- 右：未指定至样本组 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <el-select class="w-[220px]" v-model="rightAssignType" :teleported="false" @change="$refs.rightTbl?.getList({}, true)">
            <el-option v-for="opt in rightAssignOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
          <div class="ml-auto flex items-center gap-2">
            <el-input class="w-[280px]" v-model="rightKeyword" placeholder="项目名称/编码/英文名称" clearable @change="$refs.rightTbl?.getList({}, true)" />
            <el-button type="primary" @click="$refs.rightTbl?.getList({}, true)">查询</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0 overflow-auto">
          <ShowTable ref="rightTbl" class="flex-1" :columns="rightColumns" :is-show-selection="true" :pagination-is-show="true" :get-list-api="rightApi" @handleSelectionChange="onRightSelection" />
        </div>
      </div>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="saveAll">保存</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, nextTick, computed, watch } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";

const props = defineProps({
  groupId: { type: [String, Number], default: null },
  groupName: { type: String, default: "" }
});
const emits = defineEmits(["save"]);

const visible = ref(false);
// UI 文本
const leftTitle = computed(() => (props.groupName ? `${props.groupName} 已关联项目` : "已关联项目"));

// 查询关键字
const leftKeyword = ref("");
const rightKeyword = ref("");

// 列配置（可按需扩展）
const leftColumns = [
  { prop: "code", label: "项目编码", width: 120 },
  { prop: "name", label: "项目名称", minWidth: 160 },
  { prop: "en", label: "英文名称", minWidth: 120 },
  { prop: "userCode", label: "用户编码", minWidth: 120 }
];
const rightColumns = [
  { prop: "code", label: "项目编码", width: 120 },
  { prop: "name", label: "项目名称", minWidth: 160 },
  { prop: "en", label: "英文名称", minWidth: 120 },
  { prop: "onlyOne", label: "唯一采样组", width: 100 },
  { prop: "assignedCount", label: "指定至采样组", width: 120 }
];

// Mock 数据状态（后续替换为接口）
const leftData = ref([]); // 已关联
const rightData = ref([]); // 未指定
// 右侧下拉筛选
const rightAssignType = ref("unassigned");
const rightAssignOptions = [
  { label: "未指定采样组项目", value: "unassigned" },
  { label: "指定到唯一采样组项目", value: "unique" },
  { label: "指定到多个采样组项目", value: "multiple" },
  { label: "全部项目", value: "all" }
];

// 初始化/重置在 open() 中进行

// 表接口
const leftApi = async (params) => {
  const kw = (leftKeyword.value || "").toLowerCase();
  const filtered = leftData.value.filter((r) => !kw || r.name.toLowerCase().includes(kw) || r.en.toLowerCase().includes(kw) || r.code.toLowerCase().includes(kw));
  const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 10);
  return { code: 200, data: { records: filtered.slice(start, start + (params?.pageSize || 10)), total: filtered.length } };
};
const rightApi = async (params) => {
  const kw = (rightKeyword.value || "").toLowerCase();
  let list = rightData.value;
  // 下拉筛选
  list = list.filter((r) => {
    if (rightAssignType.value === "all") return true;
    if (rightAssignType.value === "unassigned") return (r.assignedCount || 0) === 0;
    if (rightAssignType.value === "unique") return (r.assignedCount || 0) === 1;
    if (rightAssignType.value === "multiple") return (r.assignedCount || 0) >= 2;
    return true;
  });
  const filtered = list.filter((r) => !kw || r.name.toLowerCase().includes(kw) || r.en.toLowerCase().includes(kw) || r.code.toLowerCase().includes(kw));
  const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 10);
  return { code: 200, data: { records: filtered.slice(start, start + (params?.pageSize || 10)), total: filtered.length } };
};
const leftTbl = ref(null);
const rightTbl = ref(null);
// 勾选
const leftSel = ref([]);
const rightSel = ref([]);
const onLeftSelection = (rows) => (leftSel.value = rows || []);
const onRightSelection = (rows) => (rightSel.value = rows || []);

// 移动
const moveToLeft = () => {
  if (!rightSel.value.length) return;
  const ids = new Set(rightSel.value.map((r) => r.id));
  const moved = rightData.value.filter((r) => ids.has(r.id));
  rightData.value = rightData.value.filter((r) => !ids.has(r.id));
  leftData.value = [...leftData.value, ...moved];
  rightSel.value = [];
  nextTick(() => {
    rightTbl.value?.getList({}, true);
    leftTbl.value?.getList({}, true);
  });
};
const moveToRight = () => {
  if (!leftSel.value.length) return;
  const ids = new Set(leftSel.value.map((r) => r.id));
  const moved = leftData.value.filter((r) => ids.has(r.id));
  leftData.value = leftData.value.filter((r) => !ids.has(r.id));
  rightData.value = [...rightData.value, ...moved];
  leftSel.value = [];
  nextTick(() => {
    rightTbl.value?.getList({}, true);
    leftTbl.value?.getList({}, true);
  });
};

// 保存
const saveLeft = async () => {
  ElMessage.success("左侧已保存（Mock）");
};
const saveAll = async () => {
  // TODO: 调用接口保存 leftData.value 为该组的关联列表
  emits("save", { groupId: props.groupId, items: leftData.value });
  ElMessage.success("已保存关联项目（Mock）");
  visible.value = false;
};
const open = () => {
  // 打开时加载 mock 数据（或请求接口）
  leftData.value = Array.from({ length: 6 }).map((_, i) => ({ id: i + 100, code: `AL${String(i + 1).padStart(4, "0")}`, name: `已关联项目${i + 1}`, en: `LE${i + 1}` }));
  rightData.value = Array.from({ length: 20 }).map((_, i) => {
    const assignedCount = i % 3; // 0未指定,1唯一,2多个
    return {
      id: i + 1,
      code: `BH${String(i + 1).padStart(4, "0")}`,
      name: `项目${i + 1}`,
      en: `EN${i + 1}`,
      onlyOne: assignedCount === 1 ? "是" : "否",
      assignedCount
    };
  });
  visible.value = true;
  nextTick(() => {
    leftTbl.value?.getList({}, true);
    rightTbl.value?.getList({}, true);
  });
};
const onClose = () => {
  visible.value = false;
};
defineExpose({ open });
</script>

<style scoped>
/* 保证弹窗内容不会溢出到外部，内部各面板自带滚动 */
:deep(.el-dialog__body) {
  overflow: hidden;
}
</style>
