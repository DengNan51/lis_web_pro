<template>
  <el-dialog v-model="visible" width="1150px" :close-on-click-modal="false" :destroy-on-close="true" title="新增/编辑定量参考范围">
    <div class="max-h-[70vh] pr-1">
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
        <template #remark>
          <el-input v-model="form.remark" type="textarea" rows="4" placeholder="请输入" />
        </template>
        <template #tsort="{ formData, item }">
          <!-- 平分3份：输入框占2份，复选框占1份 -->
          <div class="w-full grid grid-cols-[1fr] gap-[12px]" style="grid-template-columns: repeat(3, 1fr)">
            <el-input v-model="formData[item.prop]" class="" v-bind="item.attrs" />
            <el-checkbox v-model="formData.isDefault" label="是否默认" :true-value="1" :false-value="0" @change="formData[item.prop] = ''" />
          </div>
        </template>
        <!-- 检验小组 -->
        <template #groupId>
          <searchSelectVal
            v-model="form.groupId"
            placeholder="请选择"
            clearable
            class="w-[240px]"
            :httpFn="jyzsz_getTableList"
            :sendData="{ itemId: props.selectedId }"
            label="tname"
            value="id"
            listName="records"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            :includeKeyword="true"
            :defaults="[{ id: form.groupId || '', tname: form.groupName || '' }]"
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
            :sendData="{ status: 1, itemId: props.selectedId }"
            label="tname"
            value="id"
            listName="records"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            :includeKeyword="true"
            :defaults="[{ id: form.instrumentId || '', tname: form.instrumentName || '' }]"
          />
        </template>
        <!-- 年龄 -->
        <template #ageRange>
          <div class="flex items-center gap-2">
            <el-input type v-model="form.ageLow" placeholder="" class="flex-1 overflow-hidden"></el-input>
            <span>-</span>
            <el-input type v-model="form.ageHigh" placeholder="" class="flex-1 overflow-hidden"></el-input>
            <el-select v-model="form.ageUnit" placeholder="" clearable class="flex-1 overflow-hidden">
              <el-option v-for="(item, index) in dicts.age_unit" :key="index" :label="item.name" :value="item.value" />
            </el-select>
          </div>
        </template>
        <!-- 项目参考值 -->
        <template #refRange>
          <div class="flex flex-col gap-[12px]">
            <div class="flex items-center gap-2">
              <el-select v-model="form.refLowOperator" placeholder="" class="flex-1 overflow-hidden" clearable>
                <el-option label=">" value=">" />
                <el-option label="<" value="<" />
                <el-option label="≤" value="≤" />
                <el-option label="≥" value="≥" />
              </el-select>
              <el-input type="number" v-model="form.refLow" placeholder="" class="flex-1 overflow-hidden" />
              <!--              <div inputBg class="inputBg bg-[#56C08D]">L</div>-->

              <span>-</span>

              <el-select v-model="form.refHighOperator" placeholder="" class="flex-1 overflow-hidden" clearable>
                <el-option label=">" value=">" />
                <el-option label="<" value="<" />
                <el-option label="≤" value="≤" />
                <el-option label="≥" value="≥" />
              </el-select>
              <el-input type="number" v-model="form.refHigh" placeholder="" class="flex-1 overflow-hidden" />
              <!--              <div inputBg class="inputBg bg-[#56C08D]">H</div>-->
            </div>
            <div>
              <el-input readonly :modelValue="getRangeValue(form.refLowOperator, form.refLow, form.refHighOperator, form.refHigh)"></el-input>
            </div>
            <div class="text-red-400">低于/高于参考范围状态分别为L/H</div>
          </div>
        </template>
        <!-- 警告值范围 -->
        <template #warnRange>
          <div class="flex flex-col gap-[12px]">
            <div class="flex items-center gap-2">
              <el-select v-model="form.warnLowOperator" placeholder="" class="flex-1 overflow-hidden" clearable>
                <el-option label="<" value="<" />
                <el-option label="≤" value="≤" />
                <el-option label=">" value=">" />
                <el-option label="≥" value="≥" />
              </el-select>
              <el-input type="number" v-model="form.warnLow" placeholder="" class="flex-1 overflow-hidden" />
              <div inputBg class="inputBg bg-[#6689F3]">LL</div>

              <el-select v-model="form.warnHighOperator" placeholder="" class="flex-1 overflow-hidden" clearable>
                <el-option label=">" value=">" />
                <el-option label="<" value="<" />
                <el-option label="≤" value="≤" />
                <el-option label="≥" value="≥" />
              </el-select>
              <el-input type="number" v-model="form.warnHigh" placeholder="" class="flex-1 overflow-hidden" />
              <div inputBg class="inputBg bg-[#E37318]">HH</div>
            </div>
            <div>
              <el-input readonly :model-value="getRangeValue(form.warnLowOperator, form.warnLow, form.warnHighOperator, form.warnHigh)"></el-input>
            </div>
          </div>
        </template>
        <!-- 危急值范围 -->
        <template #criticalRange>
          <div class="flex flex-col gap-[12px]">
            <div class="flex items-center gap-2">
              <el-select v-model="form.criticalLowOperator" placeholder="" class="flex-1 overflow-hidden" clearable>
                <el-option label="<" value="<" />
                <el-option label="≤" value="≤" />
                <el-option label=">" value=">" />
                <el-option label="≥" value="≥" />
              </el-select>
              <el-input type="number" v-model="form.criticalLow" placeholder="" class="flex-1 overflow-hidden" />
              <div inputBg class="inputBg bg-[#6689F3]">LLL</div>

              <el-select v-model="form.criticalHighOperator" placeholder="" class="flex-1 overflow-hidden" clearable>
                <el-option label=">" value=">" />
                <el-option label="<" value="<" />
                <el-option label="≤" value="≤" />
                <el-option label="≥" value="≥" />
              </el-select>
              <el-input type="number" v-model="form.criticalHigh" placeholder="" class="flex-1 overflow-hidden" />
              <div inputBg class="inputBg bg-[#D54941]">HHH</div>
            </div>
            <div>
              <el-input placeholder="参考值回显" readonly :model-value="getRangeValue(form.criticalLowOperator, form.criticalLow, form.criticalHighOperator, form.criticalHigh)"></el-input>
            </div>
          </div>
        </template>
        <!-- 定性参考值 -->
        <template #refQualitative>
          <el-select v-model="form.refQualitative" :multiple="false" filterable allow-create default-first-option :reserve-keyword="false" placeholder="请选择或输入">
            <el-option v-for="(item, index) in qualitativeOptions" :key="index" :label="item" :value="item" />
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
import { xmsz_xmckzwh_save, jyzsz_getTableList, yqsz_getTableList, xmsz_xmckzwh_getTableList, xmsz_xmckzwh_getQualitative } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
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
  remark: "",
  refQualitative: null,
  tsort: "",
  isDefault: 0
};
const form = reactive({ ...emptyForm });

