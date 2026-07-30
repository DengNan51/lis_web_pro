<template>
  <el-dialog v-model="visible" width="1150px" :close-on-click-modal="false" :destroy-on-close="true" title="新增/编辑定性参考值" @close="handleClose">
    <el-scrollbar>
      <div class="max-h-[65vh] pr-1">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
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
              <el-input type="number" v-model="form.ageLow" placeholder="请输入" class="flex-1 overflow-hidden"></el-input>
              <span>-</span>
              <el-input type="number" v-model="form.ageHigh" placeholder="请输入" class="flex-1 overflow-hidden"></el-input>
              <el-select v-model="form.ageUnit" placeholder="请选择" clearable class="flex-1 overflow-hidden">
                <el-option v-for="(item, index) in dicts.age_unit" :key="index" :label="item.name" :value="item.value" />
              </el-select>
            </div>
          </template>
          <template #qualitativeResultIsOverride>
            <div class="flex flex-col gap-[12px] w-full">
              <el-checkbox v-model="form.qualitativeResultIsOverride" label="当定性结果为以下状态时，是否进行转换" :true-value="1" :false-value="0" />
              <dxjg-table v-model="form"></dxjg-table>
              <div class="flex items-center">
                <div class="text-[#D54941]">*</div>
                <div class="text-1">注意：系统判定优先采用未默认参考范围，条件未满足的时候，则采用默认参考范围</div>
              </div>
            </div>
          </template>
          <template #enableDefaultPositivePrompt>
            <!-- 控制是否启用默认通用报警状态 -->
            <el-checkbox v-model="form.enableDefaultPositivePrompt" label="是否启用默认通用报警状态" :true-value="1" :false-value="0" />
          </template>
          <template #commonAlertTable>
            <div class="flex items-center gap-3">
              <table class="common-alert-table">
                <!-- 优先展示 query/page 返回的默认结果提示字段，新增态缺失时再回退 cgjy_046 -->
                <tr>
                  <td>默认通用报警状态</td>
                  <td>{{ defaultPositivePromptDescription }}</td>
                  <td>{{ defaultPositivePromptStatus }}</td>
                </tr>
              </table>
              <el-checkbox v-model="form.enableDefaultPositivePrompt" label="是否启用默认通用报警状态" :true-value="1" :false-value="0" />
            </div>
          </template>
          <template #qualitativeAlertList>
            <div class="flex flex-col gap-[8px]">
              <!-- 使用稳定 key，避免输入时整行重建导致光标丢失 -->
              <div v-for="(i, index) in form.qualitativeAlertList" :key="index" class="flex gap-[12px] items-center">
                <div class="flex-shrink-0">报警值</div>
                <el-input v-model="i.alertValue"></el-input>
                <div class="flex-shrink-0">报警状态</div>
                <el-select v-model="i.alertStatus" clearable>
                  <el-option v-for="i in alertStatusOptions" :key="i.value" :label="i.label" :value="i.value"></el-option>
                </el-select>
                <el-icon class="cursor-pointer" @click="form.qualitativeAlertList.push({ alertValue: '', alertStatus: '' })"><CirclePlus /></el-icon>
                <el-icon v-if="form.qualitativeAlertList?.length > 1" class="cursor-pointer" @click="form.qualitativeAlertList.splice(index, 1)"><Delete /></el-icon>
              </div>
            </div>
          </template>
        </CustomForm>
      </div>
    </el-scrollbar>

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
import { getGroupSystemCodesApi } from "@/api/server/ybjy/ybjy_right_ljz";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
import DxjgTable from "@/views/xtsz/jyjcsjsz/xmsz/components/dxjgTable.vue";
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

// 返回全新的初始表单，避免关闭后数组字段残留上次输入
const getEmptyForm = () => ({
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
  tsort: "",
  isDefault: 0,
  qualitativeResultIsOverride: "0",
  qualitativeRefValue: "",
  // qualitativeAlertLimit: "",
  // qualitativeAlertStatus: null,
  qualitativeResultH: "",
  qualitativeResultHOverride: "",
  qualitativeResultL: "",
  qualitativeResultLOverride: "",
  qualitativeResultHh: "",
  qualitativeResultHhOverride: "",
  qualitativeResultLl: "",
  // refQualitative: null,
  qualitativeAlertList: [{ alertValue: "", alertStatus: "" }],
  enableDefaultPositivePrompt: 1,
  defaultPositivePromptInputDescription: "",
  defaultPositivePromptInputDescriptionType: "",
  defaultPositivePromptInputPosition: "",
  defaultPositivePromptValue: ""
});
const form = reactive(getEmptyForm());

const qualitativeOptions = ref([]);
const commonAlertStatus = ref("");
const commonAlertDescription = ref("");

const alertStatusOptions = ref([
  {
    label: "H",
    value: "H"
  },
  {
    label: "HH",
    value: "HH"
  },
  {
    label: "HHH",
    value: "HHH"
  },
  {
    label: "L",
    value: "L"
  },
  {
    label: "LL",
    value: "LL"
  },
  {
    label: "LLL",
    value: "LLL"
  }
]);

