<template>
  <div class="flex flex-col flex-1 h-[100%]">
    <div class="flex flex-row justify-between items-center mb-3">
      <div class="text-sm font-semibold leading-[22px]">超级管理员】绑定用户</div>
      <div class="flex">
        <el-input class="w-[200px] mr-3" placeholder="请输入用户姓名/工号" suffix-icon="Search" v-model="keyword" clearable  @change="getAssignedUserList(props.params)"/>
      </div>
    </div>
    <div class="flex flex-row">
      <el-button type="primary" @click="handleAdd" :disabled="assignedUserTable?.tstatus == 1">新增</el-button>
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
        <el-table-column prop="medicalCategoryName" show-overflow-tooltip min-width="130px" label="人员类别" />
        <el-table-column prop="professionalTitleName" show-overflow-tooltip min-width="130px" label="职称" />
        <el-table-column prop="hospitalPositionName" show-overflow-tooltip min-width="130px" label="职务" />
        <el-table-column prop="roleNames" show-overflow-tooltip min-width="130px" label="角色" />
        <el-table-column prop="phone" show-overflow-tooltip min-width="130px" label="手机" />
        <el-table-column align="center" label="操作" width="80">
          <template #default="scope">
            <el-button type="primary" link @click="handleSingleCancelAuthorization(scope.row)" :disabled="scope.row.status == 1">解绑</el-button>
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
              <el-select v-model="search.deptId" style="width: 240px" placeholder="请选择科室" clearable @change="handleList" :empty-values="[null, undefined]" :value-on-clear="null">
                <el-option label="全部" value="" />
                <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name" :value="item.value" />
              </el-select>
            </div>
            <div class="flex flex-row items-center">
              <span class="w-[60px] mr-2">用户类别</span>
              <el-select v-model="search.medicalCategory" style="width: 240px" placeholder="请选择用户类别" clearable :empty-values="[null, undefined]" :value-on-clear="null" @change="handleList">
                <el-option v-for="item in LOCAL_DICTS.USER_TYPE" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </div>
          </div>
          <div class="flex flex-row items-center">
            <el-input v-model="search.keyword" placeholder="请输入工号/姓名进行搜索" clearable @change="handleList"/>
          </div>
        </div>
        <el-table 
          ref="unassignedTableRef"
          :data="unAssignedUserTable" 
          stripe 
          style="width: 100%" 
          height="100%" 
          highlight-current-row 
          show-overflow-tooltip 
          border 
          @selection-change="handleUnassignedSelectionChange"
        >
          <el-table-column type="selection" align="center" width="40" />
          <el-table-column type="index" align="center" label="序号" />
          <el-table-column type="index" align="center" width="40" label="序号" />
          <el-table-column prop="username" show-overflow-tooltip label="工号" />
          <el-table-column prop="name" show-overflow-tooltip label="姓名" />
          <el-table-column prop="genderName" show-overflow-tooltip label="性别" />
          <el-table-column prop="orgName" show-overflow-tooltip label="所属机构" />
          <el-table-column prop="deptName" show-overflow-tooltip min-width="130px" label="所属科室" />
          <el-table-column prop="medicalCategoryName" show-overflow-tooltip min-width="130px" label="用户类别" />
          <el-table-column prop="professionalTitleName" show-overflow-tooltip min-width="130px" label="职称" />
          <el-table-column prop="hospitalPositionName" show-overflow-tooltip min-width="130px" label="职务" />
          <el-table-column prop="roleNames" show-overflow-tooltip min-width="130px" label="角色" />
          <el-table-column prop="phone" show-overflow-tooltip min-width="130px" label="手机" />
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
import { onMounted, ref, watch, nextTick } from "vue";
import dayjs from "dayjs";
import {
  getRoleBindUsers, //角色绑定用户（批量）
  getRoleUnbindUsers, //角色解绑用户（批量）
  getUsers //查询角色绑定的用户列表
} from "@/api/server/xtsz/jcsjsz/jsgl.js";
import {
  getListByRoleId //根据角色id查询用户信息
} from "@/api/server/xtsz/jcsjsz/yhgl.js";
import { LOCAL_DICTS } from "@/stores/localDicts";
import { ElMessage, ElMessageBox } from "element-plus";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { dicts } = useDicts([
  "dept" //科室下拉框
]);
import { getDictLabel } from '@/utils/dictUtils.js'
const assignedUserTable = ref([]);
const unAssignedUserTable = ref([]);
const multipleTableRef = ref(); // 表格引用
const selection = ref([]); // 存储选中的行
const selectRow = ref(null); // 当前选中的行

