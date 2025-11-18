<template>
  <div class="jsqx h-full">
    <div class="pl-[12px] pt-[12px] flex flex-col flex-1 overflow-hidden">
      <div class="flex flex-col">
        <div class="flex flex-wrap mb-2.5">
          <el-input class="w-[200px]" placeholder="请输入角色名称/拼音码" suffix-icon="Search" v-model="state.queryStr" @change="getRoleList" clearable />
          <div class="flex items-center ml-3">
            <span>所属机构</span>
            <el-select v-model="defineData.statusList" placeholder="请选择所属机构" class="w-[130px] ml-2" multiple collapse-tags @change="getRoleList" clearable>
              <el-option v-for="item in selectOptions.stateOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </div>
          <div class="flex items-center ml-3">
            <span>所属科室</span>
            <el-select v-if="defineData.isAdmin" v-model="defineData.selectedOrgId" placeholder="请选择所属状态 " class="w-[200px] ml-2" @change="getRoleList">
              <el-option v-for="item in selectOptions.orgOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </div>
        </div>
        <div class="flex">
          <el-button type="primary" icon="Plus" @click="handleAddRole">新增</el-button>
          <el-button type="success" plain>启用</el-button>
          <el-button type="warning" plain>停用</el-button>
          <el-button type="danger" plain>删除</el-button>
        </div>
      </div>
      <div class="flex-1 mt-2 flex flex-col overflow-auto">
        <el-table ref="tableRef" :data="state.leftTableData" style="width: 100%" height="100%" highlight-current-row border @row-click="handleRowClick">
          <el-table-column type="index" label="序号" width="50" align="center" />
          <el-table-column prop="roleCode" label="编码" show-overflow-tooltip />
          <el-table-column prop="roleName" label="所属机构" show-overflow-tooltip />
          <el-table-column prop="roleKey" label="角色名称" show-overflow-tooltip />
          <el-table-column prop="roleKey" label="描述" show-overflow-tooltip />
          <el-table-column width="65" prop="status" label="是否启用" show-overflow-tooltip>
            <template #default="{ row }">
              <el-tag v-if="row.status === '1'" effect="plain" type="success">启用</el-tag>
              <el-tag v-if="row.status === '0'" effect="plain" type="info">停用</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="90" align="center">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click.stop="handleEdit(row)">编辑</el-button>
              <el-button link type="danger" size="small" @click.stop="handleDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <Pagination :total="paginationInfo.total" :page="paginationInfo.currentPage" :size="paginationInfo.pageSize" @onChange="paginationChange" />
      </div>
    </div>
    <el-divider direction="vertical" style="height: 100%" />
    <div class="flex flex-col flex-1 overflow-hidden pr-3 pb-[12px]">
      <el-tabs v-model="activeName" class="demo-tabs" v-if="state.currentRow?.roleCode" @tab-click="handleClick" :before-leave="beforeLeaveTabItem" style="height: 100%; display: flex; flex-direction: column">
        <el-tab-pane label="基本信息" name="jbxx" :lazy="true" class="h-[100%]">
          <JBXX v-if="activeName === 'jbxx'" :params="sjqxParams" @refresh-role-list="refreshRoleListChange" />
        </el-tab-pane>
        <el-tab-pane label="菜单权限" name="cdqx" :lazy="true" class="h-[100%]">
          <CDQX v-if="activeName === 'cdqx'" :params="cdqxParams" @refresh-role-list="refreshRoleListChange" />
        </el-tab-pane>
        <el-tab-pane label="绑定用户" name="fpyh" :lazy="true" class="h-[100%]">
          <BDYH v-if="activeName === 'fpyh'" :params="fpyhParams" />
        </el-tab-pane>
      </el-tabs>
      <div v-else class="h-[100%] flex items-center justify-center">
        <el-empty description="请选择角色！" />
      </div>
    </div>
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500" :before-close="handleClose" destroy-on-close>
      <el-form label-position="right" label-width="auto" :model="state.formLabelAlign" ref="formRef">
        <el-form-item label="编码" required prop="roleCode" :rules="rules.notNull_Change_blur">
          <el-input v-model="state.formLabelAlign.roleCode" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item label="角色名称" required prop="roleName" :rules="rules.notNull_Change_blur">
          <el-input v-model="state.formLabelAlign.roleName" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="state.formLabelAlign.remark" placeholder="请输入" type="textarea" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="state.formLabelAlign.tstatus" active-value="1" inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleClose">取消</el-button>
          <el-button type="primary" @click="handleSave">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, computed, nextTick } from "vue";
