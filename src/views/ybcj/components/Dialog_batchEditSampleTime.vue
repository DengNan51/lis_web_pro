<template>
  <el-dialog v-model="visible" title="批量编辑采样时间" width="460px" :close-on-click-modal="false" destroy-on-close>
    <div class="text-sm text-gray-600 mb-4">
      已选择 {{ selectedRows.length }} 条样本，将统一修改采样时间。
    </div>
    <el-form label-width="100px">
      <el-form-item label="采样时间" required>
        <el-date-picker
          v-model="sampleTime"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD HH:mm:ss"
          placeholder="请选择采样时间"
          class="!w-full"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="flex justify-end gap-3">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleConfirm">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import dayjs from "dayjs";
import { ElMessage } from "element-plus";
import { ybcj_batchUpdateSampleTime } from "@/api/server/ybcj/ybcj.js";

const emit = defineEmits(["success"]);
const visible = ref(false);
const selectedRows = ref([]);
const sampleTime = ref("");
const loading = ref(false);

// 打开弹窗时带入当前选中样本的采样时间
const open = (rows = []) => {
  selectedRows.value = rows;
  sampleTime.value = rows[0]?.sampleTime || dayjs().format("YYYY-MM-DD HH:mm:ss");
  visible.value = true;
};

const handleClose = () => {
  if (loading.value) return;
  visible.value = false;
};

// 在弹窗内完成批量修改，成功后通知页面刷新列表
const handleConfirm = async () => {
  if (!sampleTime.value) {
    ElMessage.warning("请选择采样时间");
    return;
  }

  loading.value = true;
  try {
    await ybcj_batchUpdateSampleTime({
      ids: selectedRows.value.map((row) => row.id),
      sampleTime: sampleTime.value
    });
    ElMessage.success("采样时间保存成功");
    visible.value = false;
    emit("success");
  } catch (error) {
    console.error("保存采样时间失败:", error);
  } finally {
    loading.value = false;
  }
};

defineExpose({
  open
});
</script>
