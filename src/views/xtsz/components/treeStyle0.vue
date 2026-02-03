<!--
 * @Author: zkp 13548170205@163.com
 * @Date: 2024-06-19 16:25:35
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-24 17:18:53
 * @FilePath: \medicalsystem\src\views\systemSettings\components\tree.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="tree">
    <el-input class="w-[196px]" v-model="filterText" placeholder="请输入" clearable v-if="props.filter" />
    <el-scrollbar height="100%">
      <el-tree
      ref="treeRef"
      default-expand-all
      :data="props.treeData"
      :highlight-current="true"
      :props="defaultProps"
      :node-key="props.nodeKey"
      @node-click="handleNodeClick"
      @check-change="checkChange"
      :show-checkbox="props.showCheckbox"
      :filter-node-method="filterNode"
      style="padding:4px 12px"
    >
      <!-- 自定义节点内容，支持图标显示 -->
      <template #default="{ node, data }">
        <span class="custom-tree-node ml-[12px]" v-if="data.slot">
          <component v-if="data.icon" :is="data.icon" class="node-icon" />
          <span class="node-label">{{ node.label }}</span>
        </span>
      </template>
      </el-tree>
    </el-scrollbar>
  </div>
</template>
<script setup>
import { onMounted, ref, nextTick, watch } from "vue";
import * as ElementPlusIconsVue from '@element-plus/icons-vue';

const props = defineProps({
  treeData: {
    default: [],
    type: Array
  },
  nodeKey: {
    default: null,
    type: String
  },
  showCheckbox: {
    default: false,
    type: Boolean
  },
  filter: {
    default: false,
    type: Boolean
  },
  props: {
    type: Object,
    default: () => ({
      children: "children",
      label: "label"
    })
  }
});
const emits = defineEmits(["onClickNode", "selectionChange", "onCheckChange"]);
const defaultProps = props.props;
const treeRef = ref(null);
const filterText = ref(null);
watch(filterText, (val) => {
  if (!props.filter || !treeRef.value) return;
  treeRef.value.filter(val);
});
const filterNode = (value, data) => {
  if (!value) return true;
  const labelKey = defaultProps.label || 'label';
  return data[labelKey]?.includes(value);
};

//设置选中节点
const setCurrent = (id) => {
  treeRef.value.setCurrentKey(id);
};

const handleNodeClick = (data, node, component) => {
  // 若为父节点（存在子节点），不允许高亮选中，立即清除 current
  // if (Array.isArray(data?.children) && data.children.length > 0) {
  //   nextTick(() => treeRef.value?.setCurrentKey(null));
  //   // 仍然抛出点击事件，便于外部联动（如切换左侧分类）
  //   emits("onClickNode", { data, node, component });
  //   return;
  // }
  // 叶子节点，允许高亮与联动
  emits("onClickNode", { data, node, component });
};
const checkChange = (data, node) => {
  emits("onCheckChange", { data, node });
};
//设置默认选中节点
const setDefaultCheckedLeaf = (arr) => {
  if (props.nodeKey) {
    if (arr) {
      nextTick(() => {
        treeRef.value.setCheckedKeys(arr);
      });
    } else {
      const firstLeafNode = findFirstLeaf(props.treeData);
      if (firstLeafNode && treeRef.value) {
        nextTick(() => {
          treeRef.value.setCurrentKey(firstLeafNode[props.nodeKey]);
          emits("onClickNode", { data: firstLeafNode });
        });
      }
    }
  }
};
// 获取第一个节点
const findFirstLeaf = (nodes) => {
  for (const node of nodes) {
    if (!node.children || node.children.length === 0) {
      return node;
    }
    const found = findFirstLeaf(node.children);
    if (found) {
      return found;
    }
  }
  return null;
};
defineExpose({
  setDefaultCheckedLeaf,
  setCurrent
});
onMounted(() => {
  setDefaultCheckedLeaf();
});
</script>
<style lang="scss" scoped>
.tree {
  height: 100%;
  width: 100%;
  //overflow: auto;
  // border: 1px solid #d7d7d7;

  :deep(.el-tree) {
    background: none;
  }

  // padding: 8px 6px;

  :deep(.el-tree-node__content) {
    display: flex;
    align-items: center;
    min-height: 32px;
    height: auto;
    margin: 3px 3px;
    padding: 0 12px;
    border: 1px solid #e5e6eb;
    border-radius: 10px;
    background: #fff;
    transition: all 0.15s ease-in-out;
  }

  :deep(.el-tree-node__content:hover) {
    background-color: #f5f7ff !important;
    border-color: #d6e4ff;
  }

  :deep(.el-tree--highlight-current .is-current > .el-tree-node__content) {
    background-color: #3562ec !important;
    color: #fff !important;
    border-color: #3562ec !important;
    font-weight: 800 !important;
  }

  :deep(.el-tree-node__label) {
    font-size: 14px;
    word-break: break-all;
    white-space: normal;
    line-height: 1.4;
  }

  /* 将展开图标放在右侧，视觉更接近截图 */
  :deep(.el-tree-node__content) {
    display: flex;
  }
  :deep(.el-tree-node__expand-icon) {
    order: 2;
    margin-left: auto;
    transition: transform 0.2s ease;
  }
  :deep(.is-expanded > .el-tree-node__content .el-tree-node__expand-icon) {
    transform: rotate(90deg);
  }

  :deep(.el-tree > .el-tree-node > .el-tree-node__content > .el-tree-node__label) {
    padding-left: 12px;
    font-weight: 600;
  }
}

/* 展开态整行轻高亮 */
:deep(.el-tree-node__children .is-expanded .el-tree-node__content) {
  color: gray;
}

/* 自定义节点内容样式 */
.custom-tree-node {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
}

.node-icon {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}

/* 当前选中节点的图标颜色 */
:deep(.el-tree--highlight-current .is-current > .el-tree-node__content) .node-icon {
  color: #fff;
}

.node-label {
  flex: 1;
  font-size: 14px;
  word-break: break-all;
  white-space: normal;
  line-height: 1.4;
}
</style>
