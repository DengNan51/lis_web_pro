<template>
  <el-dialog v-model="visible" width="980" :append-to-body="true" :destroy-on-close="true">
    <template #header>
      <div class="text-base font-semibold">添加抗生素</div>
    </template>

    <div class="flex items-center gap-3 mb-3">
      <div class="flex items-center gap-2">
        <div class="text-[#606266] w-[60px]">抗生素</div>
        <el-select v-model="filters.antibiotic" class="w-[160px]" placeholder="请选择" clearable>
          <el-option v-for="opt in groupOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </div>

      <div v-if="filters.antibiotic !== '4'" class="flex items-center gap-2">
        <div class="text-[#606266] w-[84px]">药敏实验类型</div>
        <el-select v-model="filters.experimentalType" class="w-[160px]" placeholder="请选择" clearable>
          <el-option label="全部" value="0" />
          <el-option v-for="opt in expTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </div>

      <el-input v-model="filters.keyword" class="flex-1" placeholder="请输入抗生素名称/简称" clearable>
        <template #suffix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>
    <div class="flex mb-3">
      <div v-if="filters.antibiotic == '4'" class="flex items-center gap-2 mr-3">
        <div class="text-[#606266] w-[84px]">指定实验类型</div>
        <el-select v-model="filters.experimentalType" class="w-[160px]" placeholder="请选择" clearable>
          <el-option v-for="opt in expTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </div>
      <el-button type="primary" @click="confirm">添加</el-button>
    </div>
    <div class="h-[420px]">
      <ShowTable ref="tableRef" :get-list-api="getAntibioticListApi" :columns="columns" :is-show-selection="true" :index-type="true" :is-loading="true" @handleSelectionChange="handleSelectionChange" />
    </div>

    <!-- <template #footer>
      <div class="flex justify-end gap-2">
        <el-button @click="visible = false">取消</el-button>
      </div>
    </template> -->
  </el-dialog>
</template>

<script setup>
import { nextTick, reactive, ref, watch } from "vue";
import { Search } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { ym_antibiotic_list } from "@/api/server/ybjy/ybjy_right_wsw.js";
import ShowTable from "@/components/showTable/index.vue";

const props = defineProps({
  jdSelectedRow: {
    type: Object,
    required: true
  },
  sampleData: {
    type: Object,
    default: null
  }
});
const emit = defineEmits(["confirm"]);

const visible = ref(false);
const tableRef = ref();

const filters = reactive({
  antibiotic: "1",
  experimentalType: "0",
  keyword: ""
});
const groupOptions = [
  { label: "指定抗生素", value: "1" },
  { label: "本组默认抗生素", value: "2" },
  { label: "本组抗生素", value: "3" },
  { label: "全部抗生素", value: "4" }
];

const expTypeOptions = [
  { label: "MIC", value: "1" },
  { label: "K-B", value: "2" },
  { label: "Etest", value: "3" },
  { label: "稀释法", value: "4" }
];

const selected = ref([]);
// 表格列配置
const columns = [
  { prop: "antibioticName", label: "抗生素名称", minWidth: 160 },
  { prop: "antibioticNameShort", label: "抗生素简称", minWidth: 110 },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 120 },
  { prop: "microbeName", label: "微生物名称", minWidth: 120 },
  { prop: "experimentalTypeName", label: "实验类型", minWidth: 90 },
  { prop: "paperConcentration", label: "纸片浓度", minWidth: 100 },
  { prop: "unit", label: "单位", minWidth: 80 },
  { prop: "referenceRange", label: "参考范围", minWidth: 150 }
];

// 查询参数
const getTableParams = () => ({
  keyword: filters.keyword || "",
  sensitivityId: props.jdSelectedRow?.sensitivityId || "",
  experimentalType: filters.experimentalType || "",
  antibiotic: filters.antibiotic || "",
  microbeId: props.jdSelectedRow?.microbeId || ""
});
// 表格查询接口
const getAntibioticListApi = async (params) => {
  // 分页查询时重新合并筛选条件，避免分页请求只携带分页参数
  const res = await ym_antibiotic_list({ ...getTableParams(), ...params });
  if (res?.code == 0 || res?.code == 200) {
    return res;
  }
  ElMessage.error(res?.message || "获取抗生素列表失败");
  return {
    code: res?.code,
    data: {
      records: [],
      total: 0
    }
  };
};

const handleSelectionChange = (rows) => {
  selected.value = rows || [];
};

//查询抗生素表格
const fetchAntibioticList = async (reset = false) => {
  if (!props.jdSelectedRow) {
    ElMessage.warning("请先选择鉴定行");
    return;
  }
  await tableRef.value?.getList(getTableParams(), reset);
};

watch([() => filters.keyword, () => filters.experimentalType, () => filters.antibiotic], () => {
  if (filters.antibiotic == "4" && filters.experimentalType == "0") {
    filters.experimentalType = "1";
    return;
  }
  fetchAntibioticList(true);
});

const open = async () => {
  visible.value = true;
  selected.value = [];
  filters.antibiotic = "1";
  filters.experimentalType = "0";
  // 打开弹框时获取数据
  await nextTick();
  fetchAntibioticList(true);
};

// 添加确认：先校验必填和样本类型一致性，再把选中项回传给父组件
const confirm = () => {
  if (selected.value.length === 0) {
    ElMessage.warning("请选择要添加的抗生素");
    return;
  }

  // 如果是全部抗生素模式，必须指定实验类型
  if (filters.antibiotic == "4" && !filters.experimentalType) {
    ElMessage.warning("请指定实验类型");
    return;
  }

  const currentSampleType = props.sampleData?.sampleType;
  // 抗生素样本类型为空时表示全样本可选，非空才和当前样本类型匹配
  if (currentSampleType) {
    const mismatchList = selected.value.filter((row) => row.sampleType && row.sampleType != currentSampleType);
    if (mismatchList.length) {
      const mismatchNames = mismatchList.map((row) => row.antibioticName || row.antibioticNameShort || "未知抗生素");
      const displayNames = mismatchNames.slice(0, 3).join("、");
      const restCount = mismatchNames.length - 3;
      ElMessage.warning(`抗生素 ${displayNames}${restCount > 0 ? `等 ${restCount} 个` : ""} 的样本类型与当前样本不一致，无法添加`);
      return;
    }
  }

  const currentMicrobeId = props.jdSelectedRow?.microbeId;
  // 抗生素返回的 microbeId 为空时不限制，非空时必须和当前鉴定行一致
  if (currentMicrobeId) {
    const mismatchMicrobeList = selected.value.filter((row) => row.microbeId && row.microbeId != currentMicrobeId);
    if (mismatchMicrobeList.length) {
      const mismatchNames = mismatchMicrobeList.map((row) => row.antibioticName || row.antibioticNameShort || "未知抗生素");
      const displayNames = mismatchNames.slice(0, 3).join("、");
      const restCount = mismatchNames.length - 3;
      ElMessage.warning(`抗生素 ${displayNames}${restCount > 0 ? `等 ${restCount} 个` : ""} 与当前鉴定微生物不一致，无法添加`);
      return;
    }
  }

  emit(
    "confirm",
    selected.value.map((row) => ({ ...row }))
  );
  visible.value = false;
};

defineExpose({ open });
</script>
