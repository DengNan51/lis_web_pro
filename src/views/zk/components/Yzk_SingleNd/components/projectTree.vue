<template>
  <div class="project-tree">
    <el-tree
      ref="treeRef"
      :data="props.treeData"
      :props="defaultProps"
      default-expand-all
      node-key="id"
      highlight-current
      @node-click="handleNodeClick"
    />
  </div>
</template>

<script setup>
import { ref } from "vue";

const treeRef = ref(null);

const props = defineProps({
  treeData: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(["node-click"]);

const defaultProps = {
  children: "children",
  label: "label"
};

const handleNodeClick = (data, node) => {
  emit("node-click", data, node);
};

// 设置当前选中节点
const setCurrentKey = (key) => {
  treeRef.value?.setCurrentKey(key);
};

// 暴露方法给父组件
defineExpose({
  setCurrentKey
});
</script>

<style lang="scss" scoped>
.project-tree {
  flex: 1;
  overflow: auto;
  padding: 0 8px 8px;
}
</style>
