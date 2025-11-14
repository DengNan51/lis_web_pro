<template>
  <div class="box-border flex flex-col gap-[8px]">
    <div class="flex flex-wrap gap-[8px] bg-[#f9fafb] px-[16px] py-[8px]">
      <div class="flex items-center">
        <el-text>用户姓名：</el-text>
        <el-input v-model="dateil.match.queryStr" class="w-[180px]" clearable placeholder="请输入" @change="seach" />
      </div>
      <div class="flex items-center" v-if="iscg()">
        <el-text>所属机构：</el-text>
        <el-select style="width: 240px" v-model="dateil.match.medinsId" placeholder="请输入" clearable @change="ssjg">
          <el-option v-for="item in options.ssjgList" :key="item.medinsId" :label="item.medinsName"
            :value="item.medinsId" />
        </el-select>
      </div>
      <div class="flex items-center">
        <el-text>科室组织：</el-text>
        <el-tree-select style="width: 180px" v-model="dateil.match.deptId" :data="options.kszzList" @change="seach"
          :props="{ label: 'deptName', children: 'children' }" node-key="deptId" placeholder="请选择"
          :render-after-expand="false" clearable default-expand-all check-strictly show-checkbox />
      </div>
      <div class="flex items-center">
        <el-text>状态：</el-text>
        <el-select v-model="dateil.match.statusList" class="w-[180px]" clearable multiple collapse-tags
          collapse-tags-tooltip @change="seach">
          <el-option value="0" label="停用" />
          <el-option value="1" label="启用" />
        </el-select>
      </div>
      <div class="flex items-center">
        <el-text>创建日期：</el-text>
        <el-date-picker style="width: 360px" v-model="dateil.match.time" type="datetimerange" start-placeholder="开始日期"
          end-placeholder="结束日期" :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 2, 1, 23, 59, 59)]"
          value-format="YYYY-MM-DD HH:mm:ss" date-format="YYYY-MM-DD" time-format="HH:mm:ss" @change="seach" />
      </div>
      <div class="mr-auto">
        <el-button type="primary" @click="seach()">查询</el-button>
        <el-button @click="seach(true)">重置</el-button>
      </div>
    </div>
    <div class="flex px-[16px]">
      <div class="text-[#333] text-base font-semibold flex items-center">用户列表</div>
      <div class="flex-1"></div>
      <el-button type="primary" @click="handleTb">同步</el-button>
      <el-button type="success" @click="add()">新增</el-button>
      <el-button type="danger" @click="delAll()">删除</el-button>
    </div>
    <div class="flex-1 overflow-hidden flex flex-col px-[16px]">
      <el-table class="flex-1" ref="tableRef" :data="dateil.tableList" border @selection-change="handleSelectionChange"
        @row-click="rowClick">
        <el-table-column type="selection" width="40" align="center" />
        <el-table-column type="index" label="序号" width="50" align="center" fixed="left">
          <template #default="{ $index }">
            {{ (dateil.match.currentPage - 1) * dateil.match.pageSize + $index + 1 }}
          </template>
        </el-table-column>
        <el-table-column width="200" show-overflow-tooltip prop="nickName" label="用户姓名" />
        <el-table-column width="160" show-overflow-tooltip prop="userName" label="工号" />
        <el-table-column show-overflow-tooltip prop="deptList" label="所属科室组织">
          <template #default="{ row }">
            {{row.deptList ? (row.deptList || []).map((item) => item.deptName).join("，") : null}}
          </template>
        </el-table-column>
        <el-table-column width="120" show-overflow-tooltip prop="phonenumber" label="手机号码" />
        <el-table-column width="80" show-overflow-tooltip prop="status" label="状态">
          <template #default="{ row }">
            <el-tag v-if="row.status === '1'" effect="plain" type="success">启用</el-tag>
            <el-tag v-if="row.status === '0'" effect="plain" type="danger">停用</el-tag>
          </template>
        </el-table-column>
        <el-table-column width="160" show-overflow-tooltip prop="createTime" label="创建时间">
          <template #default="{ row }">
            {{ null || dayjs(row.createTime).format("YYYY-MM-DD HH:mm:ss") }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160px" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="resetPwd(row)">重置密码</el-button>
            <el-button link :disabled="row.userId === '1'" type="primary" size="small"
              @click.stop="edit(row)">编辑</el-button>
            <el-button link :disabled="row.userId === '1'" type="danger" size="small" @click="del(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <Pagination class="px-[8px]" :total="dateil.total" :page="dateil.match.currentPage" :size="dateil.match.pageSize"
      @onChange="onChange" />

    <el-dialog v-model="dateil.dialogVisible" :title="dateil.dialogTitle" width="800px" align-center @close="cancel">
      <el-form ref="formDataRef" :model="dateil.formData" label-width="auto" :rules="dateil.rules">
        <div class="!w-full flex flex-wrap justify-start gap-[0px]">
          <div class="w-[50%]">
            <el-form-item label="用户姓名" prop="nickName">
              <el-input v-model="dateil.formData.nickName" placeholder="请输入" clearable />
            </el-form-item>
          </div>
          <div class="w-[50%]">
            <el-form-item label="工号" prop="userName">
              <el-input v-model="dateil.formData.userName" placeholder="请输入" clearable />
            </el-form-item>
          </div>
          <div class="w-[50%]">
            <el-form-item label="科室组织" prop="deptIdList">
              <el-tree-select v-model="dateil.formData.deptIdList" :data="options.kszzList" :render-after-expand="false"
                :props="{ label: 'deptName', children: 'children' }" @change="seach" node-key="deptId" placeholder="请选择"
                clearable multiple collapse-tags :max-collapse-tags="2" default-expand-all check-strictly
                show-checkbox />
            </el-form-item>
          </div>
          <div class="w-[50%]">
            <el-form-item label="手机号码" prop="phonenumber">
              <el-input v-model="dateil.formData.phonenumber" placeholder="请输入" clearable />
            </el-form-item>
          </div>
          <div class="w-[50%]">
            <el-form-item label="角色" prop="roleIdList">
              <el-select v-model="dateil.formData.roleIdList" placeholder="请输入" clearable multiple collapse-tags>
                <el-option v-for="item in options.roleList" :key="item.roleId" :label="item.roleName"
                  :value="item.roleId" />
              </el-select>
            </el-form-item>
          </div>
          <div class="w-[50%]" v-if="dateil.dialogTitle !== '编辑用户配置'">
            <el-form-item label="用户密码" prop="password">
              <el-input v-model="dateil.formData.password" placeholder="请输入" clearable />
            </el-form-item>
          </div>
          <div class="w-[50%]" v-if="iscg()">
            <el-form-item label="所属机构" prop="medinsId">
              <el-select v-model="dateil.formData.medinsId" placeholder="请输入" clearable>
                <el-option v-for="item in options.ssjgList" :key="item.medinsId" :label="item.medinsName"
                  :value="item.medinsId" />
              </el-select>
            </el-form-item>
          </div>
          <div class="w-[50%]">
            <el-form-item label="用户类型" prop="userType">
              <el-select v-model="dateil.formData.userType" placeholder="请输入" clearable>
                <!-- <el-option label="超管" value="0" /> -->
                <el-option label="平台" value="1" v-if="dateil.formData.medinsId === '2'" />
                <el-option label="机构" value="2" />
              </el-select>
            </el-form-item>
          </div>
          <div class="w-[50%]">
            <el-form-item label="状态" prop="status">
              <el-switch v-model="dateil.formData.status" active-value="1" inactive-value="0" />
            </el-form-item>
          </div>
        </div>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel()">取消</el-button>
          <el-button type="primary" @click="confirm()">确认</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import Pagination from "@/components/pagination/index.vue";
import { dayjs, ElMessage, ElMessageBox } from "element-plus";
import { webSysUserPage, webSysUserSaveOrUpdate, webSysUserDelete, webSysUserFindById, webSysUserResetPassword, webSysUserSync} from "@/api/server/xtsz/yhgl.js";
import { webSysDeptTreeList } from "@/api/server/xtsz/kszz.js";
import { basic_baseOrg_getOptionByJobNo } from "@/api/api.js";
import { querySysRoleListAll } from "@/api/server/xtsz/jsqx.js";

const RULES = () => {
  let obj = {
    nickName: [{ required: true, message: "不能为空", trigger: "blur" }], //姓名
    userName: [{ required: true, message: "不能为空", trigger: "blur" }], //工号
    deptIdList: [{ required: true, message: "不能为空", trigger: "change" }], //科室组织
    roleIdList: [{ required: true, message: "不能为空", trigger: "change" }], //角色
    password: [{ required: true, message: "不能为空", trigger: "blur" }], //用户密码
    medinsId: [{ required: true, message: "不能为空", trigger: "change" }], //所属机构
    userType: [{ required: true, message: "不能为空", trigger: "change" }] //用户类型
  };
  if (iscg()) delete obj.deptIdList;
  return obj;
};
const MATCH = () => {
  let match = {
    currentPage: 1,
    pageSize: 20,
    queryStr: null, //用户姓名
    deptId: "", //科室组织
    statusList: ["1"], //状态 0启用1停用
    medinsId: null, //所属机构
    time: [] //时间
  };
  // 获取用户登录数据
  let userInfo = JSON.parse(localStorage.getItem("user-info"));
  // 若是超管则需要传入机构id
  if (userInfo.data.is_admin) {
    match.medinsId = userInfo.data.medinsId;
    querySysRoleListAllApi(userInfo.data.medinsId)
  }
  return match;
};
const FORMDATA = () => {
  return {
    userId: null, //用户ID
    nickName: null, //姓名
    userName: null, //工号
    deptIdList: [], //科室组织
    phonenumber: null, //手机号码
    roleIdList: [], //角色id列表
    password: null, //密码
    medinsId: null, //机构id
    userType: "2", //用户类型
    status: "1" //状态
  };
};

const formDataRef = ref();
const tableRef = ref();
const dateil = reactive({
  match: MATCH(),
  total: 0,
  tableList: [],
  dialogVisible: false,
  dialogTitle: "新增用户配置",
  formData: FORMDATA(),
  rules: RULES(),
  userIds: []
});
const options = reactive({
  ssjgList: [], //所属机构
  kszzList: [], //科室组织
  roleList: [] //角色
});
// 分页器
const onChange = ({ page, size }) => {
  dateil.match.currentPage = page;
  dateil.match.pageSize = size;
  webSysUserPageApi();
};
const handleSelectionChange = (val) => {
  dateil.userIds = val.map((item) => item.userId);
};
const rowClick = (row) => {
  let state = dateil.userIds.some((i) => i === row.userId);
  tableRef.value.toggleRowSelection(row, !state);
};
// 是否是超管
function iscg() {
  // 获取用户登录数据
  let userInfo = JSON.parse(localStorage.getItem("user-info"));
  return userInfo.data.is_admin;
}
const ssjg = async (val) => {
  await webSysDeptTreeListApi(dateil.match.medinsId); //获取科室下拉列表
  // 查询
  seach();
};

// 查询
const seach = (reset = false) => {
  // 重置查询条件
  if (reset === true) dateil.match = MATCH();
  webSysUserPageApi();
};
// 新增
const add = async () => {
  await basic_baseOrg_getOptionByJobNoApi(); //获取所属机构列表
  await querySysRoleListAllApi(dateil.match.medinsId); //获取角色下拉列表
  await webSysDeptTreeListApi(dateil.match.medinsId); //获取科室下拉列表
  dateil.dialogTitle = "新增用户配置";
  dateil.dialogVisible = true;
};
// 编辑
const edit = async (row) => {
  try {
    await basic_baseOrg_getOptionByJobNoApi(); //获取所属机构列表
    await querySysRoleListAllApi(dateil.match.medinsId); //获取角色下拉列表
    await webSysDeptTreeListApi(dateil.match.medinsId); //获取科室下拉列表
    let res = await webSysUserFindById({ userId: row.userId });
    if (res.code === 0) {
      let { deptList, roleList, ...obj } = res.data;
      obj.deptIdList = deptList.map((item) => item.deptId);
      obj.roleIdList = roleList.map((item) => item.roleId);
      dateil.formData = obj;
      dateil.dialogTitle = "编辑用户配置";
      dateil.dialogVisible = true;
    }
  } catch (error) {
    console.error(error);
  }
};
// 删除
const del = (row) => {
  ElMessageBox.confirm("是否确认删除当前数据?", "提示", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(async () => {
      try {
        // let res = await webSysUserDelete({ userId: row.userId });
        let res = await webSysUserDelete([row.userId]);
        if (res.code === 0) {
          ElMessage.success("成功");
          await webSysUserPageApi();
        }
      } catch (error) {
        console.error(error);
      }
    })
    .catch(() => {
      ElMessage.info("撤销操作");
    });
};
// 批量删除
const delAll = () => {
  ElMessageBox.confirm("是否删除当前选中数据?", "提示", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(async () => {
      try {
        // let res = await webSysUserDelete({ userId: row.userId });
        let res = await webSysUserDelete(dateil.userIds);
        if (res.code === 0) {
          ElMessage.success("成功");
          await webSysUserPageApi();
        }
      } catch (error) {
        console.error(error);
      }
    })
    .catch(() => {
      ElMessage.info("撤销操作");
    });
};
// 重置密码
const resetPwd = (row) => {
  ElMessageBox.confirm(
    `请确认时否重置用户“${row.nickName}”的密码为123456`,
    '注意',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(async() => {
      try {
        let res = await webSysUserResetPassword({ userId: row.userId });
        if (res.code === 0) {
          ElMessage.success('重置成功! 重置密码为123456');
        }
      } catch (error) {
        console.error(error);
      }
    })
    .catch(() => {
      ElMessage.info('撤销操作');
    })
};

// 确认
const confirm = () => {
  formDataRef.value.validate(async (valid, fields) => {
    if (valid) {
      let { userId, password, ...obj } = dateil.formData;
      if (dateil.dialogTitle === "编辑用户配置") {
        obj.userId = userId;
      }
      if (dateil.dialogTitle === "新增用户配置") {
        obj.password = password;
      }
      try {
        let res = await webSysUserSaveOrUpdate(obj);
        await webSysUserPageApi();
        ElMessage.success("成功");
        formDataRef.value.resetFields();
        dateil.dialogVisible = false;
      } catch (error) {
        console.error(error);
      }
    } else {
      console.error(fields);
    }
  });
};
// 取消
const cancel = () => {
  formDataRef.value.resetFields();
  dateil.dialogVisible = false;
  dateil.formData = FORMDATA();
};

// 获取table list
async function webSysUserPageApi() {
  try {
    let { time, ...match } = dateil.match;
    if (time && time.length !== 0) {
      match.startDate = time[0];
      match.endDate = time[1];
    }
    // 开始查询
    let res = await webSysUserPage(match);
    if (res.code === 0) {
      dateil.tableList = res.data.result;
      dateil.total = res.data.total;
    }
  } catch (error) {
    console.error(error);
  }
}
// 获取所属机构列表
async function basic_baseOrg_getOptionByJobNoApi() {
  try {
    let res = await basic_baseOrg_getOptionByJobNo();
    if (res.code === 200 || 0) {
      options.ssjgList = res.data;
    }
  } catch (error) {
    console.error(error);
  }
}
// 获取科室树列表
async function webSysDeptTreeListApi(medinsId = null) {
  try {
    let obj = { status: "1" };
    // 获取用户登录数据
    let userInfo = JSON.parse(localStorage.getItem("user-info"));
    // 若是超管则需要传入机构id
    if (userInfo.data.is_admin) {
      obj.medinsId = userInfo.data.medinsId;
    }
    if (medinsId) {
      obj.medinsId = medinsId;
    }
    let res = await webSysDeptTreeList(obj);
    if (res.code === 0) {
      options.kszzList = res.data;
    }
  } catch (error) {
    console.error(error);
  }
}
// 获取角色下拉列表
async function querySysRoleListAllApi(medinsId = null) {
  try {
    let obj = {
      removeAdminFlag: "1" //不返回admin数据
    };
    // 获取用户登录数据
    let userInfo = JSON.parse(localStorage.getItem("user-info"));
    // 若是超管则需要传入机构id
    if (userInfo.data.is_admin) {
      obj.medinsId = userInfo.data.medinsId;
    }
    if (medinsId) {
      obj.medinsId = medinsId;
    }
    let res = await querySysRoleListAll(obj);
    if (res.code === 200 || res.code === 0) {
      options.roleList = res.data;
    }
  } catch (error) {
    console.error(error);
  }
}

//同步
const handleTb = () => {
if (!dateil.match.medinsId) {
  return ElMessage.warning('请选择所属机构后再同步');
}
const data = options.ssjgList?.find((item) => item.medinsId == dateil.match.medinsId)
webSysUserSync({
  medinsCode:data.medinsCode,
  medinsId:data.medinsId,
  medinsName:data.medinsName,
}).then((res) => {
  if (res.code == '0') {
    ElMessage.success('同步成功');
  }
})
console.log(data,'dataaaaa');
}
onMounted(() => {
  basic_baseOrg_getOptionByJobNoApi();
  webSysDeptTreeListApi();
  webSysUserPageApi();
});
</script>

<style lang="scss" scoped></style>