const qualitativeOptions = ref([]);

const formConfig = computed(() => [
  { type: "slot", label: "小组", span: 8, prop: "groupId", rules: [{ required: false, message: "请选择", trigger: "blur" }] },
  { type: "select", label: "科室", span: 8, prop: "deptId", options: dicts.value.dept, attrs: { labelKey: "name", valueKey: "value", clearable: true } },
  { type: "slot", label: "仪器", span: 8, prop: "instrumentId", rules: [{ required: false, message: "请选择", trigger: "blur" }] },
  { type: "slot", label: "年龄", span: 8, prop: "ageRange" },
  { type: "select", label: "性别", span: 8, prop: "sex", options: dicts.value.gender, attrs: { labelKey: "name", valueKey: "value", clearable: true } },
  { type: "select", label: "样本类型", span: 8, prop: "sampleType", options: dicts.value.sample_type, attrs: { labelKey: "name", valueKey: "value", clearable: true }, rules: [{ required: false, message: "请选择", trigger: "blur" }] },
  { type: "slot", label: "判定次序", span: 24, prop: "tsort", attrs: { type: "number", placeholder: "请输入", disabled: form.isDefault } },
  { type: "slot", label: "项目参考值", span: 8, prop: "refRange" },
  { type: "slot", label: "警告值", span: 8, prop: "warnRange" },
  { type: "slot", label: "危急值", span: 8, prop: "criticalRange" },
  // { type: "slot", label: "定性参考值", span: 8, prop: "refQualitative", options: qualitativeOptions },
  { type: "slot", label: "中文描述", span: 24, prop: "remark", attrs: { type: "textarea", rows: 4, placeholder: "请输入" } }
]);