import rules from "@/utils/validatorRules.js";
import dayjs from "dayjs";
import { ElMessage, ElMessageBox } from "element-plus";
import { basic_baseOrg_getOptionByJobNo } from "@/api/api";
import {
  querySysRolePage, //左侧列表查询
  sysRoleSaveOrUpdate, //新增或编辑角色
  sysRoleDelete //删除角色
} from "@/api/server/xtsz/jsqx.js";
import JBXX from "@/views/xtsz/jgjcdsjssz/jsgl/components/jbxx.vue";
import CDQX from "@/views/xtsz/jgjcdsjssz/jsgl/components/cdqx.vue";
import BDYH from "@/views/xtsz/jgjcdsjssz/jsgl/components/bdyy.vue";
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
const dialogVisible = ref(false);
const dialogTitle = ref("");
const formRef = ref();
const tableRef = ref();
const state = reactive({
  leftTableData: [],
  queryStr: "",
  total: 0,
  formLabelAlign: {
    roleName: "",
    roleCode: "",
    roleKey: "",
    remark: "",
    tstatus: "0",
    // roleType: "1",
    roleId: "", // 只有编辑时才会传递
    medinsId: "" // 超管或新增时传递
  },
  currentRow: null // 存储当前选中的行数据
});

const refreshRoleListChange = async () => {
  console.log("currentRoleId.value", currentRoleId.value);
  await getRoleList();
  nextTick(() => {
    // 回显选中数据
    let row = state.leftTableData.find((item) => item.roleId === currentRoleId.value);
    tableRef.value.setCurrentRow(row);
  });
};

// 超管时必传机构ID，非超管不传
const currentMedinsId = computed(() => {
  return defineData.isAdmin ? defineData.selectedOrgId : null;
});

// 菜单权限参数
const cdqxParams = computed(() => ({
  roleId: currentRoleId.value,
  medinsId: currentMedinsId.value,
  isAdmin: defineData.isAdmin
}));

// 数据权限参数
const sjqxParams = computed(() => ({
  roleId: currentRoleId.value,
  medinsId: currentMedinsId.value,
  dataScope: state.currentRow?.dataScope
}));
// 分配用户参数
const fpyhParams = computed(() => ({
  roleId: currentRoleId.value,
  medinsId: currentMedinsId.value
}));

const defineData = reactive({
  statusList: ["1"],
  isAdmin: null,
  orgOptions: "",
  selectedOrgId: "",
  currentUserOrgId: "" // 存储当前用户机构ID
});

//下拉选项
const selectOptions = reactive({
  stateOptions: [
    { label: "启用", value: "1" },
    { label: "停用", value: "0" }
  ],
  // roleTypeOptions: [
  //   { label: "平台", value: "0" },
  //   { label: "机构", value: "1" },
  //   // { label: "超管", value: "2" },
  // ],
  orgOptions: [{ label: "", value: "" }]
});

// 当前选中角色roleId
const currentRoleId = ref(null);

const paginationInfo = reactive({
  total: 0,
  currentPage: 1,
  pageSize: 20
});

const paginationChange = ({ page, size }) => {
  paginationInfo.currentPage = page;
  paginationInfo.pageSize = size;
  getRoleList();
};

//新增角色
const handleAddRole = () => {
  dialogVisible.value = true;
  dialogTitle.value = "新增角色";
};

