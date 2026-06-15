<template>
  <el-dialog v-model="visible" title="一级报告" width="420px" append-to-body :close-on-click-modal="false" @close="handleClose">
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
      <el-form-item label="审核人" prop="reviewerName">
        <el-input v-model="formData.reviewerName" disabled />
      </el-form-item>
      <el-form-item label="审核人密码" prop="password">
        <el-input v-model="formData.password" type="password" placeholder="请输入审核人密码" show-password clearable />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleConfirm">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";

const emit = defineEmits(["confirm"]);

const visible = ref(false);
const loading = ref(false);
const formRef = ref();
const formData = ref({
  reviewerName: "",
  password: ""
});

const rules = {
  password: [{ required: true, message: "请输入审核人密码", trigger: "blur" }]
};

// 读取当前登录用户，默认展示当前操作人
const getCurrentUserName = () => {
  let userInfo = {};
  try {
    userInfo = JSON.parse(localStorage.getItem("user-info") || "{}");
  } catch (error) {
    userInfo = {};
  }
  const userData = userInfo?.data || {};
  return userData.name ?? userData.nickname ?? userData.username ?? "";
};

// 打开一级报告密码弹窗
const open = () => {
  formData.value.reviewerName = getCurrentUserName();
  formData.value.password = "";
  visible.value = true;
  formRef.value?.clearValidate();
};

// 关闭弹窗并重置提交态
const handleClose = () => {
  visible.value = false;
  loading.value = false;
};

// 校验密码后回传，由父页面继续执行业务接口
const handleConfirm = async () => {
  await formRef.value?.validate();
  loading.value = true;
  emit("confirm", {
    password: formData.value.password,
    done: () => {
      loading.value = false;
      visible.value = false;
    }
  });
};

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
