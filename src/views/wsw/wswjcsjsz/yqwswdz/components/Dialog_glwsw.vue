<template>
  <el-dialog :model-value="visible" :title="`${selectedName} - 关联微生物`" width="1500px" :close-on-click-modal="false" @close="onClose">
    <div class="h-[60vh] flex gap-3 min-w-0 overflow-hidden">
      <!-- 左：已关联微生物 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 min-w-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <div class="text-[#666] font-medium">仪器已关联微生物</div>
          <div class="ml-auto flex items-center gap-2">
            <el-input class="w-[280px]" v-model="leftKeyword" placeholder="微生物名称/简称/编码" clearable @change="leftTbl?.getList({}, true)" @keyup.enter="leftTbl?.getList({}, true)" />
            <el-button type="primary" @click="leftTbl?.getList({}, true)">查询</el-button>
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

      <!-- 右：全部微生物 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <div class="text-[#666] font-medium">全部微生物</div>
          <div class="ml-auto flex items-center gap-2">
            <el-input class="w-[280px]" v-model="rightKeyword" placeholder="微生物名称/简称/编码" clearable @change="rightTbl?.getList({}, true)" @keyup.enter="rightTbl?.getList({}, true)" />
            <el-button type="primary" @click="rightTbl?.getList({}, true)">查询</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0 overflow-auto">
          <ShowTable ref="rightTbl" class="flex-1" :columns="rightColumns" :is-show-selection="true" :pagination-is-show="true" :get-list-api="rightApi" @handleSelectionChange="onRightSelection" />
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, nextTick } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { yqwswdz_yqwsw_getTableList, yqwswdz_yqwsw_add_gl, yqwswdz_yqwsw_del_gl,yqwswdz_yqwsw_unsetList } from "@/api/server/wsw/wswjcsz/wswjcsz";

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedName: { type: String, default: "" }
});
const emits = defineEmits(["success"]);

const visible = ref(false);

// 查询关键字
const leftKeyword = ref("");
const rightKeyword = ref("");

// 列配置（对齐后端返回字段）
const leftColumns = [
  { prop: "tname", label: "微生物名称", minWidth: 160 },
  { prop: "nameShort", label: "简称", width: 100 },
  { prop: "enName", label: "英文名称", minWidth: 120 },
  { prop: "instrumentCode", label: "仪器代码", width: 120 }
];
const rightColumns = [
  { prop: "tname", label: "微生物名称", minWidth: 160 },
  { prop: "nameShort", label: "简称", width: 100 },
  { prop: "enName", label: "英文名称", minWidth: 120 },
  { prop: "code", label: "编码", width: 100 }
];

// 表接口（左：已关联；右：全部微生物）
const leftApi = async (params) => {
  if (!props.selectedId) {
    return { code: 0, data: { records: [], total: 0 } };
  }
  const res = await yqwswdz_yqwsw_getTableList({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    offset: ((params?.currentPage || 1) - 1) * (params?.pageSize || 20),
    keyword: leftKeyword.value || "",
    id: props.selectedId
  });
  return res;
};

const rightApi = async (params) => {
  const res = await yqwswdz_yqwsw_unsetList({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    offset: ((params?.currentPage || 1) - 1) * (params?.pageSize || 20),
    keyword: rightKeyword.value || "",
    id: props.selectedId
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
  if (!rightSel.value.length || !props.selectedId) return;
  const ids = rightSel.value.map((r) => r.id);
  await yqwswdz_yqwsw_add_gl({ ids, instrumentId: props.selectedId });
  rightSel.value = [];
  leftSel.value = [];
  rightTbl.value?.getList({}, true);
  leftTbl.value?.getList({}, true);
  ElMessage.success("加入成功");
  emits("success");
};

const moveToRight = async () => {
  if (!leftSel.value.length) return;
  const ids = leftSel.value.map((r) => r.id);
  await yqwswdz_yqwsw_del_gl({ ids });
  leftSel.value = [];
  rightSel.value = [];
  rightTbl.value?.getList({}, true);
  leftTbl.value?.getList({}, true);
  ElMessage.success("移除成功");
  emits("success");
};

const open = () => {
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
