<template>
  <el-dialog v-model="visible" :title="dialogTitle" width="420px" append-to-body :close-on-click-modal="false" @close="handleClose">
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
      <el-form-item label="审核人" prop="username">
        <searchSelectVal v-model="formData.username" placeholder="请选择" clearable :httpFn="getUserListByGroup" :sendData="{ status: 1 }" label="name" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="reviewerDefaults" />
      </el-form-item>
      <el-form-item label="审核人密码" prop="password">
        <el-input v-model="formData.password" type="password" placeholder="请输入审核人密码" show-password clearable @keyup.enter="handleEnterConfirm" />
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
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { getUserListByGroup } from "@/api/server/ybjy/ybjy_left_yb.js";

const emit = defineEmits(["confirm"]);

const visible = ref(false);
const loading = ref(false);
const formRef = ref();
const dialogTitle = ref("一级报告");
const formData = ref({
  username: "",
  password: ""
});

const rules = {
  username: [{ required: true, message: "请选择审核人", trigger: "change" }],
  password: [{ required: true, message: "请输入审核人密码", trigger: "blur" }]
};

// 读取当前登录用户，默认带出审核人
const getCurrentUser = () => {
  let userInfo = {};
  try {
    userInfo = JSON.parse(localStorage.getItem("user-info") || "{}");
  } catch (error) {
    userInfo = {};
  }
  const userData = userInfo?.data || {};
  return {
    id: userData.user_id ?? userData.userId ?? userData.id ?? "",
    name: userData.name ?? userData.nickname ?? userData.username ?? ""
  };
};

// 给下拉补默认项，避免初始化后只选中 id 不显示姓名
const reviewerDefaults = computed(() => {
  const currentUser = getCurrentUser();
  if (!currentUser.id || !currentUser.name) return [];
  if (`${formData.value.username}` != `${currentUser.id}`) return [];
  return [{ id: currentUser.id, name: currentUser.name }];
});

// 打开报告密码弹窗，支持父级传入不同标题复用同一套校验
const open = (title = "一级报告") => {
  const currentUser = getCurrentUser();
  dialogTitle.value = title || "一级报告";
  formData.value.username = currentUser.id || "";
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
  try {
    await formRef.value?.validate();
    loading.value = true;
    emit("confirm", {
      username: formData.value.username,
      password: formData.value.password,
      done: () => {
        loading.value = false;
        visible.value = false;
      }
    });
  } catch (error) {
    ElMessage.warning("请完善一级报告信息");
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
