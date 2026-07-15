<template>
  <el-dialog :model-value="visible" title="关联微生物" width="1500px" :close-on-click-modal="false" @close="onClose">
    <div class="h-[60vh] flex gap-3 min-w-0 overflow-hidden">
      <!-- 左：已关联微生物 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 min-w-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <div class="text-[#666]">{{ props.selectedName }}已关联微生物</div>
          <div class="flex-1"></div>
          <el-input class="w-[280px]" v-model="leftKeyword" placeholder="微生物名称/编码/简称/简码" clearable @change="$refs.leftTbl?.getList({}, true)" @keyup.enter="$refs.leftTbl?.getList({}, true)" />
          <el-button type="primary" @click="$refs.leftTbl?.getList({}, true)">查询</el-button>
        </div>
        <div class="flex-1 min-h-0 overflow-auto">
          <ShowTable 
            ref="leftTbl" 
            class="flex-1" 
            :columns="leftColumns" 
            :is-show-selection="true" 
            :pagination-is-show="true" 
            :get-list-api="leftApi" 
            @handleSelectionChange="onLeftSelection"
          />
        </div>
      </div>

      <!-- 中间按钮 -->
      <div class="w-[80px] flex flex-col items-center justify-center gap-3">
        <el-button type="primary" @click="moveToLeft" :disabled="!rightSel.length">< 加入</el-button>
        <el-button type="primary" @click="moveToRight" :disabled="!leftSel.length" style="margin-left: 0;">移除 ></el-button>
      </div>

      <!-- 右：全部微生物 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <div class="flex-1"></div>
          <div class="flex items-center gap-2">
            <el-input class="w-[280px]" v-model="rightKeyword" placeholder="微生物名称/编码/简称/简码" clearable @change="$refs.rightTbl?.getList({}, true)" @keyup.enter="$refs.rightTbl?.getList({}, true)" />
            <el-button type="primary" @click="$refs.rightTbl?.getList({}, true)">查询</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0 overflow-auto">
          <ShowTable 
            ref="rightTbl" 
            class="flex-1" 
            :columns="rightColumns" 
            :is-show-selection="true" 
            :pagination-is-show="true" 
            :get-list-api="rightApi" 
            @handleSelectionChange="onRightSelection"
          />
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, nextTick, computed } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { wswwh_getTableList, wswwh_relevancySensitive, wswwh_cancelRelevancySensitive } from "@/api/server/wsw/wswjcsz/wswjcsz";

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedName: { type: String, default: "" }
});

const emits = defineEmits(["save"]);

const visible = ref(false);

// 查询关键字
const leftKeyword = ref("");
const rightKeyword = ref("");

// 列配置
const leftColumns = [
  { prop: "tname", label: "微生物名称", minWidth: 160 },
  { prop: "nameShort", label: "简称", width: 120 },
  { prop: "code", label: "编码", width: 100 },
];

const rightColumns = [
  { prop: "drugSensitiveGroupName", label: "药敏组名称", minWidth: 160 },
  { prop: "tname", label: "微生物名称", minWidth: 160 },
  { prop: "nameShort", label: "简称", width: 120 },
  { prop: "code", label: "编码", width: 100 }
];

// 表接口
const leftApi = async (params) => {
  if (!props.selectedId) {
    return { code: 0, data: { records: [], total: 0 } };
  }
  const res = await wswwh_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 10,
    keyword: leftKeyword.value,
    drugSensitiveGroup: props.selectedId
  });
  return res;
};

const rightApi = async (params) => {
  const res = await wswwh_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 10,
    keyword: rightKeyword.value,
    notDrugSensitiveGroup: props.selectedId
    // 不传 drugSensitiveGroup，获取全部微生物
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

// 加入
const moveToLeft = async () => {
  if (!rightSel.value.length || !props.selectedId) {
    ElMessage.warning("请选择要加入的微生物");
    return;
  }
  const ids = rightSel.value.map((r) => r.id);
  await wswwh_relevancySensitive({ 
    sensitivityId: props.selectedId, 
    ids 
  });
  ElMessage.success("加入成功");
  rightSel.value = [];
  leftSel.value = [];
  leftTbl.value?.getList({}, true);
  rightTbl.value?.getList({}, true);
  emits("save");
};

// 移除
const moveToRight = async () => {
  if (!leftSel.value.length) {
    ElMessage.warning("请选择要移除的微生物");
    return;
  }
  const ids = leftSel.value.map((r) => r.id);
  await wswwh_cancelRelevancySensitive({ ids,sensitivityId:props.selectedId });
  ElMessage.success("移除成功");
  leftSel.value = [];
  rightSel.value = [];
  leftTbl.value?.getList({}, true);
  rightTbl.value?.getList({}, true);
  emits("save");
};

const openDialog = () => {
  visible.value = true;
  leftKeyword.value = "";
  rightKeyword.value = "";
  nextTick(() => {
    leftTbl.value?.getList({}, true);
    rightTbl.value?.getList({}, true);
  });
};

const onClose = () => {
  visible.value = false;
  leftSel.value = [];
  rightSel.value = [];
  emits("save");
};

defineExpose({ openDialog });
</script>

<style scoped>
:deep(.el-dialog__body) {
  overflow: hidden;
}
</style>
