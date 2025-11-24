<template>
  <div class="flex flex-col flex-1 h-[100%]">
    <div class="flex flex-row justify-between items-center mb-3">
      <div class="text-sm font-semibold leading-[22px">超级管理员】绑定用户</div>
      <div class="flex">
        <el-input class="w-[200px] mr-3" placeholder="请输入用户姓名/工号" suffix-icon="Search" v-model="seachValue" clearable />
      </div>
    </div>
    <div class="flex flex-row">
      <el-button type="primary" @click="handleAddUsers" :disabled="assignedUserTable?.tstatus == 1">新增</el-button>
      <el-button type="info" plain @click="handleBatchCancelAuthorization" :disabled="assignedUserTable?.tstatus == 1 || selection.length == 0">批量解绑</el-button>
    </div>
    <div class="flex-1 pt-[12px] overflow-hedden">
      <el-table :data="assignedUserTable" stripe border height="100%" @selection-change="handleSelectionChange">
        <el-table-column type="selection" align="center" width="40" />
        <el-table-column type="index" align="center" width="40" label="序号" />
        <el-table-column prop="userName" show-overflow-tooltip label="工号" />
        <el-table-column prop="nickName" show-overflow-tooltip label="姓名" />
        <el-table-column prop="nickName" show-overflow-tooltip label="性别" />
        <el-table-column prop="userId" show-overflow-tooltip label="所属机构" />
        <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="所属科室" />
        <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="所属病区" />
        <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="人员类别" />
        <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="职称" />
        <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="职务" />
        <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="角色" />
        <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="手机" />
        <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="邮箱" />
        <el-table-column align="center" label="操作" width="80">
          <template #default="scope">
            <el-button type="primary" size="small" link @click="handleSingleCancelAuthorization(scope.row)" :disabled="scope.row.status == 1">解绑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="60%" :before-close="handleClose">
      <div class="flex flex-col mt-2">
        <div class="flex flex-row flex-1 justify-between items-center mb-5">
          <div class="flex">
            <div class="flex flex-row items-center mr-3">
              <span class="w-[30px] mr-2">科室</span>
              <el-select v-model="search.deptId" size="size" style="width: 240px" placeholder="请选择科室" clearable>
                <el-option v-for="item in select.deptIdOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </div>
            <div class="flex flex-row items-center">
              <span class="w-[60px] mr-2">用户类别</span>
              <el-select v-model="search.deptId" size="size" style="width: 240px" placeholder="请选择用户类别" clearable>
                <el-option v-for="item in select.deptIdOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </div>
          </div>
          <div class="flex flex-row items-center">
            <el-input v-model="search.nickName" placeholder="请输入工号/姓名进行搜索" clearable />
          </div>
        </div>
        <el-table :data="unAssignedUserTable" stripe style="width: 100%" height="100%" highlight-current-row show-overflow-tooltip border @selection-change="handleUnassignedSelectionChange">
          <el-table-column type="selection" align="center" width="40" :selectable="(row) => row.assignStatus == '未授权'" />
          <el-table-column type="index" align="center" label="序号" />
          <el-table-column type="index" align="center" width="40" label="序号" />
          <el-table-column prop="userName" show-overflow-tooltip label="工号" />
          <el-table-column prop="nickName" show-overflow-tooltip label="姓名" />
          <el-table-column prop="nickName" show-overflow-tooltip label="性别" />
          <el-table-column prop="userId" show-overflow-tooltip label="所属机构" />
          <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="所属科室" />
          <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="所属病区" />
          <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="用户类别" />
          <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="职称" />
          <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="职务" />
          <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="角色" />
          <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="手机" />
          <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="邮箱" />
        </el-table>
      </div>
      <template #footer>
        <div class="dialog-footer mt-10">
          <el-button @click="handleClose">取消</el-button>
          <el-button type="primary" @click="handleSave">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from "vue";
import dayjs from "dayjs";
import {
  sysRoleCancelAuth, //取消授权
  sysRoleAssignedUserList, //已分配用户列表
  sysRoleUnassignedUserList, //未分配用户列表
  sysRoleSaveUserRole, //保存分配用户(添加用户弹窗保存)
  sysDeptTreeList //获取科室树列表
} from "@/api/server/xtsz/jsqx.js";
import {
  getRoleBindUsers, //角色绑定用户（批量）
  getRoleUnbindUsers, //角色解绑用户（批量）
  getUsers, //查询角色绑定的用户列表
} from "@/api/server/xtsz/jcsjsz/jsgl.js";
import { ElMessage, ElMessageBox } from "element-plus";

const assignedUserTable = ref([]);
const unAssignedUserTable = ref([]);
const multipleTableRef = ref(); // 表格引用
const selection = ref([]); // 存储选中的行
const selectRow = ref(null); // 当前选中的行
// 存储未分配用户表格的选中项
const unassignedSelection = ref([]);
//处理未分配用户表格的选中变化
const handleUnassignedSelectionChange = (val) => {
  unassignedSelection.value = val; // 正确更新选中项
};

const seachValue = ref('')
const dialogVisible = ref(false);
const dialogTitle = ref("");

const search = ref({
  nickName: "",
  deptId: ""
});

//下拉选项
const select = ref({
  deptIdOptions: [{ label: "", value: "" }]
});

// 接收父组件传递的参数
const props = defineProps({
  params: {
    type: Object,
    required: true
  }
});

// // 监听roleId的变化
// watch(
//   () => props.params.roleId,
//   (newVal) => {
//     console.log(newVal, "111111111111");
//     if (newVal) {
//       getAssignedUserList(props.params);
//     } else {
//       console.log("请选中角色");
//       clearData();
//     }
//   },
//   {
//     immediate: true, deep: true
//   }
// );

