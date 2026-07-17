<template>
  <div class="jsqx h-full">
    <div class="pl-[12px] pt-[12px] flex flex-col flex-1 overflow-hidden">
      <div class="flex flex-col">
        <div class="flex flex-wrap mb-2.5">
          <el-input class="w-[220px] mr-3" placeholder="请输入姓名/拼音码/员工编码" suffix-icon="Search" v-model="state.keyword" @change="getUserList" clearable />
          <div class="flex items-center mr-3">
            <span class="text-[rgba(0,0,0,.6)] text-[14px]">所属科室</span>
            <SelectPinyin
              v-model="defineData.deptId"
              :options="dicts.dept"
              labelKey="name"
              valueKey="value"
              placeholder="请选择所属科室 "
              class="w-[200px] ml-2"
              @change="getUserList"
              clearable
            />
          </div>
          <el-button type="primary" @click="getUserList">查询</el-button>
          <el-button type="primary" @click="handleReset">重置</el-button>
        </div>
        <div class="flex">
          <el-button type="primary" icon="Plus" @click="handleAddRole">新增</el-button>
          <el-button type="success" plain :loading="syncStaffLoading" @click="handleSyncStaff">用户同步</el-button>
          <el-button type="info" plain @click="handleResetPassword">重置密码</el-button>
          <el-button type="danger" plain @click="handleDelete()">删除</el-button>
        </div>
      </div>
      <div class="flex-1 mt-2 flex flex-col overflow-auto">
        <el-table ref="tableRef" :data="state.leftTableData" style="width: 100%" height="100%" highlight-current-row border @row-click="handleRowClick">
          <el-table-column type="index" label="序号" width="50" align="center" />
          <el-table-column prop="employeeCode" label="员工编码" show-overflow-tooltip />
          <el-table-column prop="username" label="工号" show-overflow-tooltip />
          <el-table-column prop="employmentStatusName" label="在职状态" show-overflow-tooltip />
          <el-table-column prop="name" label="姓名" show-overflow-tooltip />
          <el-table-column prop="idTypeName" label="证件类型" show-overflow-tooltip />
          <el-table-column prop="idNumber" label="证件号" show-overflow-tooltip />
          <el-table-column prop="birthDate" label="出生日期" show-overflow-tooltip />
          <el-table-column prop="genderName" label="性别" show-overflow-tooltip />
          <el-table-column prop="age" label="年龄" show-overflow-tooltip />
          <el-table-column prop="nationName" label="民族" show-overflow-tooltip />
          <el-table-column prop="phone" label="手机号" show-overflow-tooltip />
          <el-table-column prop="educationName" label="学历" show-overflow-tooltip />
          <el-table-column prop="politicalStatusName" label="政治面貌" show-overflow-tooltip />
          <el-table-column prop="deptName" label="所属科室" show-overflow-tooltip />
          <el-table-column prop="professionalTitleName" label="职称" show-overflow-tooltip />
          <el-table-column prop="hospitalPositionName" label="职务" show-overflow-tooltip />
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
      <el-tabs v-model="activeName" class="demo-tabs" v-if="state.currentRow?.id || isAdd" @tab-click="handleClick" style="height: 100%; display: flex; flex-direction: column">
        <el-tab-pane label="基本信息" name="jbxx" :lazy="true" class="h-[100%]">
          <JBXX v-if="activeName === 'jbxx'" :params="jbxxParams" @refreshRoleList="refreshRoleListChange" :regionTreeData="regionTreeData" />
        </el-tab-pane>
        <el-tab-pane label="菜单权限" name="cdqx" :lazy="true" class="h-[100%]" :disabled="!state.currentRow?.id">
          <CDQX ref="cdqxRef" v-if="activeName === 'cdqx'" :params="cdqxParams" @refreshRoleList="refreshRoleListChange('cdqx')"/>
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
  getMenuIdListByUserId, //根据用户id查询菜单
  syncStaffInfo //用户同步
} from "@/api/server/xtsz/jcsjsz/yhgl.js";
import {
  getRegionTree //获取地区树
} from "@/api/server/xtsz/jcsjsz/jggl.js";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { dicts } = useDicts([
  "dept" //科室下拉框
]);
import SelectPinyin from "@/components/selectPinyin/selectPinyin.vue";
import JBXX from "@/views/xtsz/jcsjsz/yhgl/components/jbxx.vue";
import CDQX from "@/views/xtsz/jcsjsz/yhgl/components/cdqx.vue";
import { useSso } from "@/stores/sso.js";
import { getDictLabel } from '@/utils/dictUtils.js'
import Pagination from "@/components/pagination/index.vue";

