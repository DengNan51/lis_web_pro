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
import { ref, onMounted, nextTick, watch } from "vue";
import { skcl_getTreeList } from "@/api/server/zk/Skcl";
const treeRef = ref();
const defaultProps = {
  children: "children",
  label: "name"
};

// 默认展开的节点
const defaultExpandedKeys = ref([]);

// 树形数据
const treeData = ref([]);

const pendingCheckedKeys = ref([]);
const isProgrammaticChecking = ref(false);

const emits = defineEmits(["check"]);

/**
 * 加载树形数据
 */
const loadTreeData = async () => {
  try {
    const res = await skcl_getTreeList();
    if (res && res.data) {
      // 递归处理树形数据，标记仪器节点类型
      const processTreeData = (nodes) => {
        return nodes.map(node => {
          const processed = {
            ...node,
            // type=3 表示质控物（叶子节点），实际应该选择仪器节点（type=2）
            type: node.type === 2 ? 'instrument' : node.type === 3 ? 'qcMaterial' : 'specialty'
          };
          if (node.children && node.children.length > 0) {
            processed.children = processTreeData(node.children);
          }
          return processed;
        });
      };
      
      treeData.value = processTreeData(res.data);
      // 默认展开所有专业节点
      defaultExpandedKeys.value = treeData.value.map(item => item.id);
    }
  } catch (error) {
    console.error("加载树形数据失败:", error);
  }
};

watch(
  () => treeData.value,
  async () => {
    if (!pendingCheckedKeys.value?.length) return;
    if (!treeRef.value) return;
    await nextTick();
    setCheckedKeys(pendingCheckedKeys.value);
    pendingCheckedKeys.value = [];
  },
  { deep: true }
);

/**
 * 处理树节点勾选事件
 */
const handleCheck = (data, checked) => {
  if (isProgrammaticChecking.value) return;
  // 获取所有选中的节点
  const checkedNodes = treeRef.value.getCheckedNodes();
  // 只获取质控物类型的节点（type=3，叶子节点）
  const qcMaterialNodes = checkedNodes.filter(node => node.type === "qcMaterial");
  emits("check", qcMaterialNodes);
};

const setCheckedKeys = async (keys = []) => {
  if (!treeRef.value) {
    pendingCheckedKeys.value = Array.isArray(keys) ? keys : [];
    return;
  }

  isProgrammaticChecking.value = true;
  treeRef.value.setCheckedKeys(Array.isArray(keys) ? keys : [], false);
  await nextTick();
  isProgrammaticChecking.value = false;
};

onMounted(() => {
  loadTreeData();
});

defineExpose({
  treeRef,
  getCheckedNodes: () => treeRef.value.getCheckedNodes(),
  setCheckedKeys
});
</script>

<style scoped lang="scss">
:deep(.el-tree) {
  background: transparent;
}
</style>
