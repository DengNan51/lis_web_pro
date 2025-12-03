<template>
  <div class="jsqx h-full">
    <div class="pl-[12px] pt-[12px] flex flex-col flex-1 overflow-hidden">
      <div class="flex flex-col ">
        <div class="flex flex-wrap mb-2.5">
          <el-input class="w-[220px] mr-3" placeholder="请输入姓名/拼音码/员工编码" suffix-icon="Search" v-model="state.keyword" @change="getUserList" clearable />
          <div class="flex items-center mr-3">
            <span>所属科室</span>
            <el-select v-model="defineData.deptId" placeholder="请选择所属科室 " class="w-[200px] ml-2" @change="getUserList">
              <el-option v-for="(item,index) in dicts.dept" :key="index" :label="item.name" :value="item.value" />
            </el-select>
          </div>
          <el-button type="primary" @click="getUserList">查询</el-button>
          <el-button type="primary" @click="handleReset">重置</el-button>
        </div>
        <div class="flex">
          <el-button type="primary" icon="Plus" @click="handleAddRole">新增</el-button>
          <el-button type="info" plain @click="handleResetPassword">重置密码</el-button>
          <el-button type="danger" plain @click="handleDelete()">删除</el-button>
        </div>
      </div>
      <div class="flex-1 mt-2 flex flex-col overflow-auto">
        <el-table ref="tableRef" :data="state.leftTableData" style="width: 100%" height="100%" highlight-current-row border @row-click="handleRowClick">
          <el-table-column type="index" label="序号" width="50" align="center" />
          <el-table-column prop="employeeCode" label="员工编码" show-overflow-tooltip />
          <el-table-column prop="roleName" label="国家编码" show-overflow-tooltip />
          <el-table-column prop="username" label="工号" show-overflow-tooltip />
          <el-table-column prop="employmentStatus" label="在职状态" show-overflow-tooltip />
          <el-table-column prop="name" label="姓名" show-overflow-tooltip />
          <el-table-column prop="idNumber" label="证件号" show-overflow-tooltip />
          <el-table-column prop="birthDate" label="出生日期" show-overflow-tooltip />
          <el-table-column prop="genderName" label="性别" show-overflow-tooltip />
          <el-table-column prop="age" label="年龄" show-overflow-tooltip />
          <el-table-column prop="nation" label="民族" show-overflow-tooltip />
          <el-table-column prop="phone" label="手机号" show-overflow-tooltip />
          <el-table-column prop="roleKey" label="状态" show-overflow-tooltip />
          <el-table-column prop="education" label="学历" show-overflow-tooltip />
          <el-table-column prop="politicalStatus" label="政治面貌" show-overflow-tooltip />
          <el-table-column prop="deptId" label="所属科室" show-overflow-tooltip />
          <el-table-column prop="professionalTitle" label="职称" show-overflow-tooltip />
          <el-table-column prop="hospitalPosition" label="职务" show-overflow-tooltip />
          <el-table-column width="65" prop="status" label="是否启用" show-overflow-tooltip>
            <template #default="{ row }">
              <el-tag v-if="row.status == '1'" effect="plain" type="success">启用</el-tag>
              <el-tag v-if="row.status == '0'" effect="plain" type="info">停用</el-tag>
            </template>
          </el-table-column>
        </el-table>
        <Pagination :total="paginationInfo.total" :page="paginationInfo.pageNum" :size="paginationInfo.pageSize" @onChange="paginationChange" />
      </div>
    </div>
    <el-divider direction="vertical" style="height: 100%" />
    <div class="flex flex-col flex-1 overflow-hidden pr-3 pb-[12px]">
      <el-tabs v-model="activeName" class="demo-tabs" v-if="state.currentRow?.id || isAdd" @tab-click="handleClick" :before-leave="beforeLeaveTabItem" style="height: 100%; display: flex; flex-direction: column">
        <el-tab-pane label="基本信息" name="jbxx" :lazy="true" class="h-[100%]">
          <JBXX v-if="activeName === 'jbxx'" :params="jbxxParams" @refreshRoleList="refreshRoleListChange" />
        </el-tab-pane>
        <el-tab-pane label="菜单权限" name="cdqx" :lazy="true" class="h-[100%]">
          <CDQX v-if="activeName === 'cdqx'" :params="cdqxParams" @refreshRoleList="refreshRoleListChange" />
        </el-tab-pane>
      </el-tabs>
      <div v-else class="h-[100%] flex items-center justify-center">
        <el-empty description="请选择角色！" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, computed, nextTick } from "vue";
