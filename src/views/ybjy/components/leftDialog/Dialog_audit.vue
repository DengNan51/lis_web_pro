<template>
  <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px" :close-on-click-modal="false" @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <!-- 审核人下拉选择 -->
      <el-form-item label="审核人" prop="userId" class="relative">
        <el-select v-model="form.userId" placeholder="请选择审核人" clearable class="w-full">
          <el-option v-for="user in userOptions" :key="user.id" :label="user.name" :value="user.id" />
        </el-select>
        <span v-if="userOptions.length > 0" class="absolute top-0 right-2 text-xs px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded" style="transform: translateY(-50%);">{{ userOptions.length }}</span>
      </el-form-item>

      <!-- 审核人密码 -->
      <el-form-item label="审核人密码" prop="userPsd">
        <el-input v-model="form.userPsd" type="password" placeholder="请输入审核人密码" show-password clearable />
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
import { ybjy_left_firstCheck, ybjy_left_audit } from "@/api/server/ybjy/ybjy_left_yb.js";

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
  userId: "",
  userPsd: ""
});

// 表单验证规则
const rules = {
  userId: [{ required: true, message: "请选择审核人", trigger: "change" }],
  userPsd: [{ required: true, message: "请输入审核人密码", trigger: "blur" }]
};

// 用户选项（模拟数据，实际应从接口获取）
const userOptions = ref([
  { id: "1", name: "张三" },
  { id: "2", name: "李四" },
  { id: "3", name: "王五" },
  { id: "4", name: "赵六" },
  { id: "5", name: "钱七" }
]);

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
  
  // 重置表单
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
  form.userId = "";
  form.userPsd = "";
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
      labApplyId: currentSampleData.value.labApplyId,
      groupId: props.groupId,
      userId: form.userId,
      userPsd: form.userPsd
    };

    // 根据审核类型调用不同的接口
    let res;
    if (props.auditType === "firstCheck") {
      res = await ybjy_left_firstCheck(requestData);
    } else {
      res = await ybjy_left_audit(requestData);
    }

    if (res.code === 0) {
      ElMessage.success(`${auditTypeText.value}成功`);
      handleClose();
      emit("success");
    } else {
      ElMessage.error(res.message || `${auditTypeText.value}失败`);
    }
  } catch (error) {
    if (error !== false) {
      // false 表示表单验证失败，不需要提示
      console.error(`${auditTypeText.value}失败:`, error);
      ElMessage.error(error?.message || `${auditTypeText.value}失败`);
    }
  } finally {
    loading.value = false;
  }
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
