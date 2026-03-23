<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-22 16:12:31
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-23 13:51:33
 * @FilePath: \lis_web\src\components\DictImport\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <el-dialog
    v-model="visible"
    :title="modelName"
    width="520px"
    :close-on-click-modal="false"
    @closed="handleClose"
    align-center
    destroy-on-close
  >
    <div class="dict-import-container">
      <el-upload
        ref="uploadRef"
        class="upload-area"
        drag
        action="#"
        :auto-upload="false"
        :show-file-list="false"
        :on-change="handleFileChange"
        :before-upload="beforeUpload"
        accept=".xlsx,.xls"
      >
        <div class="upload-content">
          <HisButton text="上传文件" plain color="black" />
          <div class="upload-tip">请上传excel，大小在60MB以内</div>
        </div>
        <template #tip>
          <div v-if="selectedFile" class="selected-file">
            <span class="file-name">{{ selectedFile.name }}</span>
            <el-icon class="remove-icon" @click.stop="handleRemoveFile">
              <Close />
            </el-icon>
          </div>
        </template>
      </el-upload>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <HisButton text="取消" plain @click="handleClose" />
        <HisButton
          text="导入"
          type="primary"
          :plain="false"
          :disabled="!selectedFile"
          :loading="isImporting"
          @click="handleImport"
        />
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { Close } from "@element-plus/icons-vue";
import HisButton from "@/components/hisButton/index.vue";

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  modelName: {
    type: String,
    default: "医保字典导入",
  },
});

const emit = defineEmits(["update:modelValue", "import"]);

// 弹窗显示状态
const visible = ref(props.modelValue);

// 监听props变化
watch(
  () => props.modelValue,
  (val) => {
    visible.value = val;
  }
);

// 监听visible变化
watch(
  () => visible.value,
  (val) => {
    emit("update:modelValue", val);
  }
);

// 上传相关
const uploadRef = ref(null);
const selectedFile = ref(null);
const isImporting = ref(false);

// 文件大小限制（60MB）
const FILE_SIZE_LIMIT = 60 * 1024 * 1024;

// 文件上传前校验
const beforeUpload = (file) => {
  // 校验文件类型
  const isExcel = [
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ].includes(file.type);

  if (!isExcel) {
    ElMessage.error("只能上传Excel文件！");
    return false;
  }

  // 校验文件大小
  if (file.size > FILE_SIZE_LIMIT) {
    ElMessage.error({
      message: `文件大小不能超过${FILE_SIZE_LIMIT / 1024 / 1024}MB！`,
      duration: 3000,
    });
    return false;
  }

  return true;
};

// 文件变化处理
const handleFileChange = (file) => {
  if (file && beforeUpload(file.raw)) {
    selectedFile.value = file.raw;
  } else {
    // 清除选择的文件
    handleRemoveFile();
  }
};

// 移除文件
const handleRemoveFile = () => {
  selectedFile.value = null;
  uploadRef.value?.clearFiles();
};

// 处理导入
const handleImport = async () => {
  if (!selectedFile.value) {
    ElMessage.warning("请先选择要导入的文件");
    return;
  }

  try {
    isImporting.value = true;
    // 触发导入事件，将文件传递给父组件
    emit("import", selectedFile.value);
    handleClose();
  } catch (error) {
    console.error("导入处理出错：", error);
    // ElMessage.error("导入处理失败，请重试");
  } finally {
    isImporting.value = false;
  }
};

// 处理关闭
const handleClose = () => {
  visible.value = false;
  handleRemoveFile();
};
</script>

<style lang="scss" scoped>
.dict-import-container {
  position: relative;

  .upload-area {
    :deep(.el-upload) {
      width: 100%;
    }

    :deep(.el-upload-dragger) {
      width: 100%;
      height: 180px;
      background-color: #f5f7fa;
      border: 1px dashed #dcdfe6;
      display: flex;
      align-items: center;
      justify-content: center;

      &:hover {
        border-color: var(--el-color-primary);
      }
    }
  }

  .upload-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;

    .upload-tip {
      font-size: 12px;
      color: #909399;
    }
  }

  .selected-file {
    margin-top: 8px;
    padding: 4px 12px;
    background-color: #f5f7fa;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: space-between;

    .file-name {
      font-size: 14px;
      color: #606266;
    }

    .remove-icon {
      cursor: pointer;
      color: #909399;
      font-size: 16px;

      &:hover {
        color: var(--el-color-primary);
      }
    }
  }
}

:deep(.el-dialog__body) {
  padding: 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
