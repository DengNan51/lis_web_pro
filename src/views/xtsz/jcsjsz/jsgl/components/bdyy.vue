<template>
  <div class="flex flex-col flex-1 h-[100%]">
    <div class="flex flex-row justify-between items-center mb-3">
      <div class="text-sm font-semibold leading-[22px">超级管理员】绑定用户</div>
      <div class="flex">
        <el-input class="w-[200px] mr-3" placeholder="请输入用户姓名/工号" suffix-icon="Search" v-model="keyWord" clearable />
      </div>
    </div>
    <div class="flex flex-row">
      <el-button type="primary" @click="handleList" :disabled="assignedUserTable?.tstatus == 1">新增</el-button>
      <el-button type="info" plain @click="handleBatchCancelAuthorization" :disabled="assignedUserTable?.tstatus == 1 || selection.length == 0">批量解绑</el-button>
    </div>
    <div class="flex-1 pt-[12px] overflow-hedden">
      <el-table :data="assignedUserTable" stripe border height="100%" @selection-change="handleSelectionChange">
        <el-table-column type="selection" align="center" width="40" />
        <el-table-column type="index" align="center" width="40" label="序号" />
        <el-table-column prop="employeeCode" show-overflow-tooltip label="工号" />
        <el-table-column prop="name" show-overflow-tooltip label="姓名" />
        <el-table-column prop="gender" show-overflow-tooltip label="性别" />
        <el-table-column prop="orgName" show-overflow-tooltip label="所属机构" />
        <el-table-column prop="deptName" show-overflow-tooltip min-width="130px" label="所属科室" />
        <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="所属病区" />
        <el-table-column prop="medicalCategory" show-overflow-tooltip min-width="130px" label="人员类别" />
        <el-table-column prop="professionalTitle" show-overflow-tooltip min-width="130px" label="职称" />
        <el-table-column prop="position" show-overflow-tooltip min-width="130px" label="职务" />
        <el-table-column prop="roleNames" show-overflow-tooltip min-width="130px" label="角色" />
        <el-table-column prop="phone" show-overflow-tooltip min-width="130px" label="手机" />
        <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="邮箱" />
        <el-table-column align="center" label="操作" width="80">
          <template #default="scope">
            <el-button type="primary" size="small" link @click="handleSingleCancelAuthorization(scope.row)" :disabled="scope.row.status == 1">解绑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-dialog v-model="dialogVisible" title="新增成员" width="60%" :before-close="handleClose">
      <div class="flex flex-col mt-2">
        <div class="flex flex-row flex-1 justify-between items-center mb-5">
          <div class="flex">
            <div class="flex flex-row items-center mr-3">
              <span class="w-[30px] mr-2">科室</span>
              <el-select v-model="search.deptId" size="size" style="width: 240px" placeholder="请选择科室" clearable>
                <el-option v-for="(item,index) in dicts.dept" :key="index" :label="item.name" :value="item.id" />
              </el-select>
            </div>
            <div class="flex flex-row items-center">
              <span class="w-[60px] mr-2">用户类别</span>
              <el-select v-model="search.medicalCategory" size="size" style="width: 240px" placeholder="请选择用户类别" clearable>
                <el-option v-for="item in select.deptIdOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </div>
          </div>
          <div class="flex flex-row items-center">
            <el-input v-model="search.keyWord" placeholder="请输入工号/姓名进行搜索" clearable />
          </div>
        </div>
        <el-table :data="unAssignedUserTable" stripe style="width: 100%" height="100%" highlight-current-row show-overflow-tooltip border @selection-change="handleUnassignedSelectionChange">
          <el-table-column type="selection" align="center" width="40" :selectable="(row) => row.assignStatus == '未解绑'" />
          <el-table-column type="index" align="center" label="序号" />
          <el-table-column type="index" align="center" width="40" label="序号" />
          <el-table-column prop="username" show-overflow-tooltip label="工号" />
          <el-table-column prop="name" show-overflow-tooltip label="姓名" />
          <el-table-column prop="gender" show-overflow-tooltip label="性别" />
          <el-table-column prop="orgName" show-overflow-tooltip label="所属机构" />
          <el-table-column prop="deptName" show-overflow-tooltip min-width="130px" label="所属科室" />
          <el-table-column prop="deptStr" show-overflow-tooltip min-width="130px" label="所属病区" />
          <el-table-column prop="jobCategory" show-overflow-tooltip min-width="130px" label="用户类别" />
          <el-table-column prop="professionalTitle" show-overflow-tooltip min-width="130px" label="职称" />
          <el-table-column prop="position" show-overflow-tooltip min-width="130px" label="职务" />
          <el-table-column prop="roleNames" show-overflow-tooltip min-width="130px" label="角色" />
          <el-table-column prop="phone" show-overflow-tooltip min-width="130px" label="手机" />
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
  getRoleBindUsers, //角色绑定用户（批量）
  getRoleUnbindUsers, //角色解绑用户（批量）
  getUsers //查询角色绑定的用户列表
} from "@/api/server/xtsz/jcsjsz/jsgl.js";
import {
  getListByRoleId //根据角色id查询用户信息
} from "@/api/server/xtsz/jcsjsz/yhgl.js";
import { ElMessage, ElMessageBox } from "element-plus";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { dicts } = useDicts([
  "dept" //科室下拉框
]);
const assignedUserTable = ref([]);
const unAssignedUserTable = ref([]);
const multipleTableRef = ref(); // 表格引用
const selection = ref([]); // 存储选中的行
const selectRow = ref(null); // 当前选中的行
// 存储未绑定用户表格的选中项
const unassignedSelection = ref([]);
//处理未绑定用户表格的选中变化
const handleUnassignedSelectionChange = (val) => {
  unassignedSelection.value = val; // 正确更新选中项
};

