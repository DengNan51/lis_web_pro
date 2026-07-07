<!--
 * @Description: 审核确认弹框（通用：初审/审核）
-->
<template>
  <el-dialog v-model="visible" :title="dialogTitle" width="500px" :close-on-click-modal="false" @close="handleClose">
    <!-- 表单区域 -->
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px">
      <el-form-item label="审批人" prop="username">
          <searchSelectVal v-model="formData.username" placeholder="请选择" clearable :httpFn="getUserListByGroup" :sendData="{ status: 1 }" label="name" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="reviewerDefaults" />
      </el-form-item>
      <el-form-item label="审批人密码" prop="password">
        <el-input
          v-model="formData.password"
          type="password"
          placeholder="请输入"
          clearable
          show-password
          @keyup.enter="handleEnterConfirm"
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
import {
  getUserListByGroup, //获取当前检验组下的用户
} from "@/api/server/ybjy/ybjy_left_yb.js";
const props = defineProps({
  // 自定义标题
  title: {
    type: String,
    default: ""
  },
  // 自定义确认按钮文字
  confirmText: {
    type: String,
    default: ""
  },
  groupId:{
    type:[String,Number],
    default:''
  }
});

// 审核类型：1=初审，2=复审（从 open 方法传入）
const checkType = ref(1);

const emits = defineEmits(["confirm"]);

const visible = ref(false);
const loading = ref(false);
const formRef = ref();

// 选中的申请单数据
const selectedApplications = ref([]);

// 表单数据
const formData = reactive({
  username: "",
  password: ""
});

// 读取当前登录用户，打开时默认选中当前用户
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

const reviewerDefaults = computed(() => {
  const currentUser = getCurrentUser();

  if (!currentUser.id || !currentUser.name) {
    return [];
  }

  if (`${formData.username}` != `${currentUser.id}`) {
    return [];
  }

  return [{ id: currentUser.id, name: currentUser.name }];
});

// 表单验证规则
const rules = {
  username: [{ required: true, message: "请选择审批人", trigger: "change" }],
  password: [{ required: true, message: "请输入审批人密码", trigger: "blur" }]
};

// 弹框标题
const dialogTitle = computed(() => {
  if (props.title) return props.title;
  return checkType.value == 1 ? "初审确认" : "审核确认";
});

// 确认按钮文字
const confirmButtonText = computed(() => {
  if (props.confirmText) return props.confirmText;
  return "确认审核";
});

/**
 * 打开弹窗
 * @param {Array} data - 选中的申请单数据
 * @param {Number} type - 审核类型（1=初审，2=复审）
 */
const open = (data = [], type = 1) => {
  visible.value = true;
  selectedApplications.value = data;
  checkType.value = type;
  resetForm();
  console.log(`${dialogTitle.value} - 选中的申请单:`, data);
};

/**
 * 重置表单
 */
const resetForm = () => {
  const currentUser = getCurrentUser();
  formData.username = currentUser.id || "";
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

    // 构建参数（根据接口文档）
    const params = {
      ids: selectedApplications.value.map(item => item.id),
      username: parseInt(formData.username), // 转为数字类型
      password: formData.password,
      groupId:props.groupId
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
 * 密码框回车确认
 */
const handleEnterConfirm = () => {
  if (loading.value) {
    return;
  }
  handleConfirm();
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
