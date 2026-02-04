<template>
  <el-dialog v-model="visible" width="980" :append-to-body="true" :destroy-on-close="true">
    <template #header>
      <div class="text-base font-semibold">添加抗生素</div>
    </template>

    <div class="flex items-center gap-3 mb-3">
      <div class="flex items-center gap-2">
        <div class="text-[#606266] w-[60px]">抗生素</div>
        <el-select v-model="filters.group" class="w-[160px]" placeholder="请选择" clearable>
          <el-option v-for="opt in groupOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </div>

      <div class="flex items-center gap-2">
        <div class="text-[#606266] w-[84px]">药敏实验类型</div>
        <el-select v-model="filters.expType" class="w-[160px]" placeholder="请选择" clearable>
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
      :data="filteredData"
      border
      height="420"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="42" />
      <el-table-column prop="rowNo" label="序号" width="60" />
      <el-table-column prop="name" label="抗生素名称" min-width="160" />
      <el-table-column prop="shortName" label="抗生素简称" min-width="110" />
      <el-table-column prop="expType" label="实验类型" min-width="90" />
      <el-table-column prop="abcu" label="报告值ABCU" min-width="110" />
      <el-table-column prop="diskConc" label="纸片浓度" min-width="100" />
      <el-table-column prop="refRange" label="参考范围" min-width="150" />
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
  import { computed, reactive, ref } from "vue";
  import { Search } from "@element-plus/icons-vue";

  const emit = defineEmits(["confirm"]);

  const visible = ref(false);
  const tableRef = ref();

  const filters = reactive({
    group: "",
    expType: "",
    keyword: ""
  });

  const groupOptions = [
    { label: "本组抗生素", value: "group" },
    { label: "全部抗生素", value: "all" }
  ];

  const expTypeOptions = [
    { label: "MIC", value: "MIC" },
    { label: "K-B", value: "K-B" },
    { label: "Etest", value: "Etest" }
  ];

  const sourceData = ref([
    {
      id: "ab_1",
      rowNo: 1,
      name: "头孢吡肟",
      shortName: "FEP",
      expType: "MIC",
      abcu: "<=1",
      diskConc: "30ug",
      refRange: "S<=1;R>=4"
    },
    {
      id: "ab_2",
      rowNo: 2,
      name: "达托霉素",
      shortName: "DAP",
      expType: "MIC",
      abcu: "<=1",
      diskConc: "30ug",
      refRange: "S<=18;R<=14"
    },
    {
      id: "ab_3",
      rowNo: 3,
      name: "三氟沙星",
      shortName: "TFX",
      expType: "MIC",
      abcu: "<=1",
      diskConc: "10ug",
      refRange: "S<=18;R<=14"
    }
  ]);

  const selected = ref([]);
  const handleSelectionChange = (rows) => {
    selected.value = rows || [];
  };

  const filteredData = computed(() => {
    const k = (filters.keyword || "").trim().toLowerCase();
    return sourceData.value.filter((r) => {
      const matchExp = !filters.expType || r.expType === filters.expType;
      const matchKey = !k || String(r.name).toLowerCase().includes(k) || String(r.shortName).toLowerCase().includes(k);
      return matchExp && matchKey;
    });
  });

  const open = () => {
    visible.value = true;
  };

  const confirm = () => {
    emit("confirm", selected.value);
    visible.value = false;
  };

  defineExpose({ open });
</script>