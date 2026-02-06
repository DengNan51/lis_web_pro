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

      <div class="flex items-center gap-2">
        <div class="text-[#606266] w-[84px]">药敏实验类型</div>
        <el-select v-model="filters.experimentalType" class="w-[160px]" placeholder="请选择" clearable>
          <el-option v-for="opt in expTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </div>

      <el-input v-model="filters.keyword" class="flex-1" placeholder="请输入抗生素名称/简称" clearable>
        <template #suffix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <el-table
      ref="tableRef"
      :data="sourceData"
      border
      height="420"
      v-loading="loading"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="42" />
      <el-table-column type="index" label="序号" width="60" :index="(index) => index + 1" />
      <el-table-column prop="antibioticName" label="抗生素名称" min-width="160" />
      <el-table-column prop="antibioticNameShort" label="抗生素简称" min-width="110" />
      <el-table-column prop="experimentalTypeName" label="实验类型" min-width="90" />
      <el-table-column prop="paperConcentration" label="纸片浓度" min-width="100" />
      <el-table-column prop="unit" label="单位" min-width="80" />
      <el-table-column prop="referenceRange" label="参考范围" min-width="150" />
    </el-table>

    <template #footer>
      <div class="flex justify-end gap-2">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="confirm">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
  import { reactive, ref, watch } from "vue";
  import { Search } from "@element-plus/icons-vue";
  import { ElMessage } from "element-plus";
  import { ym_antibiotic_list } from "@/api/server/ybjy/ybjy_right_wsw.js";

  const emit = defineEmits(["confirm"]);

  const visible = ref(false);
  const tableRef = ref();
  const loading = ref(false);

  const filters = reactive({
    antibiotic: "",
    experimentalType: "",
    keyword: ""
  });

  const groupOptions = [
    { label: "本组抗生素", value: "1" },
    { label: "默认抗生素", value: "2" },
    { label: "全部抗生素", value: "3" },
  ];

  const expTypeOptions = [
    { label: "全部", value: "0" },
    { label: "MIC", value: "1" },
    { label: "K-B", value: "2" },
    { label: "Etest", value: "3" },
    { label: "稀释法", value: "4" },
  ];

  const sourceData = ref([]);
  const selected = ref([]);
  const sensitivityId = ref(null); // 鉴定行ID

  const handleSelectionChange = (rows) => {
    selected.value = rows || [];
  };

  const fetchAntibioticList = async () => {
    if (!sensitivityId.value) {
      ElMessage.warning("请先选择鉴定行");
      return;
    }

    loading.value = true;
    try {
      const params = {
        pageNum: 1,
        pageSize: 10,
        offset: 0,
        keyword: filters.keyword || "",
        sensitivityId: sensitivityId.value,
        experimentalType: filters.experimentalType || "",
        antibiotic: filters.antibiotic || ""
      };

      const res = await ym_antibiotic_list(params);
      
      if (res?.code === 0 || res?.code === 200) {
        const list = res.data || [];
        sourceData.value = list;
      } else {
        ElMessage.error(res?.message || "获取抗生素列表失败");
        sourceData.value = getMockData();
      }
    } catch (error) {
      console.error("获取抗生素列表失败:", error);
      ElMessage.error("获取抗生素列表失败");
      sourceData.value = getMockData();
    } finally {
      loading.value = false;
    }
  };

  const getMockData = () => {
    return [
      {
        antibioticId: 1001,
        antibioticCode: "AB001",
        antibioticName: "头孢吡肟",
        antibioticNameShort: "FEP",
        reportGroup: "头孢菌素类",
        instrumentAntibioticCode: "FEP001",
        experimentalType: "1",
        experimentalTypeName: "MIC",
        paperConcentration: "30",
        unit: "μg/mL",
        referenceRange: "S<=1;R>=4",
        alertLevel: "1",
        alertLevelName: "敏感",
        alertNote: "",
        resultDescription: "敏感",
        isReported: 1
      },
      {
        antibioticId: 1002,
        antibioticCode: "AB002",
        antibioticName: "达托霉素",
        antibioticNameShort: "DAP",
        reportGroup: "脂肽类",
        instrumentAntibioticCode: "DAP002",
        experimentalType: "1",
        experimentalTypeName: "MIC",
        paperConcentration: "30",
        unit: "μg/mL",
        referenceRange: "S<=18;R<=14",
        alertLevel: "1",
        alertLevelName: "敏感",
        alertNote: "",
        resultDescription: "敏感",
        isReported: 1
      },
      {
        antibioticId: 1003,
        antibioticCode: "AB003",
        antibioticName: "三氟沙星",
        antibioticNameShort: "TFX",
        reportGroup: "氟喹诺酮类",
        instrumentAntibioticCode: "TFX003",
        experimentalType: "1",
        experimentalTypeName: "MIC",
        paperConcentration: "10",
        unit: "μg/mL",
        referenceRange: "S<=18;R<=14",
        alertLevel: "2",
        alertLevelName: "中介",
        alertNote: "注意剂量",
        resultDescription: "中介",
        isReported: 1
      }
    ];
  };

  watch([() => filters.keyword, () => filters.experimentalType, () => filters.antibiotic], () => {
    fetchAntibioticList();
  });

  const open = (sensitivityIdValue) => {
    sensitivityId.value = sensitivityIdValue;
    visible.value = true;
    // 打开弹框时获取数据
    fetchAntibioticList();
  };

  const confirm = () => {
    emit("confirm", selected.value);
    visible.value = false;
  };

  defineExpose({ open });
</script>