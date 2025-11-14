<!--科室组织-->
<template>
  <div class="kszz">
    <div class="flex-1 flex flex-col h-full">
      <div class="flex gap-5 bg-[#F7F8FA] w-full" style="padding: 8px 16px">
        <div class="flex items-center">
          <div class="mr-2 text-nowrap">科室部门</div>
          <el-input v-model="filters.deptName" placeholder="请输入"></el-input>
        </div>

        <div class="flex items-center">
          <div class="mr-2 text-nowrap">状态</div>
          <el-select class="w-[100px]" placeholder="请输入" v-model="filters.status">
            <el-option v-for="i in statusOptions" :label="i.label" :value="i.value" :key="i.value"></el-option>
          </el-select>
        </div>

        <div class="flex items-center">
          <div class="mr-2 text-nowrap">创建日期</div>
          <el-date-picker v-model="filters.time" format="YYYY-MM-DD" value-format="YYYY-MM-DD" type="daterange"
            range-separator="~" start-placeholder="开始日期" end-placeholder="结束日期" />
        </div>

        <!--仅超级管理员显示-->
        <div v-if="ssoStore.ssoData.data.is_admin" class="flex items-center">
          <div class="mr-2 text-nowrap">机构</div>
          <el-select v-model="filters.medinsId" class="w-[200px]" @change="changejg">
            <el-option v-for="i in medinsOpstions" :label="i.medinsName" :value="i.medinsId" :key="i.medinsId"></el-option>
          </el-select>
        </div>

        <div>
          <el-button type="primary" @click="
            async () => {
              getList();
            }
          ">
            查询
          </el-button>
          <el-button @click="
            () => {
              handleResetFilter();
              // handleResetPage();
            }
          ">
            重置
          </el-button>
        </div>
      </div>

      <div class="flex items-center" style="padding: 12px 16px">
        <div class="bold">菜单列表</div>
        <div class="flex-1"></div>
        <div class="flex gap-2">
          <el-button type="primary" size="" @click="handleTb">同步</el-button>
          <el-button type="primary" size="" @click="addVisible = true">新增</el-button>
        </div>
      </div>

      <div class="flex-1" style="padding: 0 16px 16px 16px">
        <el-table :data="formData" height="100%" style="width: 100%" border row-key="deptId"
          :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
          <el-table-column type="index"></el-table-column>
          <el-table-column show-overflow-tooltip prop="deptName" label="科室组织名称" width=""></el-table-column>
          <el-table-column show-overflow-tooltip prop="deptCode" label="组织编码" width=""></el-table-column>
          <el-table-column show-overflow-tooltip prop="deptType" label="科室分类" width="">
            <template #default="{ row }">
              {{deptTypeOptions?.find((i) => i.value == row.deptType)?.label}}
            </template>
          </el-table-column>
          <el-table-column show-overflow-tooltip prop="orderNo" label="显示排序" width=""></el-table-column>
          <el-table-column show-overflow-tooltip prop="status" label="状态" width="">
            <template #default="{ row }">
              <MySwitch v-model="row.status" :http-request="updateStatus" :params="{ deptId: row.deptId }"
                content="确定要停用该科室吗？" @success="getList()"></MySwitch>
            </template>
          </el-table-column>
          <el-table-column show-overflow-tooltip prop="crteTime" label="创建时间" width=""></el-table-column>

          <el-table-column prop="" label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <el-button v-if="row.parentId !== '0'" type="primary" link size="small"
                @click="handleShowAdd({ ...row, editType: 'edit' })">编辑</el-button>
              <el-button type="primary" link size="small"
                @click="handleShowAdd({ editType: 'addChild', parentId: row.deptId })">新增子组织</el-button>
              <el-button v-if="row.parentId !== '0'" type="danger" link size="small"
                :disabled="row?.children?.length > 0" @click="handleDel(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!--<pagination-->
      <!--  :total="filters.total"-->
      <!--  :size="filters.pageSize"-->
      <!--  :page="filters.page"-->
      <!--  @on-change="-->
      <!--    ({ page, size }) => {-->
      <!--      filters.page = page;-->
      <!--      filters.pageSize = size;-->
      <!--    }-->
      <!--  "-->
      <!--&gt;</pagination>-->
    </div>

    <!--新增-->
    <add ref="addRef" v-if="addVisible" :medinsId="filters.medinsId" @success="
      () => {
        getList();
      }
    " @close="addVisible = false"></add>
  </div>
