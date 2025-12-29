<!--
 * @Description: 失控处理 - 左侧树形组件
-->
<template>
  <div class="h-full flex flex-col overflow-hidden px-3 pb-3">
    <el-tree
      ref="treeRef"
      :data="treeData"
      show-checkbox
      node-key="id"
      :props="defaultProps"
      :default-expanded-keys="defaultExpandedKeys"
      @check="handleCheck"
      class="flex-1 overflow-auto"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";

const treeRef = ref();
const defaultProps = {
  children: "children",
  label: "label"
};

// 默认展开的节点
const defaultExpandedKeys = ref([]);

// Mock 树形数据
const treeData = ref([
  {
    id: "shenghua",
    label: "生化",
    children: [
      { id: "sh_yq1", label: "仪器1", type: "instrument" },
      { id: "sh_yq2", label: "仪器2", type: "instrument" },
      { id: "sh_yq3", label: "仪器3", type: "instrument" }
    ]
  },
  {
    id: "mianyi",
    label: "免疫",
    children: [
      { id: "my_yq1", label: "仪器1", type: "instrument" },
      { id: "my_yq2", label: "仪器2", type: "instrument" },
      { id: "my_yq3", label: "仪器3", type: "instrument" }
    ]
  }
]);

const emits = defineEmits(["check"]);

/**
 * 处理树节点勾选事件
 */
const handleCheck = (data, checked) => {
  // 获取所有选中的节点
  const checkedNodes = treeRef.value.getCheckedNodes();
  // 只获取仪器类型的节点（叶子节点）
  const instrumentNodes = checkedNodes.filter(node => node.type === "instrument");
  emits("check", instrumentNodes);
};

onMounted(() => {
  // 默认展开所有节点
  defaultExpandedKeys.value = treeData.value.map(item => item.id);
});

defineExpose({
  treeRef,
  getCheckedNodes: () => treeRef.value.getCheckedNodes()
});
</script>

<style scoped lang="scss">
:deep(.el-tree) {
  background: transparent;
}
</style>
