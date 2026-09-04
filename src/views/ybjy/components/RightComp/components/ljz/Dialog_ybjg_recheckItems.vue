<template>
  <el-dialog v-model="visible" title="选中项目换组复查" width="420px" :close-on-click-modal="false" @closed="handleClose">
    <el-form label-width="80px">
      <el-form-item label="检验组" required>
        <el-select v-model="testGroupId" class="w-full" placeholder="请选择检验组" :loading="groupLoading">
          <el-option v-for="item in groupOptions" :key="item.id" :label="item.tname" :value="item.id" />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleConfirm">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { getCurrentUserCheckGroup } from "@/api/server/ybjy/ybjy_left_yb";
import { ybjy_ty_xmcl_recheckItems } from "@/api/server/ybjy/ybjy_right_ljz";

const emits = defineEmits(["success"]);

const visible = ref(false);
const loading = ref(false);
const groupLoading = ref(false);
const groupOptions = ref([]);
const reportId = ref("");
const itemIds = ref([]);
const testGroupId = ref("");

// 加载当前用户可用的检验组
const loadGroupList = async () => {
  try {
    groupLoading.value = true;
    const res = await getCurrentUserCheckGroup({ status: 1 });
    if (res.code == 200) {
      groupOptions.value = res.data;
      return;
    }
    ElMessage.error(res.message || "获取检验组失败");
  } catch (error) {
    console.error("获取检验组失败:", error);
    ElMessage.error(error?.message || "获取检验组失败");
  } finally {
    groupLoading.value = false;
  }
};

// 打开换组复查弹窗
const open = async (reportIdValue, itemIdsValue) => {
  reportId.value = reportIdValue;
  itemIds.value = itemIdsValue;
  testGroupId.value = "";
  groupOptions.value = [];
  visible.value = true;
  await loadGroupList();
};

// 提交换组复查
const handleConfirm = async () => {
  if (!reportId.value || !itemIds.value.length) {
    ElMessage.warning("项目信息不完整");
    return;
  }

  if (!testGroupId.value) {
    ElMessage.warning("请选择检验组");
    return;
  }

  try {
    loading.value = true;
    const res = await ybjy_ty_xmcl_recheckItems({
      reportId: reportId.value,
      itemIds: itemIds.value,
      testGroupId: testGroupId.value
    });
    if (res.code == 200) {
      ElMessage.success("选中项目换组复查成功");
      visible.value = false;
      emits("success");
      return;
    }
    ElMessage.error(res.message || "选中项目换组复查失败");
  } catch (error) {
    console.error("选中项目换组复查失败:", error);
    ElMessage.error(error?.message || "选中项目换组复查失败");
  } finally {
    loading.value = false;
  }
};

// 关闭弹窗并清理本次数据
const handleClose = () => {
  visible.value = false;
  reportId.value = "";
  itemIds.value = [];
  testGroupId.value = "";
  groupOptions.value = [];
};

defineExpose({
  open
});
</script>

<style scoped lang="scss"></style>