// 默认结果提示展示内容，列表回显优先使用 query/page 返回字段
const defaultPositivePromptDescription = computed(() => {
  return form.defaultPositivePromptInputDescription || commonAlertDescription.value;
});

// 默认结果提示状态，新增态缺失时回退系统参数 cgjy_046
const defaultPositivePromptStatus = computed(() => {
  return form.defaultPositivePromptValue || commonAlertStatus.value;
});

/**
 * 查询 cgjy_046 配置，新增时展示给用户参考
 */
const fetchCommonAlertSettings = async () => {
  const res = await getGroupSystemCodesApi({
    codes: ["cgjy_046"]
  });
  commonAlertDescription.value = res.data?.cgjy_046?.inputDescription || "";
  commonAlertStatus.value = res.data?.cgjy_046?.paramValue || "";
};

const formConfig = computed(() => [
  { type: "slot", label: "小组", span: 8, prop: "groupId", rules: [{ required: false, message: "请选择", trigger: "blur" }] },
  { type: "select", label: "科室", span: 8, prop: "deptId", options: dicts.value.dept, attrs: { labelKey: "name", valueKey: "value", clearable: true } },
  { type: "slot", label: "仪器", span: 8, prop: "instrumentId", rules: [{ required: false, message: "请选择", trigger: "blur" }] },
  { type: "slot", label: "年龄", span: 8, prop: "ageRange" },
  { type: "select", label: "性别", span: 8, prop: "sex", options: dicts.value.gender, attrs: { labelKey: "name", valueKey: "value", clearable: true } },
  { type: "select", label: "样本类型", span: 8, prop: "sampleType", options: dicts.value.sample_type, attrs: { labelKey: "name", valueKey: "value", clearable: true }, rules: [{ required: false, message: "请选择", trigger: "blur" }] },
  { type: "slot", label: "判定次序", span: 24, prop: "tsort", attrs: { type: "number", placeholder: "请输入", disabled: form.isDefault } },
  { type: "input", label: "项目参考值", span: 8, prop: "qualitativeRefValue", attrs: { placeholder: "请输入" } },
  // { type: "slot", label: "", span: 24, prop: "enableDefaultPositivePrompt", attrs: { labelWidth: "0px" } },
  { type: "slot", label: "", span: 24, prop: "commonAlertTable", attrs: { labelWidth: "0px" } },
  { type: "slot", label: "", span: 24, prop: "qualitativeAlertList", attrs: { labelWidth: "0px" } },
  // { type: "input", label: "报警值", span: 8, prop: "qualitativeAlertLimit", attrs: { placeholder: "请输入" } },
  // {
  //   type: "select",
  //   label: "报警状态",
  //   span: 8,
  //   prop: "qualitativeAlertStatus",
  //   options: [
  //     {
  //       label: "H",
  //       value: "H"
  //     },
  //     {
  //       label: "HH",
  //       value: "HH"
  //     },
  //     {
  //       label: "L",
  //       value: "L"
  //     },
  //     {
  //       label: "LL",
  //       value: "LL"
  //     }
  //   ],
  //   attrs: { placeholder: "请选择" }
  // },
  // {
  //   label: "危急值",
  //   type: "input",
  //   span: 8,
  //   prop: "processQualitativeResult",
  //   attrs: {
  //     placeholder: "++、阳"
  //   },
  //   events: {}
  // },
  { type: "slot", label: "", span: 24, prop: "qualitativeResultIsOverride", attrs: {} }
]);

// 打开弹窗时重置表单，再回填编辑数据
const open = async (row) => {
  Object.assign(form, getEmptyForm(), row);
  if (!form.qualitativeAlertList) {
    form.qualitativeAlertList = [{ alertValue: "", alertStatus: "" }];
  }
  visible.value = true;
  if (row?.id) {
    commonAlertDescription.value = "";
    commonAlertStatus.value = "";
  }

  await fetchCommonAlertSettings();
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
  // 校验报警值不能重复
  let alertValues = form.qualitativeAlertList.map((item) => item.alertValue);
  if (new Set(alertValues).size !== alertValues.length) {
    ElMessage.error("报警值不能重复");
    return;
  }

  const res = await xmsz_xmckzwh_save({
    ...form,
    resultType: "2", // 1 定量 2 定性
    itemId: props.selectedId
  });
  if (res?.code === 0 || res?.code === 200) {
    ElMessage.success("保存成功");
    visible.value = false;
    emits("success");
  }
};

// 关闭弹窗时清空输入和校验状态
const handleClose = () => {
  formRef.value?.clearValidate?.();
  Object.assign(form, getEmptyForm());
  commonAlertDescription.value = "";
  commonAlertStatus.value = "";
  visible.value = false;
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
.text-1 {
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  color: var(--text-icon-font-gy-260-secondary, rgba(0, 0, 0, 0.6));
  text-overflow: ellipsis;
  font-family: "PingFang SC";
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px;
}
.common-alert-table {
  width: 520px;
  border-collapse: collapse;
  border-spacing: 0;
  border: 1px solid #e7e7e7;

  tr {
    display: flex;
  }

  td {
    border: 1px solid #e7e7e7;
    text-align: center;
    flex: 1;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 8px;
    height: 40px;
  }
}
</style>
