<template>
  <div class="box-border h-full flex flex-col gap-[8px]">
    <div class="flex justify-between px-[16px] py-[8px]">
      <div class="mr-auto">
        <el-button type="primary" @click="add()">新增</el-button>
        <el-button @click="handleChangeStatus('1')" type="success" plain>启用</el-button>
        <el-button @click="handleChangeStatus('2')" type="warning" plain>停用</el-button>
      </div>
      <div class="flex items-center">
        <el-input v-model="dateil.match.queryStr" class="w-[480px]" clearable placeholder="请输入机构名称/拼音码" @change="seach" />
      </div>
    </div>
    <div class="flex-1 overflow-hidden flex flex-col px-[16px]">
      <el-table class="flex-1" ref="tableRef" :data="dateil.tableList" border @selection-change="handleSelectionChange" @row-click="rowClick">
        <el-table-column type="selection" width="40" align="center" />
        <el-table-column type="index" label="序号" width="50" align="center" />
        <el-table-column min-width="200" show-overflow-tooltip prop="code" label="机构编码" align="center" />
        <el-table-column min-width="160" show-overflow-tooltip prop="name" label="组织机构代码" align="center" />
        <el-table-column min-width="160" show-overflow-tooltip prop="name" label="机构名称" align="center" />
        <el-table-column min-width="160" show-overflow-tooltip prop="name" label="机构类别" align="center" />
        <el-table-column min-width="160" show-overflow-tooltip prop="name" label="机构等级" align="center" />
        <el-table-column min-width="160" show-overflow-tooltip prop="name" label="区域检验机构类型" align="center" />
        <el-table-column min-width="160" show-overflow-tooltip prop="name" label="联系人" align="center" />
        <el-table-column min-width="160" show-overflow-tooltip prop="name" label="联系方式" align="center" />
        <el-table-column min-width="160" show-overflow-tooltip prop="name" label="机构地址" align="center" />
        <el-table-column min-width="80" show-overflow-tooltip prop="status" label="状态" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.status === '1'" effect="plain" type="success">启用</el-tag>
            <el-tag v-if="row.status === '0'" effect="plain" type="danger">停用</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="100" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="edit(row)">编辑</el-button>
            <el-button link type="danger" size="small" @click="del(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <Pagination class="px-[8px]" :total="dateil.total" :page="dateil.match.currentPage" :size="dateil.match.pageSize" @onChange="onChange" />

    <el-dialog v-model="dateil.dialogVisible" :title="dateil.dialogTitle" width="600px" align-center @close="cancel" top="10vh">
      <el-form ref="formDataRef" :model="dateil.formData" label-width="auto" :rules="dateil.rules" class="h-[65vh] overflow-y-auto">
        <div class="!w-full flex flex-wrap justify-start gap-[0px]">
          <div class="w-[95%]">
            <el-form-item label="机构编码" prop="nickName">
              <el-input v-model="dateil.formData.nickName" placeholder="请输入" clearable />
            </el-form-item>
          </div>
          <div class="w-[95%]">
            <el-form-item label="组织机构代码" prop="userName">
              <el-input v-model="dateil.formData.userName" placeholder="请输入" clearable />
            </el-form-item>
          </div>
          <div class="w-[95%]">
            <el-form-item label="国家医保编码" prop="userName">
              <el-input v-model="dateil.formData.userName" placeholder="请输入" clearable />
            </el-form-item>
          </div>
          <div class="w-[95%]">
            <el-form-item label="机构名称" prop="userName">
              <el-input v-model="dateil.formData.userName" placeholder="请输入" clearable />
            </el-form-item>
          </div>
          <div class="w-[95%]">
            <el-form-item label="机构类别" prop="roleIdList">
              <el-select v-model="dateil.formData.roleIdList" placeholder="请输入" clearable multiple collapse-tags>
                <el-option v-for="item in options.roleList" :key="item.roleId" :label="item.roleName" :value="item.roleId" />
              </el-select>
            </el-form-item>
          </div>
          <div class="w-[95%]">
            <el-form-item label="机构等级" prop="roleIdList">
              <el-select v-model="dateil.formData.roleIdList" placeholder="请输入" clearable multiple collapse-tags>
                <el-option v-for="item in options.roleList" :key="item.roleId" :label="item.roleName" :value="item.roleId" />
              </el-select>
            </el-form-item>
          </div>
          <div class="w-[95%]">
            <el-form-item label="机构负责人" prop="userName">
              <el-input v-model="dateil.formData.userName" placeholder="请输入" clearable />
            </el-form-item>
          </div>
          <div class="w-[95%]">
            <el-form-item label="联系电话" prop="phonenumber">
              <el-input v-model="dateil.formData.phonenumber" placeholder="请输入" clearable />
            </el-form-item>
          </div>
          <div class="w-[95%]">
            <el-form-item label="区域检验机构类别" prop="phonenumber">
              <el-checkbox-group v-model="dateil.formData.type">
                <el-checkbox label="送出机构" value="1" />
                <el-checkbox label="接收机构" value="2" />
              </el-checkbox-group>
            </el-form-item>
          </div>
          <div class="w-[95%] xzhq">
            <el-form-item label="行政区划" prop="userName" class="flex flex-nowrap">
              <el-select v-model="dateil.formData.roleIdList" placeholder="请输入" clearable multiple collapse-tags>
                <el-option v-for="item in options.roleList" :key="item.roleId" :label="item.roleName" :value="item.roleId" />
              </el-select>
              <el-select v-model="dateil.formData.roleIdList" placeholder="请输入" clearable multiple collapse-tags>
                <el-option v-for="item in options.roleList" :key="item.roleId" :label="item.roleName" :value="item.roleId" />
              </el-select>
              <el-select v-model="dateil.formData.roleIdList" placeholder="请输入" clearable multiple collapse-tags>
                <el-option v-for="item in options.roleList" :key="item.roleId" :label="item.roleName" :value="item.roleId" />
              </el-select>
            </el-form-item>
          </div>
          <div class="w-[95%]">
            <el-form-item label="详细地址" prop="userName">
              <el-input v-model="dateil.formData.userName" placeholder="请输入" clearable />
            </el-form-item>
          </div>
          <div class="w-[95%]">
            <el-form-item label="是否启用" prop="status">
              <el-switch v-model="dateil.formData.status" active-value="1" inactive-value="0" />
            </el-form-item>
          </div>
        </div>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel()">取消</el-button>
          <el-button type="primary" @click="confirm()">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import Pagination from "@/components/pagination/index.vue";
