<template>
  <el-dialog :model-value="visible" title="关联抗生素" width="80%" :close-on-click-modal="false" @close="onClose">
    <div class="h-[60vh] flex gap-3 min-w-0 overflow-hidden">
      <!-- 左：药敏组已关联抗生素 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 min-w-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <div class="text-[#666]">葡萄球菌已关联抗生素</div>
          <el-button type="primary" size="small" @click="leftTbl?.getList({}, true)">保存</el-button>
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

      <!-- 右：全部抗生素 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 flex flex-col">
        <div class="mb-2">
          <!-- 实验类型筛选 -->
          <div class="flex items-center gap-2 mb-2">
            <span class="text-[#666]">选择指定实验类型抗生素:</span>
            <el-radio-group v-model="expType" @change="$refs.rightTbl?.getList({}, true)">
              <el-radio label="0">实验性</el-radio>
              <el-radio label="1">MIC</el-radio>
              <el-radio label="2">KB</el-radio>
              <el-radio label="3">Etest</el-radio>
              <el-radio label="4">稀释法</el-radio>
            </el-radio-group>
            <span class="text-[#666] ml-4">微生物编号:</span>
            <el-select v-model="microbeType" class="w-[160px]" placeholder="请选择" @change="$refs.rightTbl?.getList({}, true)">
              <el-option label="全部类型" value="" />
              <el-option label="类型1" value="1" />
              <el-option label="类型2" value="2" />
            </el-select>
          </div>
          <!-- 搜索 -->
          <div class="flex items-center gap-2">
            <div class="flex-1"></div>
            <el-input class="w-[280px]" v-model="rightKeyword" placeholder="抗生素名称/抗生素代码/简称" clearable @change="$refs.rightTbl?.getList({}, true)" />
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
import { 
  ymgzwh_ckfw_getTableList, 
  ymgzwh_ckfw_add_gl, 
  ymgzwh_ckfw_del,
  ksswh_getTableList 
} from "@/api/server/wsw/wswjcsz/wswjcsz";

const props = defineProps({
  selectedId: { type: [String, Number], default: null }
});

const emits = defineEmits(["save"]);

const visible = ref(false);

// 筛选条件
const expType = ref("0"); // 实验类型：0-实验性, 1-MIC, 2-KB, 3-Etest, 4-稀释法
const microbeType = ref(""); // 微生物类型
const rightKeyword = ref("");

// 列配置
const leftColumns = [
  { prop: "microbeShortName", label: "微生物简称", width: 120 },
  { prop: "experimentalTypeName", label: "实验类型", width: 100 },
  { prop: "antibioticName", label: "抗生素名称", minWidth: 140 },
  { prop: "instrumentCode", label: "代码", width: 80 },
  { prop: "antibioticEnglishType", label: "抗生素类型", width: 120 },
  { prop: "useProductCode", label: "用户编码", width: 100 }
];

const rightColumns = [
  { prop: "tname", label: "抗生素名称", minWidth: 140 },
  { prop: "instrumentCode", label: "代码", width: 80 },
  { prop: "enName", label: "英文名", minWidth: 120 },
  { prop: "antibioticEnglishType", label: "抗生素类型", width: 120 }
];

// 表接口
const leftApi = async (params) => {
  if (!props.selectedId) {
    return { code: 0, data: { records: [], total: 0 } };
  }
  const res = await ymgzwh_ckfw_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 10,
    sensitiveId: props.selectedId, // 药敏组ID
    experimentalType: expType.value
  });
  return res;
};

const rightApi = async (params) => {
  const res = await ksswh_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 10,
    keyword: rightKeyword.value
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
    ElMessage.warning("请选择要加入的抗生素");
    return;
  }
  const antibioticIds = rightSel.value.map((r) => r.id);
  await ymgzwh_ckfw_add_gl({ 
    sensitiveId: props.selectedId,
    antibioticIds,
    experimentalType: expType.value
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
    ElMessage.warning("请选择要移除的抗生素");
    return;
  }
  const ids = leftSel.value.map((r) => r.id);
  await ymgzwh_ckfw_del({ ids });
  ElMessage.success("移除成功");
  leftSel.value = [];
  rightSel.value = [];
  leftTbl.value?.getList({}, true);
  rightTbl.value?.getList({}, true);
  emits("save");
};

const openDialog = () => {
  visible.value = true;
  expType.value = "0";
  microbeType.value = "";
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
};

defineExpose({ openDialog });
</script>

<style scoped>
:deep(.el-dialog__body) {
  overflow: hidden;
}
</style>
