<template>
  <el-dialog :model-value="visible" title="添加关联项目" width="1500px" :close-on-click-modal="false" @close="onClose">
    <div class="h-[60vh] flex gap-3 min-w-0 overflow-hidden">
      <!-- 左：已关联项目 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 min-w-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <div class="text-[#666]">{{ leftTitle }}</div>
        </div>
        <div class="flex-1 min-h-0 overflow-auto">
          <ShowTable ref="leftTbl" class="flex-1" :columns="leftColumns" :is-show-selection="true" :pagination-is-show="true" :get-list-api="leftApi" @handleSelectionChange="onLeftSelection">
            <template #sampleUniqueFlag="{ row }">
              {{ row.sampleUniqueFlag === 1 ? "是" : "否" }}
            </template>
          </ShowTable>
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
          <el-select class="w-[220px]" v-model="rightAssignType" @change="$refs.rightTbl?.getList({}, true)" :empty-values="['', null, undefined]" value-on-clear="4">
            <el-option v-for="(opt,index) in fixedDicts.SampleGroupItemTypeEnum" :key="index" :label="opt.name" :value="opt.value" />
          </el-select>
          <div class="ml-auto flex items-center gap-2">
            <el-input class="w-[280px]" v-model="rightKeyword" placeholder="项目名称/编码/英文名称" clearable @change="$refs.rightTbl?.getList({}, true)" />
            <el-button type="primary" @click="$refs.rightTbl?.getList({}, true)">查询</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0 overflow-auto">
          <ShowTable ref="rightTbl" class="flex-1" :columns="rightColumns" :is-show-selection="true" :pagination-is-show="true" :get-list-api="rightApi" @handleSelectionChange="onRightSelection">
            <template #sampleUniqueFlag="{ row }">
              {{ row.sampleUniqueFlag === 1 ? "是" : "否" }}
            </template>
          </ShowTable>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, nextTick, computed, watch } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { cyzgl_save, cyzgl_del, cyzgl_getTableList, xmsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { useFixedDicts } from "@/hooks/useDicts";
const props = defineProps({
  groupId: { type: [String, Number], default: null },
  groupName: { type: String, default: "" }
});
const emits = defineEmits(["success"]);
const { fixedDicts } = useFixedDicts([
  "SampleGroupItemTypeEnum" //采样组-过滤项目类型 SampleGroupItemTypeEnum
]);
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
  { prop: "enName", label: "英文名称", minWidth: 120 },
  { prop: "sampleUniqueFlag", label: "唯一采样组", width: 80 },
  { prop: "sampleGroupNames", label: "指定到采样组", minWidth: 120 },
];

// 右侧下拉筛选（对应 xmsz_getTableList 的 type）
const rightAssignType = ref('4');
// 表接口（左：已关联；右：未关联）
const leftApi = async (params) => {
  const res = await cyzgl_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 10,
    keyword: leftKeyword.value,
    groupId: props.groupId
  });
  return res;
};
const rightApi = async (params) => {
  const res = await xmsz_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 10,
    keyword: rightKeyword.value,
    groupId: props.groupId,
    sampleGroupType: rightAssignType.value,
    status:1
  });
  return res;
};
const leftTbl = ref(null);
const rightTbl = ref(null);
// 勾选
const leftSel = ref([]);
const rightSel = ref([]);
const onLeftSelection = (rows) => (leftSel.value = rows || []);
const onRightSelection = (rows) => (rightSel.value = rows || []);

// 加入/移除
const moveToLeft = async () => {
  if (!rightSel.value.length || !props.groupId) return;
  const itemIds = rightSel.value.map((r) => r.id);
  await cyzgl_save({ groupId: props.groupId, itemIds });
  rightSel.value = [];
  leftSel.value = [];
  rightTbl.value?.getList({ groupId: props.groupId }, true);
  leftTbl.value?.getList({ groupId: props.groupId }, true);
  ElMessage.success("加入成功");
};
const moveToRight = async () => {
  if (!leftSel.value.length) return;
  const ids = leftSel.value.map((r) => r.id);
  await cyzgl_del({ ids });
  leftSel.value = [];
  rightSel.value = [];
  rightTbl.value?.getList({ groupId: props.groupId }, true);
  leftTbl.value?.getList({ groupId: props.groupId }, true);
  ElMessage.success("移除成功");
};

// 保存
const saveLeft = async () => {
  ElMessage.success("左侧已保存（Mock）");
  emits("success");
};
const saveAll = async () => {
  // TODO: 调用接口保存 leftData.value 为该组的关联列表
  emits("save", { groupId: props.groupId, items: leftData.value });
  ElMessage.success("已保存关联项目（Mock）");
  visible.value = false;
};
const open = () => {
  rightAssignType.value = "4";
  visible.value = true;
  nextTick(() => {
    leftTbl.value?.getList({ groupId: props.groupId }, true);
    rightTbl.value?.getList({ groupId: props.groupId }, true);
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
