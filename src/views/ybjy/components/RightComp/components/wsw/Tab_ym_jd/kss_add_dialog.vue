<template>
  <el-dialog v-model="visible" width="980" :append-to-body="true" :destroy-on-close="true">
    <template #header>
      <div class="text-base font-semibold">添加抗生素</div>
    </template>

    <div class="flex items-center gap-3 mb-3">
      <div class="flex items-center gap-2">
        <div class="text-[#606266] w-[60px]">抗生素</div>
        <el-select v-model="filters.antibiotic" class="w-[160px]" placeholder="请选择" clearable @change="handleAntibioticChange">
          <el-option v-for="opt in groupOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </div>

      <div class="flex items-center gap-2">
        <div class="text-[#606266] w-[84px]">药敏实验类型</div>
        <el-select v-model="filters.experimentalType" class="w-[160px]" placeholder="请选择" clearable>
          <el-option v-if="filters.antibiotic !== '4'" label="全部" value="0"/>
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
      <el-table-column label="实验类型" min-width="90">
        <template #default="{ row }">
          <el-select 
            v-if="row.isEditable === 1" 
            v-model="row.experimentalType" 
            placeholder="请选择"
            size="small"
          >
            <el-option label="MIC" value="1" />
            <el-option label="K-B" value="2" />
            <el-option label="Etest" value="3" />
            <el-option label="稀释法" value="4" />
          </el-select>
          <span v-else>{{ row.experimentalTypeName }}</span>
        </template>
      </el-table-column>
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

  const props = defineProps({
    jdSelectedRow: {
      type: Array,
      required: true
    },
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
    { label: "全部抗生素", value: "4" },
  ];

  const expTypeOptions = [
    { label: "MIC", value: "1" },
    { label: "K-B", value: "2" },
    { label: "Etest", value: "3" },
    { label: "稀释法", value: "4" },
  ];

  const sourceData = ref([]);
  const selected = ref([]);

  const handleSelectionChange = (rows) => {
    selected.value = rows || [];
  };

  const fetchAntibioticList = async () => {
    if (!props.jdSelectedRow) {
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
        sensitivityId: props.jdSelectedRow?.sensitivityId || '',
        experimentalType: filters.experimentalType || "",
        antibiotic: filters.antibiotic || "",
        microbeId:props.jdSelectedRow?.microbeId || ''
      };

      const res = await ym_antibiotic_list(params);
      
      if (res?.code === 0 || res?.code === 200) {
        const list = res.data || [];
        sourceData.value = list;
      } else {
        ElMessage.error(res?.message || "获取抗生素列表失败");
        sourceData.value = [];
      }
    } catch (error) {
      console.error("获取抗生素列表失败:", error);
      ElMessage.error("获取抗生素列表失败");
      sourceData.value =[];
    } finally {
      loading.value = false;
    }
  };

  //抗生素下拉框改变事件
  const handleAntibioticChange = (val) => {
    if (val && val == '4') {
      filters.experimentalType = '1'
    }else{
      filters.experimentalType = '0'
    }
  };

  watch([() => filters.keyword, () => filters.experimentalType, () => filters.antibiotic], () => {
    fetchAntibioticList();
  });

  const open = () => {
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