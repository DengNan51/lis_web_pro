<template>
  <!-- 机构表单弹框：通过 open 方法打开，内部完成初始化与保存 -->
  <el-dialog v-model="visible" :title="dialogTitle" width="600px" align-center top="10vh" @close="onClose" destroy-on-close :close-on-click-modal="false">
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-rules="formRules" label-width="140px" class="overflow-y-auto">
      <template #regionalLabCategory>
        <el-checkbox-group v-model="regionalLabCategoryArray" @change="handleRegionalLabCategoryChange">
          <el-checkbox label="送出机构" :value="0" />
          <el-checkbox label="接收机构" :value="1" />
        </el-checkbox-group>
      </template>
      <template #regionValue>
        <el-cascader v-model="regionValue" :options="regionTreeData" :props="cascaderProps" placeholder="请选择省市区" clearable class="w-full" @change="handleRegionChange" />
      </template>
    </CustomForm>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="onCancel">取消</el-button>
        <zy-button type="primary" @click="onConfirm">保存</zy-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { reactive, ref, computed, nextTick } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { addPrganization, updatePrganization, getRegionTree } from "@/api/server/xtsz/jcsjsz/jggl.js";
import rules from "@/utils/validatorRules.js";
import { LOCAL_DICTS } from "@/stores/localDicts";
import { useDicts } from "@/hooks/useDicts";

const emit = defineEmits(["saved"]);
const { dicts } = useDicts(["org_hierarchy"]);

const visible = ref(false);
const dialogTitle = ref("新增机构");
const formRef = ref();
const regionValue = ref([]);
const regionalLabCategoryArray = ref([]);
const regionTreeData = ref([]);

// 计算说明：新增时默认区域路径，4级路径最后一级作为 district
const defaultRegionValue = [31, 2727, 4499, 15727];

// 计算说明：空表单结构，保证新增/编辑字段一致
const EMPTY_FORM = () => ({
  id: "",
  orgCode: "",
  organizationCode: "",
  nationalInsuranceCode: "",
  orgName: "",
  orgCategory: "",
  orgLevel: "",
  orgLeader: "",
  contactPhone: "",
  orgHierarchy: "",
  regionalLabCategory: null,
  province: "",
  city: "",
  district: "",
  address: "",
  mutualRecognitionCode: "",
  status: "1"
});

const form = reactive(EMPTY_FORM());

const cascaderProps = {
  value: "id",
  label: "name",
  children: "children"
};

const regionalLabCategoryRule = [
  {
    validator: (rule, value, callback) => {
      if (regionalLabCategoryArray.value.length > 0) {
        callback();
      } else {
        callback(new Error("请至少选择一个区域检验机构类别"));
      }
    },
    trigger: "change"
  }
];

const formRules = computed(() => ({
  organizationCode: rules.notNull_Change_blur,
  nationalInsuranceCode: rules.notNull_Change_blur,
  orgName: rules.notNull_Change_blur,
  orgCategory: rules.notNull_Change_blur,
  orgLevel: rules.notNull_Change_blur,
  orgLeader: rules.notNull_Change_blur,
  contactPhone: rules.notNull_Change_blur,
  orgHierarchy: rules.notNull_Change_blur,
  regionalLabCategory: regionalLabCategoryRule,
  address: rules.notNull_Change_blur
}));

// 计算说明：CustomForm 表单项配置
const formConfig = computed(() => [
  { type: "input", label: "机构编码", span: 24, prop: "orgCode", attrs: { placeholder: "自动生成", clearable: true, disabled: true } },
  { type: "input", label: "组织机构代码", span: 24, prop: "organizationCode", attrs: { placeholder: "请输入", clearable: true }, rules: rules.notNull_Change_blur },
  { type: "input", label: "国家医保编码", span: 24, prop: "nationalInsuranceCode", attrs: { placeholder: "请输入", clearable: true }, rules: rules.notNull_Change_blur },
  { type: "input", label: "机构名称", span: 24, prop: "orgName", attrs: { placeholder: "请输入", clearable: true }, rules: rules.notNull_Change_blur },
  { type: "select", label: "机构类别", span: 24, prop: "orgCategory", options: LOCAL_DICTS.DEPT_TYPE, attrs: { placeholder: "请选择", clearable: true }, rules: rules.notNull_Change_blur },
  { type: "select", label: "机构等级", span: 24, prop: "orgLevel", options: LOCAL_DICTS.DEPT_LEVEL, attrs: { placeholder: "请选择", clearable: true }, rules: rules.notNull_Change_blur },
  { type: "input", label: "机构负责人", span: 24, prop: "orgLeader", attrs: { placeholder: "请输入", clearable: true }, rules: rules.notNull_Change_blur },
  { type: "input", label: "联系电话", span: 24, prop: "contactPhone", attrs: { placeholder: "请输入", clearable: true }, rules: rules.notNull_Change_blur },
  { type: "select", label: "机构层级", span: 24, prop: "orgHierarchy", options: dicts.value.org_hierarchy, attrs: { placeholder: "请选择", labelKey: "name", valueKey: "value", clearable: true }, rules: rules.notNull_Change_blur },
  { type: "slot", label: "区域检验机构类别", span: 24, prop: "regionalLabCategory", rules: regionalLabCategoryRule },
  { type: "slot", label: "行政区划", span: 24, prop: "regionValue" },
  { type: "input", label: "详细地址", span: 24, prop: "address", attrs: { placeholder: "请输入", clearable: true }, rules: rules.notNull_Change_blur },
  { type: "input", label: "互认标识", span: 24, prop: "mutualRecognitionCode", attrs: { placeholder: "请输入", clearable: true }, rules: rules.notNull_Change_blur },
  { type: "switch", label: "是否启用", span: 24, prop: "status", attrs: { "active-value": "1", "inactive-value": "0" } }
].map((item) => ({ ...item, labelPosition: "left" })));

