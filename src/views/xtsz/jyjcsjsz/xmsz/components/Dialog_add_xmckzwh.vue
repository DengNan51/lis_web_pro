<template>
  <el-dialog v-model="visible" width="1150px" :close-on-click-modal="false" :destroy-on-close="true" title="新增/编辑项目参考值">
    <div class="max-h-[70vh] pr-1">
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
        <!-- 检验小组 -->
        <template #groupId>
          <searchSelectVal
            v-model="form.groupId"
            placeholder="请选择"
            clearable
            class="w-[240px]"
            :httpFn="jyzsz_getTableList"
            :sendData="{itemId: props.selectedId}"
            label="tname"
            value="id"
            listName="records"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            :includeKeyword="true"
            :defaults="[{ id: form.groupId, tname: form.groupName }]"
          />
        </template>
        <!-- 仪器 -->
        <template #instrumentId>
          <searchSelectVal
            v-model="form.instrumentId"
            placeholder="请选择"
            clearable
            class="w-[240px]"
            :httpFn="yqsz_getTableList"
            :sendData="{status: 1, itemId: props.selectedId}"
            label="tname"
            value="id"
            listName="records"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            :includeKeyword="true"
            :defaults="[{ id: form.instrumentId, tname: form.instrumentName }]"
          />
        </template>
        <!-- 年龄 -->
        <template #ageRange>
          <div class="flex items-center gap-2">
            <el-input type v-model="form.ageLow" placeholder="" style="width: 110px"></el-input>
            <span>-</span>
            <el-input type v-model="form.ageHigh" placeholder="" style="width: 110px"></el-input>
            <el-select v-model="form.ageUnit" style="width: 95px" placeholder="">
              <el-option v-for="(item, index) in dicts.age_unit" :key="index" :label="item.name" :value="item.value" />
            </el-select>
          </div>
        </template>
        <!-- 项目参考值 -->
        <template #refRange>
          <div class="flex items-center gap-2">
            <div style="width: 35px" class="inputBg1">L</div>
            <el-select v-model="form.refLowOperator" style="width: 60px" placeholder="">
              <el-option label=">" value=">" />
              <el-option label="<" value="<" />
              <el-option label="≤" value="≤" />
              <el-option label="≥" value="≥" />
            </el-select>
            <el-input type="number" v-model="form.refLow" placeholder="" style="width: 60px" />
            <el-input type="number" v-model="form.refHigh" placeholder="" style="width: 60px" />
            <el-select v-model="form.refHighOperator" style="width: 60px" placeholder="">
              <el-option label=">" value=">" />
              <el-option label="<" value="<" />
              <el-option label="≤" value="≤" />
              <el-option label="≥" value="≥" />
            </el-select>
            <div style="width: 35px" class="inputBg2">H</div>
          </div>
        </template>
        <!-- 危急值范围 -->
        <template #criticalRange>
          <div class="flex items-center gap-2">
            <div style="width: 35px" class="inputBg1">LLL</div>
            <el-select v-model="form.criticalLowOperator" style="width: 60px" placeholder="">
              <el-option label="<" value="<" />
              <el-option label="≤" value="≤" />
              <el-option label=">" value=">" />
              <el-option label="≥" value="≥" />
            </el-select>
            <el-input type="number" v-model="form.criticalLow" placeholder="" style="width: 60px" />
            <el-input type="number" v-model="form.criticalHigh" placeholder="" style="width: 60px" />
            <el-select v-model="form.criticalHighOperator" style="width: 60px" placeholder="">
              <el-option label=">" value=">" />
              <el-option label="<" value="<" />
              <el-option label="≤" value="≤" />
              <el-option label="≥" value="≥" />
            </el-select>
            <div style="width: 35px" class="inputBg2">HHH</div>
          </div>
        </template>
         <!-- 警告值范围 -->
        <template #warnRange>
          <div class="flex items-center gap-2">
            <div style="width: 35px" class="inputBg1">LL</div>
            <el-select v-model="form.warnLowOperator" style="width: 60px" placeholder="">
              <el-option label="<" value="<" />
              <el-option label="≤" value="≤" />
              <el-option label=">" value=">" />
              <el-option label="≥" value="≥" />
            </el-select>
            <el-input type="number" v-model="form.warnLow" placeholder="" style="width: 60px" />
            <el-input type="number" v-model="form.warnHigh" placeholder="" style="width: 60px" />
            <el-select v-model="form.warnHighOperator" style="width: 60px" placeholder="">
              <el-option label=">" value=">" />
              <el-option label="<" value="<" />
              <el-option label="≤" value="≤" />
              <el-option label="≥" value="≥" />
            </el-select>
            <div style="width: 35px" class="inputBg2">HH</div>
          </div>
        </template>
        <!-- 定性参考值 -->
        <template #refQualitative>
          <el-select v-model="form.refQualitative" :multiple="false" filterable allow-create default-first-option :reserve-keyword="false" placeholder="请选择或输入" >
            <el-option v-for="(item,index) in qualitativeOptions" :key="index" :label="item" :value="item" />
          </el-select>
        </template>
      </CustomForm>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="visible = false">取消</el-button>
        <zy-button type="primary" @click="handleSave">保存</zy-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { xmsz_xmckzwh_save, jyzsz_getTableList, yqsz_getTableList,xmsz_xmckzwh_getTableList,xmsz_xmckzwh_getQualitative } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const props = defineProps({
  selectedId: { type: [String, Number], default: null }
});
const emits = defineEmits(["success"]);
const { fixedDicts } = useFixedDicts([
  "ItemResultFormatEnum " //结果格式
]);
const { dicts } = useDicts([
  "dept", //科室
  "age_unit", //年龄单位
  "gender", //性别
  "sample_type" //样本类型
]);
const visible = ref(false);
const formRef = ref();

