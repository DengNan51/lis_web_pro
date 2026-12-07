<!--
 * @Author: zkp 13548170205@163.com
 * @Date: 2024-06-19 16:25:35
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-24 17:09:33
 * @FilePath: \medicalsystem\src\views\systemSettings\components\tree.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="tree">
    <el-input class="w-[196px]" v-model="filterText" placeholder="请输入" clearable v-if="props.filter" />
    <el-scrollbar height="100%">
      <el-tree ref="treeRef" default-expand-all :expand-on-click-node="props.expandOnClickNode" :data="props.treeData" :highlight-current="true" :props="defaultProps" :node-key="props.nodeKey" @node-click="handleNodeClick" @check-change="checkChange" :show-checkbox="props.showCheckbox" :filter-node-method="filterNode" style="padding: 4px 12px">
        <!-- 自定义节点内容，支持图标显示 -->
        <template #default="{ node, data }">
          <span class="custom-tree-node" v-if="data.slot">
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
  expandOnClickNode: {
    default: true,
    type: Boolean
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

// const renderContent = (h, { node, data, store }) => {
//   return h(
//     "span",
//     {
//       style: {
//         display: "flex",
//         alignItems: "center"
//       }
//     },
//     [
//       h("i", {
//         class: "el-icon-folder"
//       }),
//       h("span", node.label)
//     ]
//   );
// };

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
  :deep(.el-tree) {
    background: none;
  }
  background-color: #f9fafb;
  padding: 12px 8px;
}
:deep(.el-tree-node__content) {
  height: 32px;
}
:deep(.el-tree > .el-tree-node > .el-tree-node__content > .el-tree-node__label) {
  // padding-left: 12px;
  font-weight: 600;
  color: #000000e5;
  font-size: 14px;
}
:deep(.el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content) {
  background-color: #b5c7ff !important;
  border-radius: 8px;
}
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
  color: #000000e5;
  font-weight: 600;
}
.node-label {
  flex: 1;
  font-weight: 600;
  color: #000000e5;
  font-size: 14px;
}



// :deep(.el-tree-node__expand-icon){
//  display: none; 
// }
</style>
