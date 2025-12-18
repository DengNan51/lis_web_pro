<!--
 * @Description: 打包弹框
-->
<template>
  <el-dialog v-model="dialogVisible" title="打包" width="80%" :close-on-click-modal="false" @close="handleClose">
    <el-tabs v-model="activeTab">
      <!-- 打包 Tab -->
      <el-tab-pane label="打包" name="pack">
        <Db_pack ref="packRef" @success="handlePackSuccess" @cancel="handleCancel" />
      </el-tab-pane>

      <!-- 包裹列表 Tab -->
      <el-tab-pane label="包裹列表" name="list">
        <Db_list ref="listRef" @close="handleCancel" />
      </el-tab-pane>
    </el-tabs>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import Db_pack from "./Db_pack.vue";
import Db_list from "./Db_list.vue";

const emits = defineEmits(["refresh"]);

const dialogVisible = ref(false);
const activeTab = ref("pack");
const packRef = ref();
const listRef = ref();

// 打开弹框
const open = (selectedRows = []) => {
  dialogVisible.value = true;
  activeTab.value = "pack";
  
  // 初始化打包组件
  setTimeout(() => {
    packRef.value?.init(selectedRows);
  }, 100);
};

// 打包成功
const handlePackSuccess = () => {
  emits("refresh");
  // 打包成功后关闭弹框
  dialogVisible.value = false;
};

// 取消/关闭
const handleCancel = () => {
  dialogVisible.value = false;
};

// 关闭弹框时重置状态
const handleClose = () => {
  packRef.value?.reset();
  listRef.value?.reset();
};

defineExpose({ open });
</script>

<style scoped></style>
