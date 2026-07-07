<template>
  <el-dialog :model-value="visible" title="关联抗生素" width="1500px" :close-on-click-modal="false" @close="onClose">
    <div>
      <div class="flex items-center gap-2 mb-2">
        <!-- 实验类型筛选 -->
        <div class="flex items-center gap-2 mb-2">
          <span class="text-[#666]">选择指定实验类型抗生素:</span>
          <span>实验类型:</span>
          <el-radio-group v-model="experimentalType" @change="leftTbl?.getList({}, true)">
            <el-radio v-for="s in fixedDicts.ExperimentalTypeEnum" :key="s.value" :label="s.name" :value="s.value" />
          </el-radio-group>
          <span class="text-[#666] ml-4">微生物选择:</span>
          <!-- <el-select :empty-values="[null, undefined]" :value-on-clear="null" v-model="microbeType" class="w-[160px]" placeholder="请选择">
            <el-option v-for="s in fixedDicts.microbeTypeOptions" :key="s.id" :label="s.name" :value="s.id" />
          </el-select> -->
          <searchSelectVal
            v-model="microbeType"
            placeholder="请选择"
            clearable
            class="w-[240px]"
            :httpFn="wswwh_getTableList"
            :sendData="{ status: 1, drugSensitiveGroup: props.selectedId }"
            label="tname"
            value="id"
            listName="records"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            :includeKeyword="true"
            style="width: 160px"
            :defaults="microbeDefaults"
            @change="leftTbl?.getList({}, true)"
          />
          <span>样本类型:</span>
          <el-select :empty-values="[null, undefined]" :value-on-clear="null" v-model="sampleType" class="w-[160px]" placeholder="请选择" @change="leftTbl?.getList({}, true)">
            <el-option v-for="s in dicts.sample_type" :key="s.value" :label="s.name" :value="s.value" />
          </el-select>
          <!-- 重置 -->
          <el-button plain @click="reset">重置</el-button>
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
              <el-input class="w-[280px]" v-model="rightKeyword" placeholder="抗生素名称/抗生素代码/简称" clearable @change="$refs.rightTbl?.getList({}, true)" @keyup.enter="$refs.rightTbl?.getList({}, true)" />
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
import { ymgzwh_ckfw_getTableList, ymgzwh_ckfw_add_gl, ymgzwh_ckfw_del, ksswh_getTableList, wswwh_getTableList } from "@/api/server/wsw/wswjcsz/wswjcsz";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { fixedDicts } = useFixedDicts([
  "ExperimentalTypeEnum" //试验类型
]);
const { dicts } = useDicts([
  "sample_type" //样本类型
]);
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedName: { type: String, default: "" }
});

const emits = defineEmits(["save"]);

const visible = ref(false);

// 筛选条件
const experimentalType = ref("1"); // 实验类型：0-实验类型, 1-MIC, 2-KB, 3-Etest, 4-稀释法
const microbeType = ref(null); // 微生物类型
const microbeDefaults = ref([]); // 微生物回显默认值
const sampleType = ref(null); //样本类型
const rightKeyword = ref(""); //抗生素名称/抗生素代码/简称
const selectOptions = reactive({
  microbeTypeOptions: [
    { id: "", name: "全部" },
    { id: 0, name: "未指定微生物" },
    { id: 1, name: "已指定微生物" },
    { id: 2, name: "当前选中微生物" }
  ] //微生物选择
});
// 列配置
const leftColumns = [
  { prop: "microbeName", label: "微生物名称", width: 120 },
  { prop: "experimentalTypeName", label: "实验类型", width: 100 },
  { prop: "antibioticName", label: "抗生素名称", minWidth: 140 },
  { prop: "antibioticCode", label: "编码", width: 80 },
  { prop: "antibioticTypeName", label: "抗生素类型", width: 120 },
  { prop: "usercode", label: "用户编码", width: 100 }
];

const rightColumns = [
  { prop: "tname", label: "抗生素名称", minWidth: 140 },
  { prop: "nameShort", label: "简称", width: 80 },
  { prop: "code", label: "编码", width: 80 },
  { prop: "antibioticTypeName", label: "抗生素类型", width: 120 },
  { prop: "usercode", label: "用户编码", width: 100 }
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
    microbeId: microbeType.value,
    sampleType: sampleType.value,
    experimentalType: experimentalType.value
  });
  return res;
};

const rightApi = async (params) => {
  const res = await ksswh_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 10,
    keyword: rightKeyword.value,
    excludeAntibioticId: props.selectedId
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
    experimentalType: experimentalType.value //实验类型实验类型 1:MIC 2:k-B 3:ETest 4:稀释法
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
  experimentalType.value = "1";
  microbeType.value = null;
  sampleType.value = null;
  rightKeyword.value = "";
  leftTbl.value?.getList({}, true);
  rightTbl.value?.getList({}, true);
};

const openDialog = (selectedMicrobe) => {
  visible.value = true;
  experimentalType.value = "1";
  if (selectedMicrobe && selectedMicrobe.id) {
    microbeType.value = selectedMicrobe.id;
    microbeDefaults.value = [{ id: selectedMicrobe.id, tname: selectedMicrobe.tname }];
  } else {
    microbeType.value = null;
    microbeDefaults.value = [];
  }
  sampleType.value = null;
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
