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
          <div class="text-[#666]">已关联项目</div>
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

const props = defineProps({
  zkwId: { type: [String, Number], default: null }
});

const emits = defineEmits(["success"]);

const visible = ref(false);
const leftKeyword = ref("");
const rightKeyword = ref("");

// 列配置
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

// 左侧已关联项目列表（Mock）
const leftApi = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        { id: 1, itemCode: "WBC001", itemName: "白细胞", enName: "WBC" },
        { id: 2, itemCode: "RBC001", itemName: "红细胞", enName: "RBC" }
      ];

      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 200);
  });
};

// 右侧未关联项目列表（Mock）
const rightApi = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const allData = [
        { id: 3, code: "HGB001", tname: "血红蛋白", enName: "HGB" },
        { id: 4, code: "PLT001", tname: "血小板", enName: "PLT" },
        { id: 5, code: "ALT001", tname: "谷丙转氨酶", enName: "ALT" }
      ];

      const filteredData = rightKeyword.value ? allData.filter((item) => item.tname.includes(rightKeyword.value) || item.code.includes(rightKeyword.value)) : allData;

      resolve({
        code: 200,
        data: {
          records: filteredData,
          total: filteredData.length
        }
      });
    }, 200);
  });
};

const leftTbl = ref(null);
const rightTbl = ref(null);
const leftSel = ref([]);
const rightSel = ref([]);

const onLeftSelection = (rows) => (leftSel.value = rows || []);
const onRightSelection = (rows) => (rightSel.value = rows || []);

// 加入
const moveToLeft = async () => {
  if (!rightSel.value.length || !props.zkwId) return;

  // TODO: 调用接口
  ElMessage.success("加入成功");

  rightSel.value = [];
  leftSel.value = [];
  rightTbl.value?.getList({}, true);
  leftTbl.value?.getList({}, true);
};

// 移除
const moveToRight = async () => {
  if (!leftSel.value.length) return;

  // TODO: 调用接口
  ElMessage.success("移除成功");

  leftSel.value = [];
  rightSel.value = [];
  rightTbl.value?.getList({}, true);
  leftTbl.value?.getList({}, true);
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
