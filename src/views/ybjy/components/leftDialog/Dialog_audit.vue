<template>
  <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px" :close-on-click-modal="false" @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <!-- 审核人下拉选择 -->
      <el-form-item label="审核人" prop="username" class="relative">
        <searchSelectVal
          v-model="form.username"
          placeholder="请选择"
          clearable
          :httpFn="getUserListByGroup"
          :sendData="{ status: 1, isAudit: 1 }"
          label="name"
          value="id"
          listName="records"
          pageSizeKey="pageSize"
          pageKey="pageNum"
          :includeKeyword="true"
        />
      </el-form-item>

      <!-- 审核人密码 -->
      <el-form-item label="审核人密码" prop="password">
        <el-input v-model="form.password" type="password" placeholder="请输入审核人密码" show-password clearable @keyup.enter="handleEnterConfirm" />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleConfirm">确认{{ auditTypeText }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import {
  getUserListByGroup, // 获取当前检验组下的用户
  ybjy_left_firstCheck, // 初审
  ybjy_left_secondCheck // 复审
} from "@/api/server/ybjy/ybjy_left_yb.js";

const props = defineProps({
  groupId: {
    type: [String, Number],
    required: true
  },
  // 审核类型：firstCheck-初审，audit-审核
  auditType: {
    type: String,
    default: "firstCheck",
    validator: (value) => ["firstCheck", "audit"].includes(value)
  }
});

const emit = defineEmits(["success"]);

const dialogVisible = ref(false);
const formRef = ref();
const loading = ref(false);

// 当前选中的样本数据
const currentSampleData = ref(null);

// 弹框标题
const dialogTitle = computed(() => {
  return props.auditType === "firstCheck" ? "初审" : "审核";
});

// 审核类型文本
const auditTypeText = computed(() => {
  return props.auditType === "firstCheck" ? "初审" : "审核";
});

// 表单数据
const form = reactive({
  username: "",
  password: ""
});

// 表单验证规则
const rules = {
  username: [{ required: true, message: "请选择审核人", trigger: "change" }],
  password: [{ required: true, message: "请输入审核人密码", trigger: "blur" }]
};

/**
 * 打开弹框
 * @param {Object} sampleData - 样本数据
 */
const open = (sampleData) => {
  if (!sampleData) {
    ElMessage.warning("请先选择样本");
    return;
  }
  currentSampleData.value = sampleData;
  dialogVisible.value = true;

  // 重置表单，审核人由用户手动选择
  resetForm();
};

/**
 * 关闭弹框
 */
const handleClose = () => {
  dialogVisible.value = false;
  resetForm();
};

/**
 * 重置表单
 */
const resetForm = () => {
  form.username = "";
  form.password = "";
  formRef.value?.clearValidate();
};

/**
 * 确认审核
 */
const handleConfirm = async () => {
  try {
    // 验证表单
    await formRef.value?.validate();

    loading.value = true;

    // 构建请求参数
    const requestData = {
      id: currentSampleData.value.id,
      username: form.username,
      password: form.password,
      groupId: props.groupId
    };

    // 根据审核类型调用不同的接口
    let res;
    if (props.auditType === "firstCheck") {
      res = await ybjy_left_firstCheck(requestData);
    } else {
      res = await ybjy_left_secondCheck(requestData);
    }

    if (res.code === 200) {
      ElMessage.success(`${auditTypeText.value}成功`);
      handleClose();
      emit("success");
    }
  } catch (error) {
  } finally {
    loading.value = false;
  }
};

/**
 * 密码框回车确认
 */
const handleEnterConfirm = () => {
  if (loading.value) {
    return;
  }
  handleConfirm();
};

// 暴露方法供父组件调用
defineExpose({
  open
});
</script>

<style scoped lang="scss">
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