const ssoStore = useSso();
const activeName = ref("");
const syncStaffLoading = ref(false);
const handleClick = (tab, event) => {
  // console.log(tab, event);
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

const cdqxRef = ref(null)
const refreshRoleListChange = async (val) => {
  console.log("currentUserId.value", currentUserId.value);
  await getUserList(true);
  // state.currentRow = null
  nextTick(() => {
    // 回显选中数据
    let row = state.leftTableData.find((item) => item.id === currentUserId.value);
    tableRef.value?.setCurrentRow(row);
    if (val == 'cdqx') {
    cdqxRef.value.setTreeCheckedKeys(); 
    }
  });
};
// 菜单权限参数
const cdqxParams = computed(() => ({
  id: currentUserId.value
}));

// 基本信息参数
const jbxxParams = computed(() => ({
  id: currentUserId.value,
  currentRow: state.currentRow,
  dataScope: state.currentRow?.dataScope
}));

const defineData = reactive({
  orgOptions: "",
  deptId: ""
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
  tableRef.value?.setCurrentRow();
  state.currentRow = {
    id: "",
    employeeCode: "",
    username: "",
    name: "",
    idType: "",
    idNumber: "",
    gender: "",
    birthDate: "",
    age: null,
    nation: "",
    major: "",
    education: "",
    degree: "",
    graduateSchool: "",
    phone: "",
    politicalStatus: "",
    maritalStatus: "",
    medicalInsuranceCode: "",
    homeAddress: [],
    province: "",
    city: "",
    district: "",
    address: "",
    photoFile: "", // 个人照片文件名称（提交给后端）
    photoFileUrl: "", // 个人照片预览 URL
    signatureFile: "", // 电子签名 base64
    auditorPassword: "",
    org: "",
    deptId: "",
    roleIdList: [],
    professionalTitle: "",
    groupIdList: [],
    position: "",
    medicalCategory: "",
    employmentStatus: "",
    entryDate: "",
    qualificationType: "",
    practiceCertificate: "",
    remark: "",
    profile: "",
    status: 1
  };
  isAdd.value = true;
  activeName.value = "jbxx";
};

//重置密码
const handleResetPassword = () => {
  if (!state.currentRow?.id) {
    return ElMessage.warning("请选择用户数据进行重置");
  }
  ElMessageBox.confirm("是否重置为初始密码？", "警告", {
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
  if (!state.currentRow?.id) {
   return ElMessage.warning("请选择人员列表");
  }
  ElMessageBox.confirm(`确定删除用户"${state.currentRow.username}"吗？`, "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(() => {
      deleteUser({ id: state.currentRow.id })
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
  state.currentRow = []
  currentUserId.value = row.id; // 更新当前选中的roleId
  state.currentRow = row; // 保存当前行数据
};

// 获取左侧表格数据
// 获取左侧用户列表
const getUserList = async (keepCurrentRow = false) => {
  const params = {
    pageNum: paginationInfo.pageNum,
    pageSize: paginationInfo.pageSize,
    keyword: state.keyword,
    deptId: defineData.deptId?Number(defineData.deptId) : null
  };
  await getUserPage(params)
    .then((res) => {
      res.data.records.forEach((item) => {
        item.deptId = item.deptId?.toString();
        // gender可能是0，需要用!= null判断而不是直接用if(item.gender)
        if (item.gender != null) {
          item.gender = item.gender.toString();
        }
      });
      //映射前端定义的字典值
      const processedData = res.data.records.map((item) =>({
        ...item,
         employmentStatusName: getDictLabel('EMPLOYMENT_STATUS', item.employmentStatus),//在职状态name
         idTypeName: getDictLabel('ID_TYPE', item.idType),//证件类型name
         nationName: getDictLabel('NATION_LIST', item.nation),//民族name
         educationName: getDictLabel('EDUCATIONAL', item.education),//学历name
         politicalStatusName: getDictLabel('POLITICAL_AFFILIATION', item.politicalStatus),//政治面貌name
         professionalTitleName: getDictLabel('PROFESSIONAL_TITLE', item.professionalTitle),//职称name
      }));
      state.leftTableData = processedData ||[]
      paginationInfo.total = Number(res.data.total);
      // 保存后刷新时保留当前选中行
      if (!keepCurrentRow) {
        currentUserId.value = null;
        state.currentRow = null;
      }
      isAdd.value = false;
    })
    .catch((error) => {
      console.error("error:", error);
      state.leftTableData = [];
      if (!keepCurrentRow) {
        currentUserId.value = null;
        state.currentRow = null;
      }
    });
};
//重置
const handleReset = () => {
  state.keyword = "";
  defineData.deptId = "";
  getUserList();
};

//获取地区树
const regionTreeData = ref([]);
const getRegionTreeData = () => {
  getRegionTree({}).then((res) => {
    if (res.code == 200) {
      regionTreeData.value = res.data || [];
    }
  });
};
// 用户同步
const handleSyncStaff = async () => {
  if (syncStaffLoading.value) return;
  syncStaffLoading.value = true;
  try {
    const res = await syncStaffInfo();
    if (res?.code == 0 || res?.code == 200) {
      ElMessage.success("用户同步成功");
      getUserList();
      return;
    }
    ElMessage.error(res?.message || "用户同步失败");
  } catch (error) {
    console.error("用户同步失败:", error);
    ElMessage.error("用户同步失败");
  } finally {
    syncStaffLoading.value = false;
  }
};
onMounted(async () => {
  currentUserId.value = null;
  activeName.value = "jbxx";
  getUserList();
  getRegionTreeData();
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
