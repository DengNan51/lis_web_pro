<template>
  <div class="flex flex-col flex-1 h-[100%]">
    <div class="flex flex-row justify-between items-center">
      <div class="text-sm font-semibold leading-[22px]">【超级管理员】菜单权限</div>
      <div class="flex">
        <el-input class="w-[200px] mr-3" placeholder="请输入菜单名称" suffix-icon="Search" v-model="searchValue" clearable @input="handleSearch" />
        <el-button type="primary" @click="handleSaveMenu" :loading="saveLoading">保存</el-button>
      </div>
    </div>

    <div class="flex-1 pt-[12px]" style="overflow: hidden">
      <el-scrollbar>
        <el-tree 
          ref="menuTree" 
          :data="filteredMenuTreeData" 
          :props="treeProps" 
          node-key="id" 
          show-checkbox 
          :default-expand-all="true" 
          :highlight-current="true" 
          @check-change="handleTreeNodeCheck" 
          :empty-text="emptyText" 
        />
      </el-scrollbar>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, computed } from "vue";
import {
  getMenuListByRoleId, //根据角色ID查询菜单
  getRoleUpdateMenus //更新角色菜单关联（保存）
} from "@/api/server/xtsz/jcsjsz/jsgl.js";
import {
  getMenuTree //查询菜单树
} from "@/api/server/xtsz/jcsjsz/yhgl.js";
import { ElMessage } from "element-plus";
const searchValue = ref("");
// 树组件实例
const menuTree = ref(null);
// 菜单树原始数据
const menuTreeRawData = ref([]);
// 过滤后的菜单树数据
const filteredMenuTreeData = ref([]);
// 默认选中的菜单ID
const defaultCheckedKeys = ref([]);
// 保存按钮加载状态
const saveLoading = ref(false);
// 菜单树是否已加载
const menuTreeLoaded = ref(false);
// 空数据提示文本
const emptyText = ref("正在加载菜单数据...");

// 树形结构配置
const treeProps = ref({
  children: "children",
  label: "menuName"
});

// 接收父组件传递的参数
const props = defineProps({
  params: {
    type: Object,
    required: true
  }
});

// 定义事件用于通知父组件
const emit = defineEmits(["refreshRoleList"]);

// 深度搜索菜单树
const searchMenuTree = (nodes, keyword) => {
  if (!keyword) return nodes;
  
  const result = [];
  
  nodes.forEach(node => {
    // 克隆节点，避免修改原始数据
    const newNode = { ...node };
    
    // 如果当前节点匹配关键字
    const isMatch = newNode.menuName && newNode.menuName.includes(keyword);
    
    // 如果有子节点，递归搜索
    if (newNode.children && newNode.children.length > 0) {
      const filteredChildren = searchMenuTree(newNode.children, keyword);
      
      // 如果子节点有匹配的，或者当前节点匹配，则保留该节点
      if (filteredChildren.length > 0 || isMatch) {
        newNode.children = filteredChildren;
        result.push(newNode);
      }
    } else {
      // 如果是叶子节点且匹配，则保留
      if (isMatch) {
        result.push(newNode);
      }
    }
  });
  
  return result;
};

// 处理搜索
const handleSearch = () => {
  if (!searchValue.value.trim()) {
    // 如果搜索框为空，显示完整树
    filteredMenuTreeData.value = [...menuTreeRawData.value];
  } else {
    // 执行本地搜索
    filteredMenuTreeData.value = searchMenuTree(menuTreeRawData.value, searchValue.value.trim());
  }
};

// 获取菜单树数据
const fetchMenuTreeData = async () => {
  try {
    getMenuTree({}).then((res) => {
      if (res.code == 200) {
        menuTreeRawData.value = res.data || [];
        // 初始化时显示完整数据
        filteredMenuTreeData.value = [...menuTreeRawData.value];
        menuTreeLoaded.value = true;
        emptyText.value = "暂无菜单数据";

        // 如果有角色ID，设置选中状态
        if (props.params.id) {
          setTreeCheckedKeys();
        }
      } else {
        ElMessage.error("菜单数据加载失败：" + res.message);
        emptyText.value = "菜单加载失败，请重试";
      }
    });
  } catch (error) {
    console.error("获取菜单树失败:", error);
    ElMessage.error("菜单数据加载失败");
    emptyText.value = "菜单加载失败，请重试";
  }
};

