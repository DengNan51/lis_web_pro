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
    <el-table ref="tableRef" :data="sourceData" border height="420" v-loading="loading" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="42" />
      <el-table-column type="index" label="序号" width="60" :index="(index) => index + 1" />
      <el-table-column prop="antibioticName" label="抗生素名称" min-width="160" />
      <el-table-column prop="antibioticNameShort" label="抗生素简称" min-width="110" />
      <el-table-column prop="sampleTypeName" label="样本类型" min-width="120" />
      <el-table-column prop="microbeName" label="微生物名称" min-width="120" />
      <el-table-column prop="experimentalTypeName" label="实验类型" min-width="90" />
      <el-table-column prop="paperConcentration" label="纸片浓度" min-width="100" />
      <el-table-column prop="unit" label="单位" min-width="80" />
      <el-table-column prop="referenceRange" label="参考范围" min-width="150" />
    </el-table>
    <Pagination :total="paginationInfo.total" :page="paginationInfo.pageNum" :size="paginationInfo.pageSize" @onChange="paginationChange" />

    <!-- <template #footer>
      <div class="flex justify-end gap-2">
        <el-button @click="visible = false">取消</el-button>
      </div>
    </template> -->
  </el-dialog>
</template>

<script setup>
import { reactive, ref, watch } from "vue";
import { Search } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { ym_antibiotic_list } from "@/api/server/ybjy/ybjy_right_wsw.js";
import Pagination from "@/components/pagination/index.vue";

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
const loading = ref(false);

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

const sourceData = ref([]);
const selected = ref([]);

const handleSelectionChange = (rows) => {
  selected.value = rows || [];
};

const paginationInfo = reactive({
  total: 0,
  pageNum: 1,
  pageSize: 20
});
const paginationChange = ({ page, size }) => {
  paginationInfo.pageNum = page;
  paginationInfo.pageSize = size;
  fetchAntibioticList();
};

//查询抗生素表格
const fetchAntibioticList = async () => {
  if (!props.jdSelectedRow) {
    ElMessage.warning("请先选择鉴定行");
    return;
  }

  loading.value = true;
  try {
    const params = {
      pageNum: paginationInfo.pageNum,
      pageSize: paginationInfo.pageSize,
      keyword: filters.keyword || "",
      sensitivityId: props.jdSelectedRow?.sensitivityId || "",
      experimentalType: filters.experimentalType || "",
      antibiotic: filters.antibiotic || "",
      microbeId: props.jdSelectedRow?.microbeId || ""
    };

    const res = await ym_antibiotic_list(params);

    if (res?.code === 0 || res?.code === 200) {
      const list = res.data?.records || [];
      sourceData.value = list;
      paginationInfo.total = res.data?.total || 0;
      loading.value = false;
    } else {
      ElMessage.error(res?.message || "获取抗生素列表失败");
      sourceData.value = [];
      loading.value = false;
    }
  } catch (error) {
    console.error("获取抗生素列表失败:", error);
    ElMessage.error("获取抗生素列表失败");
    sourceData.value = [];
    loading.value = false;
  } finally {
    loading.value = false;
  }
};

watch([() => filters.keyword, () => filters.experimentalType, () => filters.antibiotic], () => {
  if (filters.antibiotic == "4" && filters.experimentalType == "0") {
    filters.experimentalType = "1";
    return;
  }
  fetchAntibioticList();
});

const open = () => {
  visible.value = true;
  selected.value = [];
  filters.antibiotic = "1";
  filters.experimentalType = "0";
  // 打开弹框时获取数据
  fetchAntibioticList();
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

  // const currentSampleType = props.sampleData?.sampleType;
  // // 抗生素样本类型为空时表示全样本可选，非空才和当前样本类型匹配
  // if (currentSampleType) {
  //   const mismatchList = selected.value.filter((row) => row.sampleType && row.sampleType != currentSampleType);
  //   if (mismatchList.length) {
  //     const mismatchNames = mismatchList.map((row) => row.antibioticName || row.antibioticNameShort || "未知抗生素");
  //     const displayNames = mismatchNames.slice(0, 3).join("、");
  //     const restCount = mismatchNames.length - 3;
  //     ElMessage.warning(`抗生素 ${displayNames}${restCount > 0 ? `等 ${restCount} 个` : ""} 的样本类型与当前样本不一致，无法添加`);
  //     return;
  //   }
  // }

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
