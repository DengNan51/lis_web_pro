<template>
  <div class="jsqx h-full">
    <div class="pl-[12px] pt-[12px] flex flex-col flex-1 overflow-hidden">
      <div class="flex justify-between">
        <div class="flex">
          <el-button type="primary" icon="Plus" @click="handleAddRole">新增</el-button>
          <el-button type="danger" plain @click="handleDelete()">删除</el-button>
        </div>
          <div class="flex flex-wrap mb-2.5">
          <el-input class="w-[200px]" placeholder="请输入角色名称/拼音码" suffix-icon="Search" v-model="state.keyword" @change="getRoleList" clearable />
        </div>
      </div>
      <div class="flex-1 mt-2 flex flex-col overflow-auto">
        <el-table ref="tableRef" :data="state.leftTableData" style="width: 100%" height="100%" highlight-current-row border @row-click="handleRowClick">
          <el-table-column type="index" label="序号" width="50" align="center" />
          <el-table-column prop="roleCode" label="编码" show-overflow-tooltip />
          <el-table-column prop="orgName" label="所属机构" show-overflow-tooltip />
          <el-table-column prop="roleName" label="角色名称" show-overflow-tooltip />
          <el-table-column prop="description" label="描述" show-overflow-tooltip />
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
          <JBXX v-if="activeName === 'jbxx'" :params="jcxxParams" @refreshRoleList="refreshRoleListChange" />
        </el-tab-pane>
        <el-tab-pane label="菜单权限" name="cdqx" :lazy="true" class="h-[100%]" :disabled="!state.currentRow?.id">
          <CDQX ref="cdqxRef" v-if="activeName === 'cdqx'" :params="cdqxParams" @refreshRoleList="refreshRoleListChange('cdqx')" />
        </el-tab-pane>
        <el-tab-pane label="绑定用户" name="bdyh" :lazy="true" class="h-[100%]" :disabled="!state.currentRow?.id">
          <BDYH v-if="activeName === 'bdyh'" :params="bdyhParams" />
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
import {
  getRolePage, //分页查询角色列表
  getRolePageDetails, //根据ID查询角色
  addRow, //新增角色
  updateRole, //修改角色
  deleteRole, //删除角色
  getRoleBindUsers, //角色绑定用户（批量）
  getRoleUnbindUsers, //角色解绑用户（批量）
  getUsers, //查询角色绑定的用户列表
} from "@/api/server/xtsz/jcsjsz/jsgl.js";
import JBXX from "@/views/xtsz/jcsjsz/jsgl/components/jbxx.vue";
import CDQX from "@/views/xtsz/jcsjsz/jsgl/components/cdqx.vue";
import BDYH from "@/views/xtsz/jcsjsz/jsgl/components/bdyy.vue";
import Pagination from "@/components/pagination/index.vue";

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
const tableRef = ref();
const state = reactive({
  leftTableData: [],
  keyword: "",
  currentRow: null // 存储当前选中的行数据
});

const cdqxRef = ref(null)
//子组件通知刷新父组件
const refreshRoleListChange = async (val) => {
  console.log("currentRoleId.value", currentRoleId.value);
  await getRoleList();
  nextTick(() => {
    // 回显选中数据
    let row = state.leftTableData.find((item) => item.id === currentRoleId.value);
    tableRef.value.setCurrentRow(row);
    if (val == 'cdqx') {
    cdqxRef?.value.setTreeCheckedKeys();
    }
  });
};

// 菜单权限参数
const cdqxParams = computed(() => ({
  id: currentRoleId.value,
}));

// 基础数据参数
const jcxxParams = computed(() => ({
  id: currentRoleId.value,
  currentRow:state.currentRow,
}));
// 绑定用户参数
const bdyhParams = computed(() => ({
  id: currentRoleId.value,
}));

// 当前选中角色roleId
const currentRoleId = ref(null);

const paginationInfo = reactive({
  total: 0,
  pageNum: 1,
  pageSize: 20
});

const paginationChange = ({ page, size }) => {
  paginationInfo.pageNum = page;
  paginationInfo.pageSize = size;
  getRoleList();
};

//新增角色
const isAdd = ref(false)
const handleAddRole = () => {
  tableRef.value?.setCurrentRow();
  state.currentRow = {id:null,roleCode:'',roleName:'',description:'',status:1}
  isAdd.value = true
  activeName.value = "jbxx"
};


// 删除操作
const handleDelete = () => {
  if (!state.currentRow?.id) {
    return ElMessage.warning("请选择要删除的角色数据");
  }
  ElMessageBox.confirm(`确定删除角色"${state.currentRow.roleName}"吗？`, "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(() => {
      deleteRole({id:state.currentRow.id})
        .then((res) => {
          if (res.code == 200) {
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
  currentRoleId.value = row.id; // 更新当前选中的角色Id
  state.currentRow = row; // 保存当前行数据
};

// 获取左侧表格数据
const getRoleList = async () => {
  const params = {
    pageNum: paginationInfo.pageNum,
    pageSize: paginationInfo.pageSize,
    keyword: state.keyword,
  };
  await getRolePage(params)
    .then((res) => {
      state.leftTableData = res.data.records;
      paginationInfo.total = Number(res.data.total);
      // 保留当前选中行（如果有）
      if (state.currentRow) {
        const currentRowId = state.currentRow.id;
        const newRow = state.leftTableData.find((row) => row.id === currentRowId);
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

onMounted(async () => {
  currentRoleId.value = null;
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