//编辑角色
const handleEdit = (row) => {
  if (!row) {
    return;
  }
  dialogVisible.value = true;
  dialogTitle.value = `编辑角色`;
  state.formLabelAlign = {
    roleName: row.roleName,
    roleCode: row.roleCode,
    roleKey: row.roleKey,
    remark: row.remark,
    tstatus: row.status,
    // roleType: row.roleType, // 添加角色类型
    roleId: row.roleId // 保留角色ID
  };
};

// 删除操作
const handleDelete = (row) => {
  ElMessageBox.confirm(`确定删除角色"${row.roleName}"吗？`, "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(() => {
      sysRoleDelete(row.roleId)
        .then((res) => {
          if (res.code === 0) {
            ElMessage.success("删除成功");
            getRoleList();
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

  currentRoleId.value = row.roleId; // 更新当前选中的roleId
  state.currentRow = row; // 保存当前行数据
};

// 获取左侧表格数据
const getRoleList = async () => {
  const params = {
    currentPage: paginationInfo.currentPage,
    pageSize: paginationInfo.pageSize,
    queryStr: state.queryStr,
    statusList: defineData.statusList,
    // 超管使用选择的机构，非超管不传
    medinsId: defineData.isAdmin ? defineData.selectedOrgId : null
  };
  await querySysRolePage(params)
    .then((res) => {
      state.leftTableData = res.data.result;
      // state.leftTableData = res.data.result.map((item) => {
      //   item.statusName = item.status === "1" ? "启用" : "停用";
      //   item.createTime = dayjs(item.createTime).format("YYYY-MM-DD HH:mm:ss");
      //   return item;
      // });
      paginationInfo.total = Number(res.data.total);
      // 保留当前选中行（如果有）
      if (state.currentRow) {
        const currentRowId = state.currentRow.roleId;
        const newRow = state.leftTableData.find((row) => row.roleId === currentRowId);
        if (newRow) {
          state.currentRow = newRow;
          currentRoleId.value = currentRowId;
        } else {
          currentRoleId.value = null;
          state.currentRow = null;
        }
      } else {
        currentRoleId.value = null;
        state.currentRow = null;
      }
    })
    .catch((error) => {
      console.error("error:", error);
      state.leftTableData = [];
      currentRoleId.value = null;
      state.currentRow = null;
    });
};

//新增弹窗保存
const handleSave = () => {
  formRef.value.validate((valid, fields) => {
    if (valid) {
      const formData = {
        roleId: state.formLabelAlign.roleId || undefined, // 只有编辑时传
        roleName: state.formLabelAlign.roleName, // 角色名称
        roleCode: state.formLabelAlign.roleCode, // 角色编码
        roleKey: state.formLabelAlign.roleKey, // 角色权限字符
        // roleType: state.formLabelAlign.roleType, // 角色类型
        remark: state.formLabelAlign.remark, // 备注
        status: state.formLabelAlign.tstatus, // 状态
        // 超管使用选择的机构，非超管不传
        medinsId: defineData.isAdmin ? defineData.selectedOrgId : null
      };
      sysRoleSaveOrUpdate(formData).then((res) => {
        if (res.code == 0) {
          ElMessage({
            message: "保存成功",
            type: "success"
          });
          handleClose();
          getRoleList();
        }
      });
    }
  });
};

const handleClose = (done) => {
  dialogVisible.value = false;
  state.formLabelAlign = {
    roleName: "",
    roleCode: "",
    roleKey: "",
    remark: "",
    tstatus: "0",
    // roleType: "1",
    roleId: ""
  };
  formRef.value.resetFields();
};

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
  currentRoleId.value = null;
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

    //   defineData.selectedOrgId = defaultOrg
    //     ? defaultOrg.value
    //     : selectOptions.orgOptions[0].value;
    // }
    if (defineData.isAdmin && selectOptions.orgOptions.length > 0) {
      // defineData.selectedOrgId = selectOptions.orgOptions[0].value;
      defineData.selectedOrgId = ssoStore.ssoData.data?.medinsId;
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
  getRoleList();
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
