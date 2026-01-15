<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 10:00:00
 * @Description: 关联项目弹框
-->
<template>
  <el-dialog :model-value="visible" title="添加关联项目" width="1400px" :close-on-click-modal="false" @close="onClose">
    <div class="h-[60vh] flex gap-3 min-w-0 overflow-hidden">
      <!-- 左：已关联项目 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 min-w-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <div class="text-[#666]">关联项目</div>
        </div>
        <div class="flex-1 min-h-0 overflow-auto">
          <ShowTable ref="leftTbl" class="flex-1" :columns="leftColumns" :is-show-selection="true" :pagination-is-show="true" :get-list-api="leftApi" @handleSelectionChange="onLeftSelection" />
        </div>
      </div>

      <!-- 中间按钮 -->
      <div class="w-[80px] flex flex-col items-center justify-center gap-3">
        <el-button type="primary" @click="moveToLeft" :disabled="!rightSel.length">< 加入</el-button>
        <el-button type="primary" @click="moveToRight" :disabled="!leftSel.length" style="margin-left: 0">移除 ></el-button>
      </div>

      <!-- 右：未关联项目 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <span class="text-[#666]">仪器项目</span>
          <div class="ml-auto flex items-center gap-2">
            <el-input class="w-[280px]" v-model="rightKeyword" placeholder="项目名称/编码" clearable @change="$refs.rightTbl?.getList({}, true)" />
            <el-button type="primary" @click="$refs.rightTbl?.getList({}, true)">查询</el-button>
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
import {
  yqzkw_getProjectList, //左侧列表
  yqzkw_addProject, //加入
  yqzkw_deleteProject //移除
} from "@/api/server/zk/Zkjcsjwh.js";
import { 
  yqsz_yqxm_getTableList,//右侧列表
 } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
const props = defineProps({
  zkwId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}), required: true }
});

const emits = defineEmits(["success"]);

const visible = ref(false);
const leftKeyword = ref("");
const rightKeyword = ref("");

// 列配置
const leftColumns = [
  { prop: "itemId", label: "项目ID", width: 100 },
  { prop: "itemName", label: "项目名称", minWidth: 160 },
  { prop: "itemShortName", label: "项目简称", minWidth: 120 }
];

const rightColumns = [
  { prop: "itemCode", label: "项目编码", width: 100 },
  { prop: "itemName", label: "项目名称", minWidth: 160 },
  { prop: "enName", label: "项目简称", minWidth: 120 }
];

// 左侧已关联项目列表
const leftApi = async (params) => {
  if (!props.zkwId) {
    return { code: 200, data: { records: [], total: 0 } };
  }
  
  const res = await yqzkw_getProjectList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 10,
    instQcMatId: props.zkwId
  });
  return res;
};

// 右侧仪器项目列表
const rightApi = async (params) => {
  console.log(11111111111,props.selectedRow);
  const res = await yqsz_yqxm_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 10,
    keyword: rightKeyword.value,
    status: 1,
    instrumentId: props.selectedRow.instrumentId
  });
  return res;
};

const leftTbl = ref(null);
const rightTbl = ref(null);
const leftSel = ref([]);
const rightSel = ref([]);

const onLeftSelection = (rows) => (leftSel.value = rows || []);
const onRightSelection = (rows) => (rightSel.value = rows || []);

// 加入
const moveToLeft = async () => {
  if (!rightSel.value.length || !props.zkwId) {
    ElMessage.warning("请选择要加入的项目");
    return;
  }

  const itemIds = rightSel.value.map((r) => r.itemId);
  const res = await yqzkw_addProject({
    instQcMatId: props.zkwId,
    itemIds: itemIds
  });
  
  if (res?.code === 0 || res?.code === 200) {
    ElMessage.success("加入成功");
    rightSel.value = [];
    leftSel.value = [];
    rightTbl.value?.getList({}, true);
    leftTbl.value?.getList({}, true);
    emits("success");
  }
};

// 移除
const moveToRight = async () => {
  if (!leftSel.value.length) {
    ElMessage.warning("请选择要移除的项目");
    return;
  }

  const ids = leftSel.value.map((r) => r.id);
  // 批量删除，一个一个调用删除接口
 await yqzkw_deleteProject({ids});
  
  ElMessage.success("移除成功");
  leftSel.value = [];
  rightSel.value = [];
  rightTbl.value?.getList({}, true);
  leftTbl.value?.getList({}, true);
  emits("success");
};

const open = () => {
  visible.value = true;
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
:deep(.el-dialog__body) {
  overflow: hidden;
}
</style>