import rules from "@/utils/validatorRules.js";
import dayjs from "dayjs";
import { ElMessage, ElMessageBox } from "element-plus";
import { basic_baseOrg_getOptionByJobNo } from "@/api/api";
import {
  getMenuTree, //查询菜单树
  getUserPage, //分页查询用户列表
  getUserPageDetails, //根据ID查询用户
  addUser, //新增用户
  updateUser, //修改用户
  deleteUser, //删除用户
  getUserBatchEnable, //批量启用用户
  getUserBatchDisable, //批量停用用户
  getResetPassword, //重置密码
  getListByRoleId, //根据角色id查询用户信息
  getMenuIdListByUserId //根据用户id查询菜单
} from "@/api/server/xtsz/jcsjsz/yhgl.js";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { dicts } = useDicts([
   "dept", //科室下拉框
]);
import JBXX from "@/views/xtsz/jcsjsz/yhgl/components/jbxx.vue";
import CDQX from "@/views/xtsz/jcsjsz/yhgl/components/cdqx.vue";
import { useSso } from "@/stores/sso.js";
import Pagination from "@/components/pagination/index.vue";

const ssoStore = useSso();
const activeName = ref("");
const handleClick = (tab, event) => {
  // console.log(tab, event);
};
//横向切换前判断是否保存
const beforeLeaveTabItem = (tab) => {
  // console.log('tab',tab)
  //跟产品确认功能暂时不做
  // let p = new Promise((resolve, reject) => {
  //   ElMessageBox.confirm('此操作将取消当前操作，是否继续？', '提示', {
  //     confirmButtonText: '确定',
  //     cancelButtonText: '取消',
  //     type: 'warning'
  //   }).then(() => {
  //     resolve(true)
  //   }).catch(() => {
  //     resolve(false)
  //   })
  // })
  // return p
};
const formRef = ref();
const tableRef = ref();
const state = reactive({
  leftTableData: [],
  keyword: "",
  total: 0,
  formLabelAlign: {
    roleName: "",
    roleCode: "",
    roleKey: "",
    remark: "",
    tstatus: "0",
    // roleType: "1",
    id: "", // 只有编辑时才会传递
    medinsId: "" // 超管或新增时传递
  },
  currentRow: null // 存储当前选中的行数据
});

const refreshRoleListChange = async () => {
  console.log("currentUserId.value", currentUserId.value);
  await getUserList();
  nextTick(() => {
    // 回显选中数据
    let row = state.leftTableData.find((item) => item.id === currentUserId.value);
    tableRef.value.setCurrentRow(row);
  });
};

// 超管时必传机构ID，非超管不传
const currentMedinsId = computed(() => {
  return defineData.isAdmin ? defineData.deptId : null;
});

// 菜单权限参数
const cdqxParams = computed(() => ({
  id: currentUserId.value,
  medinsId: currentMedinsId.value,
  isAdmin: defineData.isAdmin
}));

// 基本信息参数
const jbxxParams = computed(() => ({
  id: currentUserId.value,
  currentRow:state.currentRow,
  medinsId: currentMedinsId.value,
  dataScope: state.currentRow?.dataScope
}));
// 分配用户参数
const fpyhParams = computed(() => ({
  id: currentUserId.value,
  medinsId: currentMedinsId.value
}));

const defineData = reactive({
  isAdmin: null,
  orgOptions: "",
  deptId: "",
  currentUserOrgId: "" // 存储当前用户机构ID
});

//下拉选项
const selectOptions = reactive({
  stateOptions: [
    { label: "启用", value: "1" },
    { label: "停用", value: "0" }
  ],
  orgOptions: [{ label: "1", value: "1" }]
});

// 当前选中角色roleId
const currentUserId = ref(null);

const paginationInfo = reactive({
  total: 0,
  pageNum: 1,
  pageSize: 20
});

const paginationChange = ({ page, size }) => {
  paginationInfo.pageNum = page;
  paginationInfo.pageSize = size;
  getUserList();
};

//新增角色
const isAdd = ref(false);
const handleAddRole = () => {
  isAdd.value = true;
  activeName.value = "jbxx";
};

//重置密码
const handleResetPassword = () => {
  if (!state.currentRow?.id) {
    return  ElMessage.warning('请选择用户数据进行重置');
  }
  ElMessageBox.confirm('是否重置为初始密码？', "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(() => {
      getResetPassword([state.currentRow.id])
        .then((res) => {
          if (res.code === 200) {
            ElMessage.success("重置成功");
            getUserList();
          } else {
            ElMessage.error(res.message || "重置失败");
          }
        })
        .catch((error) => {
          console.error("重置失败:", error);
          ElMessage.error("重置失败");
        });
    })
    .catch(() => {});
};


// 删除操作
const handleDelete = () => {
  ElMessageBox.confirm(`确定删除角色"${state.currentRow.username}"吗？`, "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(() => {
      deleteUser({id:state.currentRow.id})
        .then((res) => {
          if (res.code === 200) {
            ElMessage.success("删除成功");
            getUserList();
          } else {
            ElMessage.error(res.message || "删除失败");
          }
        })
        .catch((error) => {
          console.error("删除失败:", error);
          ElMessage.error("删除失败");
        });
    })
    .catch(() => {});
};

