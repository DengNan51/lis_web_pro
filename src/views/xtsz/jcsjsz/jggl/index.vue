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

    <FormDialog v-model="dateil.dialogVisible" :title="dateil.dialogTitle" :rules="dateil.rules" :formData="dateil.formData" @saved="onDialogSaved" />
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import Pagination from "@/components/pagination/index.vue";
import { dayjs, ElMessage, ElMessageBox } from "element-plus";
import {
  getPrganizationPage, //  分页查询机构列表
  getPrganizationPageDetails, //  根据ID查询机构
  addPrganization, //  新增机构
  updatePrganization, //  修改机构
  deletePrganization, //  删除机构
  getPrganizationEnable, //  批量启用机构
  getPrganizationDisable //  批量停用机构
} from "@/api/server/xtsz/jcsjsz/jggl.js";
import { webSysDeptTreeList } from "@/api/server/xtsz/kszz.js";
import { basic_baseOrg_getOptionByJobNo } from "@/api/api.js";
import { querySysRoleListAll } from "@/api/server/xtsz/jsqx.js";
import FormDialog from "./formDialog.vue";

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
    orgCode: '', //机构编码
    organizationCode: '', //组织机构代码
    nationalInsuranceCode: '', //国家医保编码
    orgName: '', //机构名称
    orgCategory: '', //机构类别
    orgLevel:'', //机构等级
    orgLeader: '', //机构负责人
    contactPhone: "", //联系电话
    regionalLabCategory:[], //区域检验机构类别
    province:'', //地址省
    city:'', //地址市
    district:'', //地址区
    address:'', //详细地址
    status: "1", //是否启用
  };
};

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
      let {...obj } = res.data;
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

// 子组件保存完成回调：刷新列表并重置表单
const onDialogSaved = async () => {
  await webSysUserPageApi();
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
::v-deep .xzhq .el-form-item__content {
  flex-wrap: nowrap;
}
</style>