// 监听roleId的变化
watch(
  () => props.params,
  (newVal) => {
    if (newVal && newVal.roleId) {
      getAssignedUserList(newVal);
    } else {
      clearData();
    }
  },
  {
    // immediate: true, deep: true
    immediate: false
  }
);

// 清空表格数据
const clearData = () => {
  assignedUserTable.value = [];
  selection.value = [];
  selectRow.value = null;
};

// 处理选中行变化
const handleSelectionChange = (val) => {
  selection.value = val;
  selectRow.value = val.length > 0 ? val[0] : null;
};

const handleClose = (done) => {
  dialogVisible.value = false;
  search.value = {
    nickName: "",
    deptId: ""
  };
};

// 递归转换树形数据为下拉选项
const transformTreeToOptions = (tree) => {
  let options = [];
  tree.forEach((node) => {
    options.push({
      label: node.deptName,
      value: node.deptId
    });
    if (node.children && node.children.length > 0) {
      options = options.concat(transformTreeToOptions(node.children));
    }
  });
  return options;
};

//添加用户
const handleAddUsers = async () => {
  if (!props.params.roleId) {
    ElMessage.warning("请先选择角色");
    return;
  }
  try {
    // 构造参数对象
    const params = {};
    // 只有当medinsId存在时才添加到参数中
    if (props.params.medinsId) {
      params.medinsId = props.params.medinsId;
    }

    const res = await sysDeptTreeList(params);
    if (res.code == 0) {
      // 转换树形数据为下拉选项
      select.value.deptIdOptions = transformTreeToOptions(res.data || []);
      dialogVisible.value = true;
      dialogTitle.value = "新增成员";
      // 打开对话框后加载未分配用户列表
      handleList();
    } else {
      ElMessage.error(res.msg || "科室数据加载失败");
    }
  } catch (error) {
    console.error("获取科室树失败:", error);
    // ElMessage.error("科室数据加载失败");
  }
};

// 获取科室树数据
const fetchDeptTreeData = async () => {
  try {
    const res = await sysDeptTreeList({ medinsId });
    if (res.code == 0) {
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

// 批量取消授权
const handleBatchCancelAuthorization = () => {
  if (selection.value.length == 0) {
    ElMessage.warning("请至少选择一条数据");
    return;
  }

  const userIds = selection.value.map((item) => item.userId);
  executeCancelAuthorization(userIds);
};

// 单行取消授权
const handleSingleCancelAuthorization = (row) => {
  executeCancelAuthorization([row.userId]);
};

// 执行取消授权操作
const executeCancelAuthorization = (userIds) => {
  ElMessageBox.confirm("确定要取消授权吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(() => {
      // const params = {
      //   roleId: props.params.roleId,
      //   userIds: userIds,
      // };
      sysRoleCancelAuth({
        userIdList: userIds,
        roleId: props.params.roleId
      })
        .then((res) => {
          if (res.code == 0) {
            ElMessage.success("取消授权成功");
            getAssignedUserList(props.params);
          } else {
            ElMessage.error(res.msg || "取消授权失败");
          }
        })
        .catch((error) => {
          ElMessage.error("请求失败：" + error.message);
        });
    })
    .catch(() => {
      // 用户点击取消
    });
};

// 获取已分配用户列表
const getAssignedUserList = (params) => {
  // const { roleId, medinsId } = params;
  sysRoleAssignedUserList(params)
    .then((res) => {
      if (res.code == 0) {
        assignedUserTable.value = res.data.map((item) => {
          item.status = item.status == 1 ? "启用" : "停用";
          item.createTime = dayjs(item.createTime).format("YYYY-MM-DD HH:mm:ss");
          item.disbaled = false;
          return item;
        });
      } else {
        ElMessage.error(res.msg || "获取列表失败");
        assignedUserTable.value = [];
      }
    })
    .catch((error) => {
      ElMessage.error("请求失败：" + error.message);
      assignedUserTable.value = [];
    });
};

// 获取未分配用户列表
const handleList = () => {
  // const { roleId, medinsId } = params;
  const params = {
    ...props.params, // 包含roleId和medinsId
    ...search.value // 包含nickName和deptId
  };
  sysRoleUnassignedUserList(params)
    .then((res) => {
      if (res.code == 0) {
        unAssignedUserTable.value = res.data.map((item) => {
          item.status = item.status == 1 ? "启用" : "停用";
          item.assignStatus = item.assignStatus == 0 ? "未授权" : "已授权";
          item.createTime = dayjs(item.createTime).format("YYYY-MM-DD HH:mm:ss");
          return item;
        });
      } else {
        ElMessage.error(res.msg || "获取列表失败");
        assignedUserTable.value = [];
      }
    })
    .catch((error) => {
      ElMessage.error("请求失败：" + error.message);
      assignedUserTable.value = [];
    });
};

// 保存分配的用户
const handleSave = async () => {
  if (unassignedSelection.value.length == 0) {
    ElMessage.warning("请至少选择一个用户");
    return;
  }

  try {
    const userIdList = unassignedSelection.value.map((item) => item.userId);
    const params = {
      roleId: props.params.roleId,
      userIdList: userIdList
    };

    const res = await sysRoleSaveUserRole(params);
    if (res.code == 0) {
      ElMessage.success("成员新增成功");
      dialogVisible.value = false;
      // 刷新已分配用户列表
      getAssignedUserList(props.params);
      // 清空选中状态
      unassignedSelection.value = [];
    } else {
      ElMessage.error(res.msg || "成员新增失败");
    }
  } catch (error) {
    console.error("成员新增失败:", error);
    ElMessage.error("成员新增失败");
  }
};

onMounted(() => {
  getAssignedUserList(props.params);
});
</script>

<style scoped></style>
