<template>
  <el-dialog v-model="visible" width="1100px" :close-on-click-modal="false" :destroy-on-close="true" title="新增/编辑项目参考值">
    <div class="max-h-[70vh] pr-1">
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
        <!-- 年龄 -->
        <template #ageRange>
          <div class="flex items-center gap-2">
            <el-input v-model.number="form.ageLow" placeholder="" style="width: 160px">
              <template #append>
                <el-select v-model="form.ageLowUnit" style="width: 60px">
                  <el-option label="年" value="1" />
                  <el-option label="月" value="2" />
                  <el-option label="天" value="3" />
                </el-select>
              </template>
            </el-input>
            <span>-</span>
            <el-input v-model.number="form.ageLow" placeholder="" style="width: 160px">
              <template #append>
                <el-select v-model="form.ageLowUnit" style="width: 60px">
                  <el-option label="年" value="1" />
                  <el-option label="月" value="2" />
                  <el-option label="天" value="3" />
                </el-select>
              </template>
            </el-input>
          </div>
        </template>
        <!-- 项目参考值 -->
        <template #refRange>
          <div class="flex items-center gap-2">
            <el-input v-model.number="form.ageLow" placeholder="" style="width: 50px" class="inputBg1" />
            <el-select v-model="form.ageLowUnit" style="width: 50px">
              <el-option label=">" value="1" />
              <el-option label="<" value="2" />
              <el-option label="≤" value="3" />
              <el-option label="≥" value="4" />
            </el-select>
            <el-input v-model.number="form.ageLow" placeholder="" style="width: 50px" />
            <el-input v-model.number="form.ageHigh" placeholder="" style="width: 50px" />
            <el-select v-model="form.ageHighUnit" style="width: 50px">
              <el-option label=">" value="1" />
              <el-option label="<" value="2" />
              <el-option label="≤" value="3" />
              <el-option label="≥" value="4" />
            </el-select>
            <el-input v-model.number="form.ageLow" placeholder="" style="width: 50px" class="inputBg2" />
          </div>
        </template>
        <!-- 危急值范围 -->
        <template #criticalRange>
          <div class="flex items-center gap-2">
            <el-input v-model.number="form.criticalLow" placeholder="" style="width: 50px" class="inputBg1" />
            <el-select v-model="form.criticalLowOp" style="width: 50px">
              <el-option label=">" value="1" />
              <el-option label="<" value="2" />
              <el-option label="≤" value="3" />
              <el-option label="≥" value="4" />
            </el-select>
            <el-input v-model.number="form.criticalLow" placeholder="" style="width: 50px" />
            <el-input v-model.number="form.criticalMid" placeholder="" style="width: 50px" />
            <el-select v-model="form.criticalHighOp" style="width: 50px">
              <el-option label=">" value="1" />
              <el-option label="<" value="2" />
              <el-option label="≤" value="3" />
              <el-option label="≥" value="4" />
            </el-select>
            <el-input v-model.number="form.criticalHigh" placeholder="" style="width: 50px" class="inputBg2" />
          </div>
        </template>
      </CustomForm>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { xmsz_xmckzwh_save, getFixedDictData } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
const props = defineProps({
  selectedId: { type: [String, Number], default: null }
});
const emits = defineEmits(["success"]);

const visible = ref(false);
const formRef = ref();
// 本地下拉（字典）
const groupOptions = ref([]);
const instrumentOptions = ref([]);
const sampleTypeOptions = ref([]);

const emptyForm = {
  group: "",
  instrument: "",
  dept: "",
  gender: "男",
  ageLow: null,
  ageLowUnit: "y",
  ageHigh: null,
  ageHighUnit: "y",
  sampleType: "",
  qualitativeRef: "",
  refLowOp: "lt",
  refHighOp: "lt",
  refMid: null,
  criticalLowOp: "lt",
  criticalHighOp: "lt",
  criticalMid: null
};
const form = reactive({ ...emptyForm });

const genderOptions = [
  { label: "男", value: "男" },
  { label: "女", value: "女" }
];
const deptOptions = [
  { label: "外科", value: "外科" },
  { label: "内科", value: "内科" }
];
const qualitativeOptions = [
  { label: "默认空", value: "" },
  { label: "阳性", value: "阳性" },
  { label: "阴性", value: "阴性" }
];

const formConfig = computed(() => [
  { type: "select", label: "小组", span: 8, prop: "groupId", options: groupOptions.value, rules: [{ required: true, message: "请选择", trigger: "change" }] },
  { type: "select", label: "科室", span: 8, prop: "deptId", options: deptOptions },
  { type: "select", label: "仪器", span: 8, prop: "instrument", options: instrumentOptions.value, rules: [{ required: true, message: "请选择", trigger: "change" }] },
  { type: "slot", label: "年龄", span: 8, prop: "ageRange" },
  { type: "select", label: "性别", span: 8, prop: "sex", options: genderOptions },
  { type: "select", label: "样本类型", span: 8, prop: "sampleType", options: sampleTypeOptions.value, rules: [{ required: true, message: "请选择", trigger: "change" }] },
  { type: "slot", label: "项目参考值", span: 8, prop: "refRange" },
  { type: "slot", label: "危急值", span: 8, prop: "criticalRange" },
  { type: "select", label: "定性参考值", span: 8, prop: "refQualitative", options: qualitativeOptions }
]);

const open = (payload = {}) => {
  Object.assign(form, emptyForm, payload);
  visible.value = true;
};

onMounted(async () => {
  try {
    const dict = await getFixedDictData(["GroupEnum", "InstrumentEnum", "SampleTypeEnum"]);
    const d = dict?.data || {};
    groupOptions.value = (d.GroupEnum || []).map((x) => ({ label: x.name, value: x.id }));
    instrumentOptions.value = (d.InstrumentEnum || []).map((x) => ({ label: x.name, value: x.id }));
    sampleTypeOptions.value = (d.SampleTypeEnum || []).map((x) => ({ label: x.name, value: x.id }));
  } catch (e) {}
});

const handleSave = async () => {
  await formRef.value?.validate?.();
  const payload = {
    id: form.id,
    itemId: props.selectedId,
    groupId: form.groupId,
    deptId: form.deptId,
    instrument: form.instrument,
    ageLow: form.ageLow,
    ageLowUnit: form.ageLowUnit,
    ageHigh: form.ageHigh,
    ageHighUnit: form.ageHighUnit,
    sex: form.sex,
    sampleType: form.sampleType,
    refQualitative: form.refQualitative,
    refLowOperator: form.refLowOp,
    refLow: form.refLow,
    refHighOperator: form.refHighOp,
    refHigh: form.refHigh,
    criticalLowOperator: form.criticalLowOp,
    criticalLow: form.criticalLow,
    criticalHighOperator: form.criticalHighOp,
    criticalHigh: form.criticalHigh
  };
  const res = await xmsz_xmckzwh_save(payload);
  if (res?.code === 0 || res?.code === 200) {
    ElMessage.success("保存成功");
    visible.value = false;
    emits("success");
  }
};

defineExpose({ open });
</script>

<style scoped lang="scss">
:deep(.inputBg1 .el-input__wrapper) {
  background-color: #d9e1ff !important;
  box-shadow: 0 0 0 1px #d9e1ff inset;
}
:deep(.inputBg2 .el-input__wrapper) {
  background-color: #ffd8d2 !important;
  box-shadow: 0 0 0 1px #ffd8d2 inset;
}
</style>
