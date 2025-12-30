<template>
  <div class="project-tree">
    <el-tree
      :data="treeData"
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

const emit = defineEmits(["node-click"]);

const defaultProps = {
  children: "children",
  label: "label"
};

// 假数据
const treeData = ref([
  {
    id: 1,
    label: "生化",
    children: [
      {
        id: 11,
        label: "仪器1",
        children: [
          { id: 111, label: "项目1" },
          { id: 112, label: "项目2" }
        ]
      },
      {
        id: 12,
        label: "仪器2",
        children: [
          { id: 121, label: "项目1" },
          { id: 122, label: "项目2" }
        ]
      }
    ]
  },
  {
    id: 2,
    label: "免疫",
    children: [
      {
        id: 21,
        label: "仪器1",
        children: [
          { id: 211, label: "项目1" },
          { id: 212, label: "项目2" }
        ]
      }
    ]
  },
  {
    id: 3,
    label: "血常规",
    children: [
      {
        id: 31,
        label: "仪器1",
        children: [
          { id: 311, label: "项目1" },
          { id: 312, label: "项目2" },
          { id: 313, label: "项目3" }
        ]
      }
    ]
  }
]);

const handleNodeClick = (data, node) => {
  emit("node-click", data, node);
};
</script>

<style lang="scss" scoped>
.project-tree {
  flex: 1;
  overflow: auto;
  padding: 0 8px 8px;
}
</style>
