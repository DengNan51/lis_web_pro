<template>
  <div class="flex flex-col flex-1 h-[100%]">
    <div class="flex flex-row justify-between items-center">
      <div class="text-sm font-semibold leading-[22px">【超级管理员】菜单权限</div>
      <div class="flex">
        <el-input class="w-[200px] mr-3" placeholder="请输入菜单名称" suffix-icon="Search" v-model="seachValue" clearable />
        <el-button type="primary" @click="handleSaveMenu" :loading="saveLoading">保存</el-button>
      </div>
    </div>

    <div class="flex-1 pt-[12px]" style="overflow: hidden">
      <el-scrollbar>
        <el-tree ref="menuTree" :data="menuTreeData" :props="treeProps" node-key="menuId" show-checkbox :default-expand-all="true" :highlight-current="true" @check-change="handleTreeNodeCheck" :empty-text="emptyText" />
      </el-scrollbar>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from "vue";
import {
  sysMenuTreeList, // 获取菜单树列表
  sysRoleFindMenuListByRoleId, // 根据角色ID获取已选中的菜单
  sysRoleSaveRoleMenu // 保存菜单权限
} from "@/api/server/xtsz/jsqx.js";
import { ElMessage } from "element-plus";
const seachValue = ref("");
// 树组件实例
const menuTree = ref(null);
// 菜单树数据
const menuTreeData = ref([]);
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
const emit = defineEmits(["refresh-role-list"]);

// 获取菜单树数据
const fetchMenuTreeData = async () => {
  try {
    // 构建请求参数
    const requestParams = {};

    // 如果是超管，且父组件传递了机构ID，则添加medinsId参数
    if (props.params.isAdmin && props.params.medinsId) {
      requestParams.medinsId = props.params.medinsId;
    }

    const res = await sysMenuTreeList({ ...requestParams, status: 1 });
    if (res.code === 0) {
      menuTreeData.value = res.data || [];
      menuTreeLoaded.value = true;
      emptyText.value = "暂无菜单数据";

      // 如果有角色ID，设置选中状态
      if (props.params.roleId) {
        await setTreeCheckedKeys();
      }
    } else {
      ElMessage.error("菜单数据加载失败：" + res.message);
      emptyText.value = "菜单加载失败，请重试";
    }
  } catch (error) {
    console.error("获取菜单树失败:", error);
    ElMessage.error("菜单数据加载失败");
    emptyText.value = "菜单加载失败，请重试";
  }
};

// 设置树形组件的选中状态
const setTreeCheckedKeys = async () => {
  if (!props.params.roleId) return;

  try {
    const res = await sysRoleFindMenuListByRoleId(props.params.roleId);
    if (res.code === 0) {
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
    if (!newParams.roleId) {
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

// 保存菜单权限
const handleSaveMenu = async () => {
  if (!props.params.roleId) {
    ElMessage.warning("请先选择角色");
    return;
  }

  try {
    saveLoading.value = true;

    // 获取所有选中的节点（全选节点）
    const checkedNodes = menuTree.value.getCheckedNodes(false, true);
    // 过滤出叶子节点（没有子节点的节点）
    // const leafNodes = checkedNodes.filter(node => !node.children || node.children.length === 0);

    // 提取叶子节点的ID
    // const leafNodeIds = leafNodes.map(node => node.menuId);
    // 如果没有选中任何菜单
    if (checkedNodes?.length === 0) {
      ElMessage.warning("请至少选择一个菜单权限");
      return;
    }

    const params = {
      roleId: props.params.roleId,
      menuIdList: checkedNodes?.map((item) => item?.menuId)
    };

    const res = await sysRoleSaveRoleMenu(params);
    if (res.code === 0) {
      ElMessage.success("保存成功");
      // 通知父组件刷新
      emit("refresh-role-list");
    } else {
      ElMessage.error(res.message || "保存失败");
    }
  } catch (error) {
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
