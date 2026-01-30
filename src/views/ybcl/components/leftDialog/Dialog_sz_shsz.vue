<template>
  <el-dialog v-model="visible" title="审核设置" width="700px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content">
      <!-- 当前检验者和当前审核人 -->
      <div class="flex items-center gap-8 mb-6">
        <div class="flex items-center gap-3">
          <span class="text-gray-700 w-[100px] text-right">当前检验者</span>
          <el-input v-model="formData.currentInspector" placeholder="请输入" clearable class="w-[200px]" />
        </div>
        <div class="flex items-center gap-3">
          <span class="text-gray-700 w-[100px] text-right">当前审核人</span>
          <el-input v-model="formData.currentReviewer" placeholder="请输入" clearable class="w-[200px]" />
        </div>
      </div>

      <!-- 预授权 -->
      <div class="flex items-start gap-3 mb-6">
        <span class="text-gray-700 w-[100px] text-right pt-2">预授权</span>
        <div class="flex items-center gap-3">
          <el-radio-group v-model="formData.preAuthorization">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
          <el-input v-model="formData.preAuthorizationUser" placeholder="预授权人" clearable class="w-[200px]" :disabled="formData.preAuthorization === 0" />
        </div>
      </div>

      <!-- 复选框选项 -->
      <div class="flex flex-col gap-4 ml-[112px]">
        <el-checkbox v-model="formData.promptReviewer" :true-value="1" :false-value="0">审核时，是否提示审核人</el-checkbox>
        <el-checkbox v-model="formData.firstAndSecondTogether" :true-value="1" :false-value="0">初审和审核一起进行</el-checkbox>
        <el-checkbox v-model="formData.checkDifferentPerson" :true-value="1" :false-value="0">判断检验者与审核者是否不同</el-checkbox>
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button type="primary" :loading="loading" @click="handleConfirm">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";

const emits = defineEmits(["refresh"]);

const visible = ref(false);
const loading = ref(false);

// 表单数据
const formData = reactive({
  currentInspector: "",
  currentReviewer: "",
  preAuthorization: 0,
  preAuthorizationUser: "",
  promptReviewer: 0,
  firstAndSecondTogether: 0,
  checkDifferentPerson: 0
});

/**
 * 打开弹窗
 */
const open = async () => {
  visible.value = true;
  await loadSettings();
};

/**
 * 加载审核设置
 */
const loadSettings = async () => {
  try {
    // TODO: 调用接口获取审核设置
    // const res = await getReviewSettings();

    // 模拟数据
    Object.assign(formData, {
      currentInspector: "张三",
      currentReviewer: "李四",
      preAuthorization: 0,
      preAuthorizationUser: "",
      promptReviewer: 1,
      firstAndSecondTogether: 0,
      checkDifferentPerson: 1
    });
  } catch (error) {
    console.error("加载审核设置失败:", error);
    ElMessage.error(error?.message || "加载失败");
  }
};

/**
 * 确认保存
 */
const handleConfirm = async () => {
  // 验证预授权人
  if (formData.preAuthorization === 1 && !formData.preAuthorizationUser) {
    ElMessage.warning("请输入预授权人");
    return;
  }

  loading.value = true;
  try {
    // TODO: 调用保存审核设置接口
    const params = {
      currentInspector: formData.currentInspector,
      currentReviewer: formData.currentReviewer,
      preAuthorization: formData.preAuthorization,
      preAuthorizationUser: formData.preAuthorization === 1 ? formData.preAuthorizationUser : "",
      promptReviewer: formData.promptReviewer,
      firstAndSecondTogether: formData.firstAndSecondTogether,
      checkDifferentPerson: formData.checkDifferentPerson
    };

    console.log("保存审核设置参数:", params);

    // 模拟接口调用
    await new Promise((resolve) => setTimeout(resolve, 1000));

    ElMessage.success("保存成功");
    visible.value = false;
    emits("refresh");
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error(error?.message || "保存失败");
  } finally {
    loading.value = false;
  }
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
  // 重置表单
  Object.assign(formData, {
    currentInspector: "",
    currentReviewer: "",
    preAuthorization: 0,
    preAuthorizationUser: "",
    promptReviewer: 0,
    firstAndSecondTogether: 0,
    checkDifferentPerson: 0
  });
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.dialog-content {
  min-height: 300px;
  padding: 20px 0;
}
</style>