const emptyForm = {
  id: null,
  groupId: null,
  groupName: "",
  instrumentId: null,
  instrumentName: "",
  deptId: null,
  sex: null,
  ageLow: null,
  ageHigh: null,
  ageUnit: null,
  sampleType: null,
  refLowOperator: null,
  refLow: null,
  refHigh: null,
  refHighOperator: null,
  criticalLowOperator: null,
  criticalLow: null,
  criticalHigh: null,
  criticalHighOperator: null,
  warnLowOperator: null,
  warnLow: null,
  warnHigh: null,
  warnHighOperator: null,
  remark: '',
  refQualitative: null
};
const form = reactive({ ...emptyForm });

const qualitativeOptions = ref([]);

const formConfig = computed(() => [
  { type: "slot", label: "小组", span: 8, prop: "groupId", rules: [{ required: true, message: "请选择", trigger: "blur" }] },
  { type: "select", label: "科室", span: 8, prop: "deptId", options: dicts.value.dept, attrs: { labelKey: "name", valueKey: "value" } },
  { type: "slot", label: "仪器", span: 8, prop: "instrumentId", rules: [{ required: true, message: "请选择", trigger: "blur" }] },
  { type: "slot", label: "年龄", span: 8, prop: "ageRange" },
  { type: "select", label: "性别", span: 8, prop: "sex", options: dicts.value.gender, attrs: { labelKey: "name", valueKey: "value" } },
  { type: "select", label: "样本类型", span: 8, prop: "sampleType", options: dicts.value.sample_type, attrs: { labelKey: "name", valueKey: "value" }, rules: [{ required: true, message: "请选择", trigger: "blur" }] },
  { type: "slot", label: "项目参考值", span: 8, prop: "refRange" },
  { type: "slot", label: "危急值", span: 8, prop: "criticalRange" },
  { type: "slot", label: "警告值", span: 8, prop: "warnRange" },
  { type: "slot", label: "定性参考值", span: 8, prop: "refQualitative", options: qualitativeOptions },
  { type: "input", label: "中文描述", span: 24, prop: "remark", attrs: { type: "textarea", rows: 4, placeholder: "请输入" } },
]);

const open = async () => {
  Object.assign(form, emptyForm);
  visible.value = true;
  let res = await xmsz_xmckzwh_getQualitative();
  qualitativeOptions.value = res.data||[]
  console.log('1231')
};


const handleSave = async () => {
  await formRef.value?.validate?.();
  const res = await xmsz_xmckzwh_save({
    ...form,
    itemId: props.selectedId
  });
  if (res?.code === 0 || res?.code === 200) {
    ElMessage.success("保存成功");
    visible.value = false;
    emits("success");
  }
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.inputBg1{
  background-color: #d9e1ff !important;
  box-shadow: 0 0 0 1px #d9e1ff inset;
  text-align: center;
}
.inputBg2{
  background-color: #ffd8d2 !important;
  box-shadow: 0 0 0 1px #ffd8d2 inset;
  text-align: center;
}
</style>