// 函数说明：获取行政区划树，弹窗内部自管理
const getRegionTreeData = async () => {
  try {
    const res = await getRegionTree({});
    if (res.code == 200) {
      regionTreeData.value = res.data || [];
    } else {
      regionTreeData.value = [];
    }
  } catch (error) {
    regionTreeData.value = [];
  }
};

// 函数说明：区域检验机构类别 UI 数组同步到提交字段
const handleRegionalLabCategoryChange = (value) => {
  if (!value.length) {
    form.regionalLabCategory = null;
    return;
  }
  if (value.length == 1) {
    form.regionalLabCategory = value[0];
    return;
  }
  form.regionalLabCategory = 2;
  nextTick(() => {
    formRef.value?.clearValidate("regionalLabCategory");
  });
};

// 函数说明：根据提交字段回显区域检验机构类别 UI
const initRegionalLabCategoryArray = () => {
  const value = form.regionalLabCategory;
  if (value == 2 || value == "2") {
    regionalLabCategoryArray.value = [0, 1];
    return;
  }
  if (value == 0 || value == "0") {
    regionalLabCategoryArray.value = [0];
    return;
  }
  if (value == 1 || value == "1") {
    regionalLabCategoryArray.value = [1];
    return;
  }
  regionalLabCategoryArray.value = [];
};

// 函数说明：级联选择变化后同步 province/city/district
const handleRegionChange = (value) => {
  form.province = "";
  form.city = "";
  form.district = "";
  if (value && value.length >= 1) {
    form.province = value[0];
  }
  if (value && value.length >= 2) {
    form.city = value[1];
  }
  if (value && value.length >= 3) {
    form.district = value[value.length - 1];
  }
};

// 函数说明：递归查找节点路径，用于编辑回显完整路径
const findNodePathById = (nodeList, targetId) => {
  if (!nodeList || !nodeList.length) {
    return [];
  }
  for (let i = 0; i < nodeList.length; i++) {
    const currentNode = nodeList[i];
    if (currentNode.id == targetId) {
      return [currentNode.id];
    }
    const childPath = findNodePathById(currentNode.children || [], targetId);
    if (childPath.length) {
      return [currentNode.id, ...childPath];
    }
  }
  return [];
};

// 函数说明：根据 province/city/district 组装级联回显值
const initRegionValue = () => {
  const tempValue = [];
  if (!form.province) {
    regionValue.value = tempValue;
    return;
  }
  const provinceNode = (regionTreeData.value || []).find((item) => item.id == form.province);
  if (!provinceNode) {
    regionValue.value = tempValue;
    return;
  }
  tempValue.push(provinceNode.id);
  if (!form.city) {
    regionValue.value = tempValue;
    return;
  }
  const cityNode = (provinceNode.children || []).find((item) => item.id == form.city);
  if (!cityNode) {
    regionValue.value = tempValue;
    return;
  }
  tempValue.push(cityNode.id);
  if (!form.district) {
    regionValue.value = tempValue;
    return;
  }
  const districtPath = findNodePathById(cityNode.children || [], form.district);
  if (districtPath.length) {
    tempValue.push(...districtPath);
  }
  regionValue.value = tempValue;
};

// 函数说明：统一打开弹窗（新增/编辑），避免依赖 watch
const open = async (payload = {}) => {
  Object.assign(form, EMPTY_FORM(), payload.formData || {});
  // 机构层级字典值为字符串，统一接口返回类型，保证编辑回显匹配
  form.orgHierarchy = String(form.orgHierarchy);
  dialogTitle.value = payload.title || "新增机构";
  visible.value = true;
  if (!regionTreeData.value.length) {
    await getRegionTreeData();
  }
  if (!form.id) {
    regionValue.value = [...defaultRegionValue];
    form.province = defaultRegionValue[0];
    form.city = defaultRegionValue[1];
    form.district = defaultRegionValue[defaultRegionValue.length - 1];
  } else {
    initRegionValue();
  }
  initRegionalLabCategoryArray();
  nextTick(() => {
    formRef.value?.clearValidate();
  });
};

const onConfirm = () => {
  formRef.value?.validate?.(async (valid) => {
    if (!valid) return;
    try {
      const submitData = { ...form };
      const api = submitData.id ? updatePrganization : addPrganization;
      await api(submitData);
      ElMessage.success(submitData.id ? "修改成功" : "新增成功");
      emit("saved");
      visible.value = false;
    } catch (e) {
      console.error(e);
      ElMessage.error("操作失败");
    }
  });
};

const onCancel = () => {
  visible.value = false;
};

const onClose = () => {
  regionValue.value = [];
  regionalLabCategoryArray.value = [];
};

defineExpose({ open });
</script>

<style scoped lang="scss">
/* 级联选择器样式优化 */
::v-deep .el-cascader {
  width: 100%;
}
</style>