// 设置树形组件的选中状态
const setTreeCheckedKeys = async () => {
  if (!props.params.id) return;

  try {
    getMenuListByRoleId({ id: props.params.id }).then((res) => {
      if (res.code == 200) {
        const checkedIds = Array.isArray(res.data) ? res.data : [];
        defaultCheckedKeys.value = checkedIds;

        // 设置树组件选中状态
        nextTick(() => {
          if (menuTree.value) {
            menuTree.value.setCheckedKeys(checkedIds);
          }
        });
      } else {
        ElMessage.error("获取菜单选中状态失败：" + res.message);
      }
    });
  } catch (error) {
    console.error("获取菜单选中状态失败:", error);
  }
};

// 清除树形组件的选中状态
const clearTreeCheckedKeys = () => {
  defaultCheckedKeys.value = [];
  nextTick(() => {
    if (menuTree.value) {
      menuTree.value.setCheckedKeys([]);
    }
  });
};

// 监听params变化
watch(
  () => props.params,
  (newParams) => {
    if (!newParams.id) {
      // 没有角色ID时加载完整菜单树（不设置选中状态）
      if (!menuTreeLoaded.value) {
        fetchMenuTreeData();
      } else {
        // 如果菜单树已加载，清除选中状态
        clearTreeCheckedKeys();
      }
    } else {
      // 有角色ID时
      if (menuTreeLoaded.value) {
        // 如果菜单树已加载，直接设置选中状态
        setTreeCheckedKeys();
      } else {
        // 否则重新加载菜单树（加载时会自动设置选中状态）
        fetchMenuTreeData();
      }
    }
  },
  { immediate: true, deep: true }
);

// 检查节点是否为叶子节点（子节点）
const isLeafNode = (node) => {
  return !node.children || node.children.length === 0;
};

// 获取所有选中的叶子节点（只包含子节点）
const getCheckedLeafNodes = () => {
  if (!menuTree.value) return [];
  
  // 获取所有选中的节点（全选节点）
  const allCheckedNodes = menuTree.value.getCheckedNodes(false, true);
  
  // 过滤出叶子节点（子节点）
  const leafNodes = allCheckedNodes.filter(node => isLeafNode(node));
  
  return leafNodes;
};

// 保存菜单权限 - 只传递选中的子节点
const handleSaveMenu = async () => {
  if (!props.params.id) {
    ElMessage.warning("请先选择角色");
    return;
  }

  try {
    saveLoading.value = true;

    // 获取所有选中的叶子节点（只包含子节点）
    const checkedLeafNodes = getCheckedLeafNodes();
    const params = {
      roleId: props.params.id,
      menuIds: checkedLeafNodes.map((item) => item?.id)
    };
    
    console.log('保存的叶子节点菜单:', checkedLeafNodes);
    console.log('保存的菜单ID:', params.menuIds);
     
    getRoleUpdateMenus(params).then((res) => {
      if (res.code == 200) {
        ElMessage.success("保存成功");
        // 通知父组件刷新
        emit("refreshRoleList");
      } else {
        ElMessage.error(res.message || "保存失败");
      }
    })  
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error("保存失败，请重试");
  } finally {
    saveLoading.value = false;
  }
};

// 节点选中状态变化处理
const handleTreeNodeCheck = (val, state) => {
  if (state) {
    defaultCheckedKeys.value = [...defaultCheckedKeys.value, val.deptId];
  } else {
    defaultCheckedKeys.value = defaultCheckedKeys.value.filter((item) => item !== val.deptId);
  }
};
defineExpose({ setTreeCheckedKeys });

</script>

<style scoped>
.scrollbar-demo-item {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 50px;
  margin: 10px;
  text-align: center;
  border-radius: 4px;
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
}
</style>