<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-31 13:47:00
 * @Description: 新增/编辑质控类型弹框
-->
<template>
  <el-dialog v-model="visible" :title="dialogTitle" width="650px" :before-close="handleClose">
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px">
      <el-form-item label="质控规则名称" prop="ruleName">
        <el-input v-model="formData.ruleName" placeholder="请输入质控规则名称" maxlength="50" show-word-limit />
      </el-form-item>

      <el-form-item label="质控类型" prop="ruleType">
        <el-select v-model="formData.ruleType" placeholder="请选择质控类型" class="w-full">
          <el-option label="警告" value="警告" />
          <el-option label="失控" value="失控" />
          <el-option label="在控" value="在控" />
          <el-option label="自定义" value="自定义" />
        </el-select>
      </el-form-item>

      <el-form-item label="是否默认" prop="isDefault">
        <el-select v-model="formData.isDefault" placeholder="请选择是否默认" class="w-full">
          <el-option label="是" :value="1" />
          <el-option label="否" :value="0" />
        </el-select>
      </el-form-item>

      <el-form-item label="说明" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :rows="4" placeholder="请输入说明" maxlength="200" show-word-limit />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="flex justify-end gap-2">
        <el-button @click="handleClose">关闭</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from "vue";
import { ElMessage } from "element-plus";

const visible = ref(false);
const formRef = ref();
const isEdit = ref(false); // 是否为编辑模式

// 表单数据
const formData = ref({
  id: null,
  ruleName: "",
  ruleType: "",
  isDefault: 0,
  remark: ""
});

// 表单验证规则
const rules = {
  ruleName: [{ required: true, message: "请输入质控规则名称", trigger: "blur" }],
  ruleType: [{ required: true, message: "请选择质控类型", trigger: "change" }],
  isDefault: [{ required: true, message: "请选择是否默认", trigger: "change" }]
};

// 弹框标题
const dialogTitle = computed(() => {
  return isEdit.value ? "编辑质控类型" : "新增质控类型";
});

/**
 * 打开弹框
 */
const open = (row = null) => {
  visible.value = true;
  isEdit.value = !!row;

  if (row) {
    // 编辑模式，回显数据
    formData.value = {
      id: row.id,
      ruleName: row.ruleName,
      ruleType: row.ruleType,
      isDefault: row.isDefault,
      remark: row.remark || ""
    };
  } else {
    // 新增模式，重置表单
    formData.value = {
      id: null,
      ruleName: "",
      ruleType: "",
      isDefault: 0,
      remark: ""
    };
  }
};

/**
 * 保存
 */
const handleSave = async () => {
  try {
    // 表单验证
    await formRef.value.validate();

    // TODO: 调用保存接口
    // if (isEdit.value) {
    //   await updateRuleApi(formData.value);
    // } else {
    //   await addRuleApi(formData.value);
    // }

    ElMessage.success(isEdit.value ? "编辑成功" : "新增成功");
    visible.value = false;

    // 触发父组件刷新
    emit("refresh");
  } catch (error) {
    console.error("保存失败:", error);
  }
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