const getRangeValue = (lowOp, lowVal, highOp, highVal) => {
  const hasLow = lowVal !== null && lowVal !== undefined && lowVal !== "";
  const hasHigh = highVal !== null && highVal !== undefined && highVal !== "";

  if (!hasLow && !hasHigh) return "";

  if (hasLow && hasHigh) {
    const v1 = Number(lowVal);
    const v2 = Number(highVal);
    const isValidNum = !isNaN(v1) && !isNaN(v2);

    // 1. 都没有操作符：自动排序并显示为区间
    if (!lowOp && !highOp) {
      if (isValidNum && v1 > v2) return `${highVal}-${lowVal}`;
      return `${lowVal}-${highVal}`;
    }

    const isLower = (op) => op === ">" || op === "≥";
    const isUpper = (op) => op === "<" || op === "≤";

    // 2. 同大取最大 (都是 > 或 ≥)
    // if (isLower(lowOp) && isLower(highOp)) {
    //   if (isValidNum) {
    //     return v1 > v2 ? `${lowOp}${lowVal}` : `${highOp}${highVal}`;
    //   }
    // }

    // 3. 同小取最小 (都是 < 或 ≤)
    // if (isUpper(lowOp) && isUpper(highOp)) {
    //   if (isValidNum) {
    //     return v1 < v2 ? `${lowOp}${lowVal}` : `${highOp}${highVal}`;
    //   }
    // }

    // 4. 反向输入：左边是上限(<,<=)，右边是下限(>,>=)
    // 例如：左 <10，右 >1。如果 1 < 10，则构成 1-10 区间
    if (isUpper(lowOp) && isLower(highOp)) {
      if (isValidNum && v2 < v1) return `${highVal}-${lowVal}`;
    }

    // 5. 正向输入：左边是下限(>,>=,空)，右边是上限(<,<=,空)
    // 例如：左 >1，右 <10。如果 1 < 10，则构成 1-10 区间
    const isLowCompatible = !lowOp || isLower(lowOp);
    const isHighCompatible = !highOp || isUpper(highOp);

    if (isLowCompatible && isHighCompatible) {
      if (isValidNum && v1 < v2) return `${lowVal}-${highVal}`;
    }

    // 6. 否则：分离显示，按数值从小到大排序
    if (isValidNum && v1 > v2) {
      return `${highOp || ""}${highVal}${lowOp || ""}${lowVal}`;
    }
    return `${lowOp || ""}${lowVal}${highOp || ""}${highVal}`;
  }

  if (hasLow) {
    return `${lowOp || ""}${lowVal}`;
  }

  if (hasHigh) {
    return `${highOp || ""}${highVal}`;
  }
};

const open = async (row) => {
  Object.assign(form, emptyForm, row);
  visible.value = true;
  let res = await xmsz_xmckzwh_getQualitative();
  qualitativeOptions.value = res.data || [];
  console.log("1231");
};

const handleSave = async () => {
  await formRef.value?.validate?.();

  // 校验年龄数字
  if (form.ageLow && isNaN(Number(form.ageLow))) {
    ElMessage.error("年龄下限必须是数字");
    return;
  }
  if (form.ageHigh && isNaN(Number(form.ageHigh))) {
    ElMessage.error("年龄上限必须是数字");
    return;
  }
  // 校验判定次序必须是数字
  if (form.tsort && isNaN(Number(form.tsort))) {
    ElMessage.error("判定次序必须是数字");
    return;
  }

  const res = await xmsz_xmckzwh_save({
    ...form,
    resultType: "1", // 1 定量 2 定性
    itemId: props.selectedId,
    refValueRange: getRangeValue(form.refLowOperator, form.refLow, form.refHighOperator, form.refHigh), // 定性参考值范围
    warnValueRange: getRangeValue(form.warnLowOperator, form.warnLow, form.warnHighOperator, form.warnHigh), // 危急值范围
    criticalValueRange: getRangeValue(form.criticalLowOperator, form.criticalLow, form.criticalHighOperator, form.criticalHigh) // 警告值范围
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
.inputBg {
  box-shadow: 0 0 0 1px #d9e1ff inset;
  text-align: center;
  flex: 1;
  overflow: hidden;
}
::v-deep(.el-form-item__content) {
  overflow: unset !important;
}
</style>
