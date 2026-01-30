<!--
 * @Description: 审核确认弹框（通用：初审/审核）
-->
<template>
  <el-dialog v-model="visible" :title="dialogTitle" width="500px" :close-on-click-modal="false" @close="handleClose">
    <!-- 表单区域 -->
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px">
      <el-form-item label="审核人" prop="reviewer">
        <el-select v-model="formData.reviewer" placeholder="请选择" clearable class="w-full">
          <el-option label="张三" value="1" />
          <el-option label="李四" value="2" />
          <el-option label="王五" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="审核人密码" prop="password">
        <el-input
          v-model="formData.password"
          type="password"
          placeholder="请输入"
          clearable
          show-password
        />
      </el-form-item>
    </el-form>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleConfirm">{{ confirmButtonText }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";

const props = defineProps({
  // 审核类型：first_review-初审，second_review-审核
  reviewType: {
    type: String,
    default: "first_review",
    validator: (value) => ["first_review", "second_review"].includes(value)
  },
  // 自定义标题
  title: {
    type: String,
    default: ""
  },
  // 自定义确认按钮文字
  confirmText: {
    type: String,
    default: ""
  }
});

const emits = defineEmits(["confirm"]);

const visible = ref(false);
const loading = ref(false);
const formRef = ref();

// 选中的申请单数据
const selectedApplications = ref([]);

// 表单数据
const formData = reactive({
  reviewer: "",
  password: ""
});

// 表单验证规则
const rules = {
  reviewer: [{ required: true, message: "请选择审核人", trigger: "change" }],
  password: [{ required: true, message: "请输入审核人密码", trigger: "blur" }]
};

// 弹框标题
const dialogTitle = computed(() => {
  if (props.title) return props.title;
  return props.reviewType === "first_review" ? "初审" : "审核";
});

// 确认按钮文字
const confirmButtonText = computed(() => {
  if (props.confirmText) return props.confirmText;
  return props.reviewType === "first_review" ? "确认审核" : "确认审核";
});

/**
 * 打开弹窗
 * @param {Array} data - 选中的申请单数据
 */
const open = (data = []) => {
  visible.value = true;
  selectedApplications.value = data;
  resetForm();
  console.log(`${dialogTitle.value} - 选中的申请单:`, data);
};

/**
 * 重置表单
 */
const resetForm = () => {
  formData.reviewer = "";
  formData.password = "";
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

    // 构建参数
    const params = {
      applicationIds: selectedApplications.value.map(item => item.id),
      reviewer: formData.reviewer,
      password: formData.password,
      reviewType: props.reviewType
    };

    console.log(`${dialogTitle.value}参数:`, params);

    // 触发确认事件，由父组件处理具体的接口调用
    emits("confirm", params);

    // 注意：这里不关闭弹框，由父组件在接口成功后手动关闭
    // 这样可以在接口失败时保持弹框打开状态
  } catch (error) {
    if (error?.message) {
      console.error(`${dialogTitle.value}失败:`, error);
      ElMessage.error(error.message || `${dialogTitle.value}失败`);
    }
  } finally {
    loading.value = false;
  }
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
  resetForm();
  selectedApplications.value = [];
};

/**
 * 手动关闭弹框（供父组件调用）
 */
const close = () => {
  handleClose();
};

defineExpose({
  open,
  close
});
</script>

<style scoped lang="scss">
</style>