// 处理行点击事件
const handleRowClick = (row) => {
  console.log(row);

  currentUserId.value = row.id; // 更新当前选中的roleId
  state.currentRow = row; // 保存当前行数据
};

// 获取左侧表格数据
const getUserList = async () => {
  const params = {
    pageNum: paginationInfo.pageNum,
    pageSize: paginationInfo.pageSize,
    keyword: state.keyword,
    deptId:defineData.deptId
  };
  await getUserPage(params)
    .then((res) => {
      res.data.records.forEach(item => {
        item.deptId=item.deptId+''
        item.gender=item.gender+''
      });;
      state.leftTableData = res.data.records
      paginationInfo.total = Number(res.data.total);
      // 保留当前选中行（如果有）
      if (state.currentRow) {
        const currentRowId = state.currentRow.id;
        const newRow = state.leftTableData.find((row) => row.id === currentRowId);
        if (newRow) {
          state.currentRow = newRow;
          currentUserId.value = currentRowId;
        } else {
          currentUserId.value = null;
          state.currentRow = null;
        }
      } else {
        currentUserId.value = null;
        state.currentRow = null;
      }
    })
    .catch((error) => {
      console.error("error:", error);
      state.leftTableData = [];
      currentUserId.value = null;
      state.currentRow = null;
    });
};
//重置
const handleReset= () => {
state.keyword = ''
defineData.deptId = ''
getUserList()
}
// 超管权限判断
const checkAdminStatus = () => {
  try {
    const userInfoStr = localStorage.getItem("user-info");
    if (!userInfoStr) {
      console.log("没有找到用户信息");
      defineData.isAdmin = false;
      return;
    }

    const userInfo = JSON.parse(userInfoStr);
    defineData.isAdmin = !!userInfo.data?.is_admin;
  } catch (e) {
    console.error("解析用户信息失败:", e);
    defineData.isAdmin = false;
  }
};

onMounted(async () => {
  checkAdminStatus(); // 检查管理员状态
  currentUserId.value = null;
  // 获取机构列表
  try {
    const res = await basic_baseOrg_getOptionByJobNo();
    selectOptions.orgOptions = (res.data || []).map((org) => ({
      label: org.medinsName,
      value: org.medinsId
    }));

    // 设置默认机构（超管时）
    // if (defineData.isAdmin && selectOptions.orgOptions.length > 0) {
    //   // 默认"内置机构-智能审核平台"
    //   const defaultOrg = selectOptions.orgOptions.find(
    //     (org) => org.label === "内置机构-智能审核平台"
    //   );

    //   defineData.deptId = defaultOrg
    //     ? defaultOrg.value
    //     : selectOptions.orgOptions[0].value;
    // }
    if (defineData.isAdmin && selectOptions.orgOptions.length > 0) {
      // defineData.deptId = selectOptions.orgOptions[0].value;
      defineData.deptId = ssoStore.ssoData.data?.medinsId;
    }
  } catch (error) {
    console.error("获取机构列表失败:", error);
  }

  // 获取当前用户机构ID（非超管时）
  if (!defineData.isAdmin) {
    try {
      const userInfo = JSON.parse(localStorage.getItem("user-info"));
      state.currentUserOrgId = userInfo?.data?.medinsId || "";
    } catch (error) {
      console.error("获取用户机构ID失败:", error);
    }
  }
  activeName.value = "jbxx";
  getUserList();
});
</script>

<style lang="scss" scoped>
.jsqx {
  display: flex;

  // .roles {
  //   padding: 12px;
  //   padding-right: 0;
  // }

  .demo-tabs > .el-tabs__content {
    color: #6b778c;
    font-size: 32px;
    font-weight: 600;
  }

  th .cell {
    padding: 0 10px !important;
  }

  .tbale-change .cell {
    display: flex;
    flex-direction: column;
    padding-left: 0;
    padding-right: 0;

    .cell_td_hb_cont:last-child {
      border-bottom: 0;
    }

    > div {
      flex: 1;
      display: flex;
      align-items: center;
    }
  }

  .cell_td_hb {
    padding: 4px 10px !important;
    height: 34px;
  }

  .cell_td_hb_cont {
    height: 100%;
    width: 100%;
    position: absolute;
    top: 0;
    left: 0;
    padding: 4px 10px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    border-bottom: 1px solid #dee9eb;
  }

  .cell_td_out:last-child:after {
    background: transparent;
  }

  .cell_td_out {
    position: relative;
  }
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

:deep(.el-popper) {
  max-width: 50vw !important;
}

:deep(.el-tabs__content) {
  height: 100%;
}
</style>
