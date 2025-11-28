<template>
  <el-dialog :model-value="visible" title="关联抗生素" width="80%" :close-on-click-modal="false" @close="onClose">
    <div>
      <div class="flex items-center gap-2 mb-2">
        <!-- 实验类型筛选 -->
        <div class="flex items-center gap-2 mb-2">
          <span class="text-[#666]">选择指定实验类型抗生素:</span>
          <span>实验性:</span>
          <el-radio-group v-model="expType">
            <el-radio v-for="s in selectOptions.sylxOptions" :key="s.id" :label="s.name" :value="s.id" />
          </el-radio-group>
          <span class="text-[#666] ml-4">微生物选择:</span>
          <el-select :empty-values="[null, undefined]" :value-on-clear="null" v-model="microbeType" class="w-[160px]" placeholder="请选择">
            <el-option v-for="s in selectOptions.microbeTypeOptions" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
          <span>样本类型:</span>
          <el-select :empty-values="[null, undefined]" :value-on-clear="null" v-model="sampleType" class="w-[160px]" placeholder="请选择">
            <el-option v-for="s in selectOptions.yblxOptions" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
          <!-- 重置 -->
          <el-button plain @click="reset">重置</el-button>
          <!-- 确认 -->
          <el-button type="primary" @click="confirm">确认</el-button>
        </div>
      </div>
      <div class="flex gap-3 min-w-0 overflow-hidden h-[60vh] overflow-hidden">
        <!-- 左：药敏组已关联抗生素 -->
        <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 min-w-0 flex flex-col">
          <div class="flex items-center gap-2 mb-2">
            <div class="text-[#666]">{{ props.selectedName }}已关联抗生素</div>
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

        <!-- 右：全部抗生素 -->
        <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 flex flex-col">
          <div class="mb-2">
            <!-- 搜索 -->
            <div class="flex items-center gap-2">
              <div class="flex-1"></div>
              <el-input class="w-[280px]" v-model="rightKeyword" placeholder="抗生素名称/抗生素代码/简称" clearable @change="$refs.rightTbl?.getList({}, true)" />
              <el-button type="primary" @click="$refs.rightTbl?.getList({}, true)">查询</el-button>
            </div>
          </div>
          <div class="flex-1 min-h-0 overflow-auto">
            <ShowTable ref="rightTbl" class="flex-1" :columns="rightColumns" :is-show-selection="true" :pagination-is-show="true" :get-list-api="rightApi" @handleSelectionChange="onRightSelection" />
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, nextTick, computed } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { ymgzwh_ckfw_getTableList, ymgzwh_ckfw_add_gl, ymgzwh_ckfw_del, ksswh_getTableList } from "@/api/server/wsw/wswjcsz/wswjcsz";

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedName: { type: String, default: "" }
});

const emits = defineEmits(["save"]);

const visible = ref(false);

// 筛选条件
const expType = ref("0"); // 实验类型：0-实验性, 1-MIC, 2-KB, 3-Etest, 4-稀释法
const microbeType = ref(""); // 微生物类型
const sampleType = ref(""); //样本类型
const rightKeyword = ref(""); //抗生素名称/抗生素代码/简称
const selectOptions = reactive({
  sylxOptions: [
    { id: 1, name: "MIC" },
    { id: 2, name: "K-B" },
    { id: 3, name: "ETest" },
    { id: 4, name: "稀释法" }
  ], //实验类型
  yblxOptions: [
    { id: "", name: "全部样本类型" },
    { id: 0, name: "未指定" },
    { id: 1, name: "已指定" },
    { id: 2, name: "血清" },
    { id: 3, name: "全血" },
    { id: 4, name: "尿液" },
    { id: 5, name: "胸水" },
    { id: 6, name: "腹水" },
    { id: 7, name: "脑脊液" }
  ], //样本类型
  microbeTypeOptions: [
    { id: "", name: "全部" },
    { id: 0, name: "未指定微生物" },
    { id: 1, name: "已指定微生物" },
    { id: 2, name: "当前选中微生物" }
  ] //微生物选择
});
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
    microbeId: microbeType.value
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
  if (!rightSel.value.length) {
    ElMessage.warning("请选择要加入的抗生素");
    return;
  }
  const antibioticIds = rightSel.value.map((r) => r.id);
  await ymgzwh_ckfw_add_gl({
    sensitiveId: props.selectedId, //药敏组ID
    antibioticIds: antibioticIds, //抗生素ID
    microbeId: microbeType.value, //微生物ID
    sampleType: sampleType.value, //样本类型
    experimentalType: expType.value //实验类型实验类型 1:MIC 2:k-B 3:ETest 4:稀释法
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

// 重置
const reset = () => {
  expType.value = "0";
  microbeType.value = "";
  sampleType.value = "";
  rightKeyword.value = "";
  leftTbl.value?.getList({}, true);
  rightTbl.value?.getList({}, true);
};

// 确认
const confirm = () => {
  leftTbl.value?.getList(
    {
      microbeId: microbeType.value
    },
    true
  );
  rightTbl.value?.getList(
    {
      keyword: rightKeyword.value
    },
    true
  );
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
