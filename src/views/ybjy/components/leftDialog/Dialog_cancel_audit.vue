<template>
  <el-dialog v-model="visible" title="取消审核" width="520px" :close-on-click-modal="false" @close="handleClose">
    <div class="cancel-audit-body">
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="88px" class="cancel-audit-form">
        <el-form-item label="取消类型" prop="cancelType">
          <el-select v-model="formData.cancelType" placeholder="请选择取消类型" clearable filterable class="w-full">
            <el-option v-for="item in dicts.cancel_review_type || []" :key="item.value" :label="item.name" :value="item.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="取消原因">
          <el-input v-model="formData.cancelReason" type="textarea" :rows="4" placeholder="请输入取消审核原因" maxlength="200" show-word-limit />
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleConfirm">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { nextTick, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { useDicts } from "@/hooks/useDicts";
import { ybjy_left_cancelCheck } from "@/api/server/ybjy/ybjy_left_yb.js";

const props = defineProps({
  groupId: {
    type: [String, Number],
    required: true
  }
});

const emit = defineEmits(["success"]);

const { dicts } = useDicts(["cancel_review_type"]); // 取消审核类型

const visible = ref(false);
const loading = ref(false);
const formRef = ref();
const currentSampleData = ref(null);

const formData = reactive({
  cancelType: "",
  cancelReason: ""
});

const validateCancelType = (_rule, value, callback) => {
  if (value === "" || value === null || value === undefined) {
    callback(new Error("请选择取消类型"));
    return;
  }

  callback();
};

const rules = {
  cancelType: [{ required: true, validator: validateCancelType, trigger: "change" }]
};

const resetForm = () => {
  formData.cancelType = "";
  formData.cancelReason = "";

  nextTick(() => {
    formRef.value?.clearValidate();
  });
};

const normalizeCancelType = (value) => {
  const numberValue = Number(value);
  return Number.isNaN(numberValue) ? value : numberValue;
};

/**
 * 打开取消审核弹窗
 * @param {Object} sampleData - 当前选中的样本数据
 */
const open = (sampleData) => {
  if (!sampleData) {
    ElMessage.warning("请先选择样本");
    return;
  }

  currentSampleData.value = sampleData;
  visible.value = true;
  resetForm();
};

const handleClose = () => {
  visible.value = false;
  currentSampleData.value = null;
  resetForm();
};

const handleConfirm = async () => {
  try {
    await formRef.value?.validate();

    loading.value = true;

    // cancelType 后端字段为 Integer，提交前统一转换为数字。
    const requestData = {
      id: currentSampleData.value.id,
      groupId: props.groupId,
      cancelType: normalizeCancelType(formData.cancelType),
      cancelReason: formData.cancelReason.trim()
    };

    const res = await ybjy_left_cancelCheck(requestData);
    if (res.code === 200) {
      ElMessage.success("取消审核成功");
      visible.value = false;
      emit("success");
    }
  } catch (error) {
  } finally {
    loading.value = false;
  }
};

defineExpose({
  open
});
</script>

<style scoped lang="scss">
.cancel-audit-body {
  display: flex;
  justify-content: center;
  padding: 8px 0 4px;
}

.cancel-audit-form {
  width: min(100%, 420px);
}

.cancel-audit-form :deep(.el-form-item) {
  margin-bottom: 24px;
}

.cancel-audit-form :deep(.el-form-item:last-child) {
  margin-bottom: 0;
}
</style>