// 新增：未绑定表格的引用
const unassignedTableRef = ref();

// 存储未绑定用户表格的选中项
const unassignedSelection = ref([]);

//处理未绑定用户表格的选中变化
const handleUnassignedSelectionChange = (val) => {
  unassignedSelection.value = val; // 正确更新选中项
};

const keyword = ref("");
const dialogVisible = ref(false);

const search = ref({
  keyword: "",
  deptId: "",
  medicalCategory: ""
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

// 新增：根据 selected 字段自动选中行
const setSelectedRows = () => {
  if (!unassignedTableRef.value || !unAssignedUserTable.value.length) return;
  
  // 先清空所有选中
  unassignedTableRef.value.clearSelection();
  
  // 清空选中列表
  unassignedSelection.value = [];
  
  // 遍历数据，选中 selected="1" 的行
  unAssignedUserTable.value.forEach((row) => {
    if (row.selected === "1" || row.selected === 1) {
      // 使用 nextTick 确保 DOM 已更新
      nextTick(() => {
        unassignedTableRef.value.toggleRowSelection(row, true);
        // 同步更新选中列表
        unassignedSelection.value.push(row);
      });
    }
  });
};

// 修改：处理数据时调用自动选中
const processUnassignedData = (data) => {
  const processedData = data.records.map((item) => ({
    ...item,
    medicalCategoryName: getDictLabel('USER_TYPE', item.medicalCategory),
    professionalTitleName: getDictLabel('PROFESSIONAL_TITLE', item.professionalTitle),
  }));
  
  unAssignedUserTable.value = processedData;
  
  // 在下一次 DOM 更新后设置选中状态
  nextTick(() => {
    setSelectedRows();
  });
  
  return processedData;
};

const handleClose = (done) => {
  dialogVisible.value = false;
  search.value = {
    keyword: "",
    deptId: "",
    medicalCategory: ""
  };
  // 清空选中状态
  if (unassignedTableRef.value) {
    unassignedTableRef.value.clearSelection();
  }
  unassignedSelection.value = [];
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
  ElMessageBox.confirm("确定要解绑吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(() => {
      const params = {
        roleId: props.params.id,
        userIds: userIds
      };
      getRoleUnbindUsers(params)
        .then((res) => {
          if (res.code == 200) {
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
    pageSize: 999,
    keyword:keyword.value
  })
    .then((res) => {
      if (res.code == 200) {
        const processedData =  res.data.map((item) => ({
          ...item,
         medicalCategoryName: getDictLabel('USER_TYPE', item.medicalCategory),//人员类别name
         professionalTitleName: getDictLabel('PROFESSIONAL_TITLE', item.professionalTitle),//职称name
        }))
        assignedUserTable.value = processedData|| [];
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
const handleAdd = () => {
  dialogVisible.value = true;
  // 清空之前的选中状态
  unassignedSelection.value = [];
  handleList()
}
//查询新增成员弹框中的数据
const handleList = () => {
  console.log(11,search.deptId,search.keyword,search.medicalCategory);
  const params = {
    pageNum: 1,
    pageSize: 999,
    roleId: props.params.id,
    deptId: search.value.deptId,
    keyword: search.value.keyword,
    medicalCategory: search.value.medicalCategory
  };
  getListByRoleId(params)
    .then((res) => {
      if (res.code == 200) {
        // 使用新的处理函数
        processUnassignedData(res.data);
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

// 新增：监听对话框打开状态，确保选中状态正确应用
watch(
  () => dialogVisible.value,
  (val) => {
    if (val) {
      // 对话框打开后，等待 DOM 渲染完成再设置选中状态
      nextTick(() => {
        if (unAssignedUserTable.value.length > 0) {
          setSelectedRows();
        }
      });
    }
  }
);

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