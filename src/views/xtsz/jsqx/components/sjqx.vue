<template>
  <div class="flex flex-col flex-1 h-[100%]">
    <div class="flex flex-row">
      <el-button type="primary" @click="handleSaveScope" :loading="saveLoading">保存</el-button>
    </div>

    <div class="flex items-center pt-[12px]">
      <span class="mr-4">权限范围</span>
      <el-select ref="scopeSelect" v-model="qxfw" style="width: 240px" placeholder="请选择数据范围" @change="handleScopeChange"
        @focus="handleScopeFocus">
        <el-option v-for="item in dataScopeOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </div>
    <div v-show="qxfw === '5'" class="pt-[10px]">
      <el-scrollbar>
        <el-tree ref="deptTree" :data="deptTreeData" :props="treeProps" node-key="deptId" show-checkbox
          :default-expand-all="true" :highlight-current="true" @check-change="handleTreeNodeCheck"
          empty-text="正在加载科室数据..." />
      </el-scrollbar>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick, computed } from "vue";
import {
  sysRoleSaveRoleDept, //保存数据权限
  sysDeptTreeList, //获取科室树列表
  sysRoleFindDeptListByRoleId, //科室树选中状态
} from "@/api/server/xtsz/jsqx.js";
import { ElMessage } from "element-plus";

const qxfw = ref("");
const defaultCheckedKeys = ref([]); // 初始选中的节点
const scopeSelect = ref(null); // 添加select的ref

// 节点选中状态变化处理
const handleTreeNodeCheck = (val, state) => {
  console.log(val, defaultCheckedKeys.value, state);
  if (state) {
    defaultCheckedKeys.value = [...defaultCheckedKeys.value, val.deptId];
  } else {
    defaultCheckedKeys.value = defaultCheckedKeys.value.filter(
      (item) => item !== val.deptId
    );
  }
};
// 接收父组件传递的参数
const props = defineProps({
  params: {
    type: Object,
    required: true,
  },
});
// 接收父组件传递方法刷新表格
const emit = defineEmits(["refresh-role-list"]);

const { roleId, medinsId, dataScope } = props.params;
// 单独计算roleId
const currentRoleId = computed(() => props.params.roleId);
// 监听medinsId
watch(
  () => props.params,
  async (newVal) => {
    console.log("medinsIdsjqx", newVal.medinsId);
    if (newVal) {
      // 优先使用父组件传递的 dataScope 值
      if (newVal.dataScope) {
        qxfw.value = newVal.dataScope;
      }
      // 如果 dataScope 为空，则根据 medinsId 设置默认值
      else if (newVal.medinsId !== undefined) {
        qxfw.value = newVal.medinsId ? "4" : "1";
      }

      // 如果权限范围是自定义且角色ID存在，则加载树数据
      if (qxfw.value === "5" && newVal.roleId) {
        await nextTick();
        await fetchDeptTreeData();
      }
    } else {
      console.log("请选中角色");
    }
  },
  {
    immediate: true,
    deep: true
    // immediate: true,
  }
);

// // 监听角色ID变化
// watch(currentRoleId, (newVal) => {
//   if (newVal && qxfw.value === "5") {
//     setTreeCheckedKeys();
//   }
// });

// // 监听权限范围变化
// watch(qxfw, (newVal) => {
//   if (newVal === "5") {
//     setTreeCheckedKeys();
//   }
// });

// 数据权限选项
const dataScopeOptions = ref([
  { label: "仅本人数据权限", value: "1" },
  { label: "本科室组织数据权限", value: "2" },
  { label: "本科室组织及以下数据权限", value: "3" },
  { label: "全部数据权限", value: "4" },
  { label: "自定义", value: "5" },
]);

const saveLoading = ref(false); // 保存按钮加载状态
const deptTreeData = ref([]); // 科室树数据
const deptTree = ref(null); // 树组件实例

// 树形结构配置
const treeProps = ref({
  children: "children",
  label: "deptName",
});

// 处理权限范围变化
const handleScopeChange = (value) => {
  // 当选择自定义时加载科室树数据
  if (value === "5") {
    // 如果已有树数据，直接设置选中状态
    if (deptTreeData.value.length > 0) {
      setTreeCheckedKeys();
    } else {
      fetchDeptTreeData();
    }
  }
};

// 点击下拉框时验证角色是否已选择
const handleScopeFocus = () => {
  if (!props.params.roleId) {
    nextTick(() => {
      if (scopeSelect.value) {
        scopeSelect.value.blur();
      }
    });
    ElMessage.warning("请先选择角色");
  }
};

// 获取科室树数据
const fetchDeptTreeData = async () => {
  try {
    const res = await sysDeptTreeList({ medinsId:medinsId,status:1 });
    if (res.code === 0) {
      deptTreeData.value = res.data || [];
      // 树数据加载完成后设置选中状态
      setTreeCheckedKeys();
    } else {
      ElMessage.error("科室数据加载失败：" + res.message);
    }
  } catch (error) {
    console.error("获取科室树失败:", error);
    ElMessage.error("科室数据加载失败");
  }
};

// 获取默认选中的科室节点
const fetchDefaultCheckedKeys = async () => {
  if (!currentRoleId.value) return;
  try {
    const res = await sysRoleFindDeptListByRoleId(currentRoleId.value);
    console.log("res---", res);

    if (res.code === 0) {
      const checkedIds = Array.isArray(res.data) ? res.data : [];
      // 设置树组件选中状态
      nextTick(() => {
        const treeInstance = deptTree.value;
        if (treeInstance && typeof treeInstance.setCheckedKeys === "function") {
          // 清空历史选中并设置新选中项
          treeInstance.setCheckedKeys([]);
          treeInstance.setCheckedKeys(checkedIds);
        }
      });
    } else {
      ElMessage.error("获取科室选中状态失败：" + res.message);
    }
  } catch (error) {
    console.error("获取科室选中状态失败:", error);
  }
};

// 封装设置树选中状态的方法
const setTreeCheckedKeys = () => {
  if (currentRoleId.value && qxfw.value === "5") {
    // 如果树数据已加载，直接设置选中
    if (deptTreeData.value && deptTreeData.value.length > 0) {
      fetchDefaultCheckedKeys();
    }
    // 如果树数据未加载，先加载树数据
    else {
      fetchDeptTreeData();
    }
  }
};

// 保存数据权限
const handleSaveScope = async () => {
  if (!qxfw.value) {
    ElMessage.warning("请选择数据范围");
    return;
  }
  try {
    saveLoading.value = true;
    const params = {
      dataScope: qxfw.value,
      roleId: props.params.roleId,
      deptIdList: null,
    };
    // 如果是自定义范围，添加选中的科室ID
    if (qxfw.value === "5") {
      // 检查树组件是否已加载
      if (!deptTree.value) {
        ElMessage.warning("科室数据未加载，请稍后再试");
        return;
      }

      // 获取所有选中的节点对象
      const checkedNodes = deptTree.value.getCheckedNodes();

      // 过滤出叶子节点（没有子节点的节点）
      const leafNodes = checkedNodes.filter(
        (node) => !node.children || node.children.length === 0
      );

      // 只收集叶子节点的ID
      const leafKeys = leafNodes.map((node) => node.deptId);

      // 添加空检查
      if (leafKeys.length === 0) {
        ElMessage.warning("当选择自定义权限时，请至少选择一个科室");
        return;
      }

      params.deptIdList = leafKeys;
    }

    const res = await sysRoleSaveRoleDept(params);
    if (res.code === 0) {
      ElMessage.success("保存成功");
      // 触发父组件刷新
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
onMounted(() => { });
</script>

<style scoped></style>