</template>

<script setup>
import Pagination from "@/components/pagination/index.vue";
import { nextTick, onMounted, ref, watchEffect } from "vue";
import { Search } from "@element-plus/icons-vue";
import Add from "./add.vue";
import { ElMessageBox, ElMessage } from "element-plus";
import { deleteDept, deptTreeList, updateStatus, webSysDeptSync } from "@/api/server/xtsz/ksgl.js";
import SearchSelectval from "@/components/searchSelectVal/index.vue";
import { basic_baseOrg_getOptionByJobNo } from "@/api/api.js";
import { useSso } from "@/stores/sso.js";
import MySwitch from "@/views/xtsz/kszz/mySwitch.vue";

const ssoStore = useSso();

const addVisible = ref(false);
const addRef = ref();

const getStatus = (status) => ({ true: "1", false: "0" })[status];

const changejg = (val) => {
  ssoStore.ssoData.data.medinsId = val;
};

const statusOptions = [
  { label: "启动", value: getStatus(true) },
  { label: "关闭", value: getStatus(false) }
];

const deptTypeOptions = [
  { label: "临床科室", value: "0" },
  { label: "收费科室", value: "1" },
  { label: "医保科室", value: "2" },
  { label: "管理部门", value: "3" },
  { label: "其他", value: "4" }
];

const filters = ref({
  // page: 1,
  // pageSize: 999,
  // total: 0,
  menuName: "",
  status: getStatus(true),
  time: [],
  startDate: "",
  endDate: "",
  medinsId: "" // 机构id 只有登陆用户为超管时必传
});

// 重置分页
const handleResetPage = () => {
  filters.value.page = 1;
  filters.value.pageSize = 10;
  filters.value.total = 0;
};

// 重置筛选项
const handleResetFilter = () => {
  filters.value.deptName = "";
  filters.value.status = getStatus(true);
  filters.value.time = [];
  filters.value.medinsId = ssoStore.ssoData.data.medinsId;
};

const formData = ref([]);

// 列表请求
const getList = async () => {
  const data = { ...filters.value };

  data.startDate = filters.value.time?.[0];
  data.endDate = filters.value.time?.[1];

  filters.value.medinsId;

  await nextTick();

  // admin时必传
  if (ssoStore?.ssoData?.data?.is_admin) {
    if (!filters.value.medinsId) return;
  }

  const res = await deptTreeList({
    ...data
  });
  formData.value = res.data;
};

watchEffect(() => {
  getList();
});

const handleShowAdd = async (row) => {
  addVisible.value = true;
  await Promise.resolve();
  addRef.value.setDefaultData(row);
};

const handleDel = (row) => {
  if (row.children && row.children.length > 0) {
    ElMessage.warning("请先删除该科室下级的科室数据!");
    return;
  }
  ElMessageBox.confirm("是否确认删除?", "提示", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    const res = await deleteDept({ deptId: row.deptId });
    if (res.code == 0) {
      ElMessage.success("删除成功");
      await getList();
    } else {
      ElMessage.error(res.msg);
    }
  });
};

const medinsOpstions = ref([]);

//同步
const handleTb = () => {
if (!filters.value.medinsId) {
  return ElMessage.warning('请选择所属机构后再同步');
}
const data = medinsOpstions.value?.find((item) => item.medinsId == filters.value.medinsId)
webSysDeptSync({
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
  if (ssoStore?.ssoData?.data?.is_admin) {
    basic_baseOrg_getOptionByJobNo().then((res) => {
      console.log('------------', res.data);

      medinsOpstions.value = res.data;
      filters.value.medinsId = ssoStore.ssoData.data.medinsId;
    });
  }
});
</script>

<style scoped lang="scss"></style>

<style lang="scss">
.kszz {
  .el-table .el-table__cell {
    height: 40px;
  }
}
</style>
