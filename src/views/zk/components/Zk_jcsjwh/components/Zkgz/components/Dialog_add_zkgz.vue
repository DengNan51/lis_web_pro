<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-31 13:47:00
 * @Description: 新增/编辑质控类型弹框
-->
<template>
  <el-dialog v-model="visible" :title="dialogTitle" width="650px" :before-close="handleClose" :close-on-click-modal="false">
    <CustomForm ref="formRef" :form-data="formData" :form-config="formConfig" label-width="140px">
      <template #ruleIds>
        <searchSelectVal
          v-model="formData.ruleIds"
          placeholder="请选择仪器质控物"
          clearable
          class="w-full"
          :httpFn="zkgz_getTableList"
          :sendData="{ status: 1 }"
          label="ruleName"
          value="id"
          listName="records"
          :includeKeyword="false"
          :disabled="false"
          :multiple="true"
          :defaults="[
            ...formData.rules
          ]"
          @change="changeRuleIdsFunc"
        />
      </template>
    </CustomForm>

    <template #footer>
      <div class="flex justify-end gap-2">
        <el-button @click="handleClose">关闭</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import {
  zkgz_addRuleGroup, //保存-新增
  zkgz_editRuleGroup, //保存-编辑
  zkgz_getTableList //选择基本质控规则下拉
} from "@/api/server/zk/Zkjcsjwh.js";
const visible = ref(false);
const formRef = ref();
const isEdit = ref(false); // 是否为编辑模式
const basicRuleOptions = ref([]); // 基本质控规则选项

// 表单数据
const formData = reactive({
  id: null,
  groupName: "",
  groupRuleStatus: 0,
  isDefault: 1,
  ruleIds: [],
  rules: [],
  groupDescription: "",
});

// 表单配置
const formConfig = computed(() => [
  {
    type: "input",
    label: "质控规则组名称",
    span: 24,
    prop: "groupName",
    rules: [{ required: true, message: "请选择基本质控规则后自动生成", trigger: [] }],
    attrs: { placeholder: "根据选中的基本质控规则自动生成",disabled: true }
  },
  // {
  //   type: "select",
  //   label: "质控类型",
  //   span: 24,
  //   prop: "groupRuleStatus",
  //   rules: [{ required: true, message: "请选择质控类型", trigger: "change" }],
  //   attrs: { placeholder: "请选择质控类型" },
  //   options: [
  //     { label: "警告", value: 0 },
  //     { label: "失控", value: 1 }
  //   ]
  // },
  {
    type: "select",
    label: "是否默认",
    span: 24,
    prop: "isDefault",
    rules: [{ required: true, message: "请选择是否默认", trigger: "change" }],
    attrs: { placeholder: "请选择是否默认" },
    options: [
      { label: "是", value: 1 },
      { label: "否", value: 0 }
    ]
  },
  {
    type: "slot",
    label: "选择基本质控规则",
    span: 24,
    prop: "ruleIds",
    rules: [{ required: true, type: 'array', message: "请选择基本质控规则", trigger: [] }],
    attrs: {
      placeholder: "请选择基本质控规则",
      multiple: true,
      collapseTags: true,
      collapseTagsTooltip: true
    },
    options: basicRuleOptions.value
  },
  {
    type: "input",
    label: "说明",
    span: 24,
    prop: "groupDescription",
    attrs: {
      placeholder: "请输入说明",
      type: "textarea",
      rows: 4,
      maxlength: 50,
      showWordLimit: true
    }
  }
]);

// 弹框标题
const dialogTitle = computed(() => {
  return isEdit.value ? "编辑质控规则组" : "新增质控规则组";
});

/**
 * 获取基本质控规则列表
 */
// const loadBasicRules = async () => {
//   try {
//     const res = await zkgz_getTableList({ pageNum: 1, pageSize: 999 });
//     if (res?.code === 0 || res?.code === 200) {
//       basicRuleOptions.value = res.data?.records || [];
//     }
//   } catch (e) {
//     console.error("获取基本质控规则失败:", e);
//   }
// };

/**
 * 打开弹框
 */
const open = async (row = null) => {
  visible.value = true;
  isEdit.value = !!row;

  // 加载基本质控规则选项
  // await loadBasicRules();

  if (row) {
    // 编辑模式，回显数据
    Object.assign(formData, {
      id: row.id,
      groupName: row.groupName || row.ids.map((i) => i.ruleName)?.join("-"),
      groupRuleStatus: row.groupRuleStatus,
      isDefault: row.isDefault,
      ruleIds: row.rules ? row.rules.map((r) => r.id) : [],
      rules: row.rules,
      groupDescription: row.groupDescription || ""
    });
  } else {
    // 新增模式，重置表单
    Object.assign(formData, {
      id: null,
      groupName: "",
      groupRuleStatus: 0,
      isDefault: 1,
      ruleIds: [],
      groupDescription: ""
    });
  }
};

/**
 * 保存
 */
const handleSave = async () => {
  try {
    // 表单验证（trigger: [] 的规则只在调用 validate() 时触发，不会实时报错）
    await formRef.value.validate();

    // 调用保存接口
    const apiFunction = isEdit.value ? zkgz_editRuleGroup : zkgz_addRuleGroup;
    const res = await apiFunction(formData);

    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success(isEdit.value ? "编辑成功" : "新增成功");
      visible.value = false;
      // 触发父组件刷新
      emit("refresh");
    }
  } catch (error) {
    console.error("保存失败:", error);
  }
};
//改变选择基本质控规则
const changeRuleIdsFunc = (valu, items) => {
  console.log("changeRuleIdsFunc", valu, items);
  formData.groupName = items.map((item) => item.ruleName).join("-");
  // 选择后清除验证提示（因为 trigger: [] 不会自动清除）
  formRef.value?.clearValidate(['ruleIds', 'groupName']);
};
/**
 * 关闭弹框
 */
const handleClose = () => {
  visible.value = false;
  formRef.value?.resetFields();
};

const emit = defineEmits(["refresh"]);
defineExpose({ open });
</script>

<style scoped></style>
