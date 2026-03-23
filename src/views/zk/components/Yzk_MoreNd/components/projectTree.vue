<template>
  <div class="project-tree">
    <el-tree
      ref="treeRef"
      :data="treeData"
      :props="defaultProps"
      default-expand-all
      node-key="id"
      :expand-on-click-node="false"
      :current-node-key="currentKey"
      highlight-current
      @node-click="handleNodeClick"
    />
  </div>
</template>

<script setup>
import { ref } from "vue";

const props = defineProps({
  treeData: {
    type: Array,
    default: () => []
  },
  currentKey: {
    type: [String, Number],
    default: null
  }
});

const emit = defineEmits(["node-click"]);

const treeRef = ref(null);

const defaultProps = {
  children: "children",
  label: "label"
};

const handleNodeClick = (data, node) => {
  emit("node-click", data, node);
};

// 暴露设置当前选中节点的方法
const setCurrentKey = (key) => {
  treeRef.value?.setCurrentKey(key);
};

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