const keyWord = ref("");
const dialogVisible = ref(false);

const search = ref({
  keyWord: "",
  deptId: "",
  medicalCategory:''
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

// 监听roleId的变化
watch(
  () => props.params,
  (newVal) => {
    if (newVal && newVal.id) {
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
    keyWord: "",
    deptId: "",
    medicalCategory:''
  };
};

// 批量解绑
const handleBatchCancelAuthorization = () => {
  if (selection.value.length == 0) {
    ElMessage.warning("请至少选择一条数据");
    return;
  }

  const userIds = selection.value.map((item) => item.id);
  executeCancelAuthorization(userIds);
};

// 单行解绑
const handleSingleCancelAuthorization = (row) => {
  executeCancelAuthorization([row.id]);
};

// 解绑操作（分为批量和单行）
const executeCancelAuthorization = (userIds) => {
  ElMessageBox.confirm("确定要解绑拿吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(() => {
      const params = {
        roleId: props.params.id,
        userIds: userIds,
      };
      getRoleUnbindUsers(params)
        .then((res) => {
          if (res.code == 0) {
            ElMessage.success("取消解绑成功");
            getAssignedUserList(props.params);
          } else {
            ElMessage.error(res.msg || "取消解绑失败");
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

// 绑定用户主页table数据获取
const getAssignedUserList = (params) => {
  getUsers({
    roleId: params.id,
    pageNum: 1,
    pageSize: 999
  })
    .then((res) => {
      if (res.code == 200) {
        assignedUserTable.value = res.data || []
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

// 点击新增按钮
const handleList = () => {
  // const { id, medinsId } = params;
  dialogVisible.value = true
  const params = {
    pageNum: 1,
    pageSize: 999,
    roleId:props.params.id,
    deptId: search.deptId,
    keyWord: search.keyWord,
    medicalCategory:search.medicalCategory
  };
  getListByRoleId(params)
    .then((res) => {
      if (res.code == 200) {
        unAssignedUserTable.value = res.data.records;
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

// 新增成员弹框确定（保存）
const handleSave = async () => {
  if (unassignedSelection.value.length == 0) {
    ElMessage.warning("请至少选择一个用户");
    return;
  }

  try {
    const userIds = unassignedSelection.value.map((item) => item.id);
    const params = {
      roleId: props.params.id,
      userIds: userIds
    };

    const res = await getRoleBindUsers(params);
    if (res.code == 200) {
      ElMessage.success("成员新增成功");
      dialogVisible.value = false;
      // 刷新已绑定用户列表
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
