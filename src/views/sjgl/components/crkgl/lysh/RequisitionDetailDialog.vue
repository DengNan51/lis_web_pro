<script setup>
import { ref } from "vue";

defineProps({ columns: { type: Array, required: true } });
const visible = ref(false);
const activeRow = ref({});

// 打开选中领用单的详情。
const open = (row) => {
  activeRow.value = row;
  visible.value = true;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="领用单详情" width="800px" append-to-body destroy-on-close>
    <el-descriptions :column="2" border>
      <el-descriptions-item v-for="item in columns.filter((item) => item.prop != 'operation')" :key="item.prop" :label="item.label">
        {{ activeRow[item.prop] }}
      </el-descriptions-item>
    </el-descriptions>
    <template #footer><el-button @click="visible = false">关闭</el-button></template>
  </el-dialog>
</template>