import { dayjs, ElMessage, ElMessageBox } from "element-plus";
import { webSysUserPage, webSysUserSaveOrUpdate, webSysUserDelete, webSysUserFindById, webSysUserResetPassword, webSysUserSync } from "@/api/server/xtsz/yhgl.js";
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
    userType: [{ required: true, message: "不能为空", trigger: "change" }] //用户类型
  };
  return obj;
};
const MATCH = () => {
  let match = {
    currentPage: 1,
    pageSize: 20,
    queryStr: null, //用户姓名
    deptId: "", //科室组织
    statusList: ["1"], //状态 0启用1停用
    time: [] //时间
  };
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
    userType: "2", //用户类型
    status: "1", //状态
    type: []
  };
};

const formDataRef = ref();
const tableRef = ref();
const dateil = reactive({
  match: MATCH(),
  total: 0,
  tableList: [
    {
      code: "B2342",
      name: "医院",
      status: "1"
    }
  ],
  dialogVisible: false,
  dialogTitle: "新增机构",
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

// 查询
const seach = (reset = false) => {
  // 重置查询条件
  if (reset === true) dateil.match = MATCH();
  webSysUserPageApi();
};
// 新增
const add = async () => {
  dateil.dialogTitle = "新增机构";
  dateil.dialogVisible = true;
};
// 编辑
const edit = async (row) => {
  try {
    let res = await webSysUserFindById({ userId: row.userId });
    if (res.code === 0) {
      let { deptList, roleList, ...obj } = res.data;
      obj.deptIdList = deptList.map((item) => item.deptId);
      obj.roleIdList = roleList.map((item) => item.roleId);
      dateil.formData = obj;
      dateil.dialogTitle = "编辑机构";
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
onMounted(() => {
  //   webSysUserPageApi();
});
</script>

<style lang="scss" scoped>
::v-deep .xzhq .el-form-item__content{
   flex-wrap: nowrap; 
}
</style>
