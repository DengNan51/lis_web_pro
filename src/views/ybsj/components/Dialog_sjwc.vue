<!--
 * @Description: 送检完成弹窗
-->
<template>
  <el-dialog v-model="visible" title="送检" width="500px" :close-on-click-modal="false" destroy-on-close>
    <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
      <el-form-item label="送检人" prop="sendUser" required>
        <el-input v-model="form.sendUser" placeholder="请输入送检人" clearable />
      </el-form-item>
      
      <el-form-item label="送检时间" prop="sendTime" required>
        <el-date-picker
          v-model="form.sendTime"
          type="datetime"
          placeholder="选择送检时间"
          value-format="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD HH:mm:ss"
          class="w-full"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="flex justify-end gap-3">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">确认送检</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import dayjs from "dayjs"
const visible = ref(false);
const formRef = ref();
const loading = ref(false);
const selectedIds = ref([]);

const form = reactive({
  sendUser: "",
  sendTime: "",//默认当前时间
});

const rules = {
  sendUser: [{ required: true, message: "请输入送检人", trigger: "blur" }],
  sendTime: [{ required: true, message: "请选择送检时间", trigger: "change" }]
};

const emit = defineEmits(["confirm", "success"]);

// 打开弹窗
const open = (ids) => {
  selectedIds.value = ids || [];
  // 设置默认值
  form.sendUser = "";
  form.sendTime = getCurrentTime();
  visible.value = true;
};

// 获取当前时间
const getCurrentTime = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

// 关闭弹窗
const handleClose = () => {
  visible.value = false;
  formRef.value?.resetFields();
};

// 确认送检
const handleConfirm = async () => {
  try {
    await formRef.value?.validate();
    loading.value = true;
    
    // 触发父组件的确认事件
    emit("confirm", {
      applyIds: selectedIds.value,
      ...form
    });
    
    loading.value = false;
    handleClose();
  } catch (error) {
    console.error("表单验证失败:", error);
  }
};

defineExpose({
  open
});
</script>

<style scoped>
:deep(.el-form-item__label) {
  font-weight: 500;
}
</style>
