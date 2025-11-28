<template>
  <div class="h-full w-full flex flex-col">
    <div class="flex justify-end items-center mb-2">
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>

    <div class="flex-1 min-h-0 overflow-auto pr-1">
      <div class="border border-dashed border-[#e5e6eb] rounded p-3">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-attrs="{ labelWidth: 120, gutter: 12 }">
          <template #groupFlags>
            <div class="flex flex-col gap-3">
              <div class="flex items-center gap-2">
                <el-checkbox v-model="form.micrPositive" :active-value="1" :inactive-value="0">微生物检验过程阳性</el-checkbox>
              </div>
              <div class="flex items-center gap-2">
                <el-checkbox v-model="form.micrAntibioticDrugFlag" :active-value="1" :inactive-value="0">抗生素药敏-耐药</el-checkbox>
              </div>
              <div class="flex items-center gap-2">
                <el-checkbox v-model="form.micrAntibioticPositiveFlag" :active-value="1" :inactive-value="0">抗生素药敏-阳性</el-checkbox>
              </div>
              <div class="flex items-center gap-2">
                <el-checkbox v-model="form.micrAntibioticDifFlag" :active-value="1" :inactive-value="0">药敏历史比对差异大</el-checkbox>
              </div>
              <div class="flex items-center gap-3">
                <el-checkbox v-model="form.micrWarnFlag" :active-value="1" :inactive-value="0">警示级别</el-checkbox>
                <el-select v-model="form.micrWarnLevel" class="w-[180px]" :disabled="!form.micrWarnFlag">
                  <el-option v-for="o in selectOptions.jgjbOptions" :key="o.id" :label="o.name" :value="o.id" />
                </el-select>
              </div>
            </div>
          </template>
        </CustomForm>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { zjshgz_save } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});
const emits = defineEmits(["save"]);

const formRef = ref();
const form = reactive({
  id: 0,
  micrPositive: 0,
  micrAntibioticDrugFlag: 0,
  micrAntibioticPositiveFlag: 0,
  micrAntibioticDifFlag: 0,
  micrWarnFlag: 0,
  micrWarnLevel: 0
});

const selectOptions = reactive({
  jgjbOptions: [
    { id: 0, name: "正常" },
    { id: 1, name: "警示" },
    { id: 2, name: "警告" },
    { id: 3, name: "严重警告" },
    { id: 4, name: "危及" }
  ] //级别
});

const formConfig = computed(() => [{ type: "slot", label: "", labelWidth: "10px", span: 24, prop: "groupFlags" }]);

const loadData = () => {
  if (props.selectedRow && props.selectedRow.id) {
    form.id = props.selectedRow.id || 0;
    form.micrPositive = props.selectedRow.micrPositive || 0;
    form.micrAntibioticDrugFlag = props.selectedRow.micrAntibioticDrugFlag || 0;
    form.micrAntibioticPositiveFlag = props.selectedRow.micrAntibioticPositiveFlag || 0;
    form.micrAntibioticDifFlag = props.selectedRow.micrAntibioticDifFlag || 0;
    form.micrWarnFlag = props.selectedRow.micrWarnFlag || 0;
    form.micrWarnLevel = props.selectedRow.micrWarnLevel || 0;
  } else {
    form.id = 0;
    form.micrPositive = 0;
    form.micrAntibioticDrugFlag = 0;
    form.micrAntibioticPositiveFlag = 0;
    form.micrAntibioticDifFlag = 0;
    form.micrWarnFlag = 0;
    form.micrWarnLevel = 0;
  }
};

const handleSave = async () => {
  if (!props.selectedRow?.id) {
    ElMessage.warning("请先选择左侧规则");
    return;
  }
  await formRef.value?.validate?.();
  const payload = {
    ...props.selectedRow,
    id: form.id,
    micrPositive: form.micrPositive,
    micrAntibioticDrugFlag: form.micrAntibioticDrugFlag,
    micrAntibioticPositiveFlag: form.micrAntibioticPositiveFlag,
    micrAntibioticDifFlag: form.micrAntibioticDifFlag,
    micrWarnFlag: form.micrWarnFlag,
    micrWarnLevel: form.micrWarnLevel,
    status: props.selectedRow.tstatus
  };
  await zjshgz_save(payload);
  ElMessage.success("保存成功");
  emits("save");
};

watch(() => props.selectedRow, loadData, { deep: true, immediate: true });

defineExpose({});
</script>

<style scoped></style>
