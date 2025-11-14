<!--
 * @Author: zkp 13548170205@163.com
 * @Date: 2024-06-19 16:25:35
 * @LastEditors: @tangby 447765893@qq.com
 * @LastEditTime: 2024-07-12 15:31:33
 * @FilePath: \medicalsystem\src\views\systemSettings\components\tree.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="tree">
    <el-input class="w-[196px]" v-model="filterText" placeholder="请输入" clearable v-if="props.filter"/>
    <el-tree
        ref="treeRef"
        default-expand-all
        :data="props.treeData"
        style="height: 100%; overflow: auto"
        :highlight-current="true"
        :props="defaultProps"
        :node-key="props.nodeKey"
        @node-click="handleNodeClick"
        @check-change="checkChange"
        :show-checkbox="props.showCheckbox"
        :filter-node-method="filterNode"
    >
        

      <!-- 自定义节点内容预防内容显示不完全 -->
<!--      <template #default="{ node, data }">-->
<!--        <el-tooltip-->
<!--            class="item"-->
<!--            effect="dark"-->
<!--            :content="data.label"-->
<!--            placement="top-start"-->
<!--            >-->
<!--          <span class="node-label">{{ data.label }}</span>-->
<!--        </el-tooltip>-->
<!--      </template>-->
    </el-tree>
  </div>
</template>
<script setup>
import {onMounted, ref, nextTick} from "vue";

const props = defineProps({
  treeData: {
    default: [],
    type: Array,
  },
  nodeKey: {
    default: null,
    type: String,
  },
  showCheckbox: {
    default: false,
    type: Boolean,
  },
  filter: {
    default: false,
    type: Boolean,
  },
});
const emits = defineEmits(["onClickNode", "selectionChange", "onCheckChange"]);
const defaultProps = {
  children: "children",
  label: "label",
};
const treeRef = ref(null);
const filterText = ref(null)
watch(
  () => filterText,
  (val) => {
    if(!props.filter)return
    treeRef.value.filter(val.value)
  },
  {
    deep: true
  }
)
const filterNode = (value, data) => {
  if (!value) return true
  return data.label.includes(value)
}

//设置选中节点
const setCurrent = (id)=>{
  treeRef.value.setCurrentKey(id);
}

const handleNodeClick = (data, node, component) => {
  emits("onClickNode", {data, node, component});
};
const checkChange = (data, node) => {
  emits("onCheckChange", {data, node});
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
          emits("onClickNode", {data: firstLeafNode});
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
  setCurrent,
});
onMounted(() => {
  setDefaultCheckedLeaf();
});
</script>
<style lang="scss">
.tree {
  height: 100%;
  width: 100%;
  //overflow: auto;
  // border: 1px solid #d7d7d7;

  .el-tree {
    background: none;
  }

  // .active-node-bg {
  //   background: #D7E0FB !important;
  // }
  .el-tree .is-current > .el-tree-node__content {
    background-color: #d7e0fb !important;
    border-radius: 4px;
  }

  .el-tree-node__content:hover {
    background-color: #d7e0fb !important;
    border-radius: 4px;
  }
}
</style>
