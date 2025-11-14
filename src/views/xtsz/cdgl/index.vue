<!--菜单管理-->
<template>
  <div class="cdgl">
    <div class="flex-1 flex flex-col h-full">
      <div class="flex gap-5 bg-[#F7F8FA] w-full" style="padding: 8px 16px">
        <div class="flex items-center">
          <div class="mr-2 text-nowrap">菜单名称</div>
          <el-input v-model="filters.menuName" placeholder="请输入"></el-input>
        </div>

        <div class="flex items-center">
          <div class="mr-2 text-nowrap">状态</div>
          <el-select class="w-[100px]" placeholder="请输入" v-model="filters.status">
            <el-option v-for="i in statusOptions" :key="i.value" :label="i.label" :value="i.value"></el-option>
          </el-select>
        </div>

        <div class="flex items-center">
          <div class="mr-2 text-nowrap">创建日期</div>
          <el-date-picker v-model="filters.time" format="YYYY-MM-DD" value-format="YYYY-MM-DD" type="daterange" range-separator="~" start-placeholder="开始日期" end-placeholder="结束日期" />
        </div>

        <!--仅超级管理员显示-->
        <div v-if="ssoStore.ssoData.data.is_admin" class="flex items-center">
          <div class="mr-2 text-nowrap">机构</div>
          <el-select v-model="filters.medinsId" class="w-[200px]">
            <el-option v-for="i in medinsOpstions" :key="i.medinsId" :label="i.medinsName" :value="i.medinsId"></el-option>
          </el-select>
        </div>

        <div>
          <el-button
            type="primary"
            @click="
              async () => {
                getList();
              }
            "
          >
            查询
          </el-button>
          <el-button
            @click="
              () => {
                handleResetFilter();
                // handleResetPage();
              }
            "
          >
            重置
          </el-button>
        </div>
      </div>

      <div class="flex items-center" style="padding: 12px 16px">
        <div class="bold">菜单列表</div>
        <div class="flex-1"></div>
        <div class="flex gap-2">
          <el-button type="primary" size="" @click="addVisible = true">新增</el-button>
        </div>
      </div>

      <div class="flex-1 overflow-hidden" style="padding: 0 16px 16px 16px">
        <el-table :data="formData" height="100%" style="width: 100%" border row-key="menuId" :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
          <el-table-column type="index"></el-table-column>
          <el-table-column show-overflow-tooltip prop="menuName" label="菜单名称" width=""></el-table-column>
          <el-table-column show-overflow-tooltip prop="perms" label="权限字符" width=""></el-table-column>
          <el-table-column show-overflow-tooltip prop="menuType" label="菜单类型" width="">
            <template #default="{ row }">
              {{ menuTypeOptions?.find((i) => i.value == row.menuType)?.label }}
            </template>
          </el-table-column>
          <el-table-column show-overflow-tooltip prop="orderNum" label="显示排序" width=""></el-table-column>
          <el-table-column show-overflow-tooltip prop="component" label="路径" width=""></el-table-column>
          <el-table-column show-overflow-tooltip prop="status" label="状态" width="80">
            <template #default="{ row }">
              <MySwitch
                v-model="row.status"
                :http-request="updateStatus"
                :params="{ menuId: row.menuId }"
                content="确定要停用该菜单吗？"
                @success="
                  () => {
                    getList();
                  }
                "
              ></MySwitch>
            </template>
          </el-table-column>
          <el-table-column show-overflow-tooltip prop="crteTime" label="创建时间" width="160"></el-table-column>

          <el-table-column show-overflow-tooltip prop="" label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="handleShowAdd({ ...row, editType: 'edit' })">编辑</el-button>
              <el-button type="primary" link size="small" @click="handleShowAdd({ editType: 'addChild', parentId: row.menuId, menuType: '1' })" :disabled="row.menuType == '2'">新增子菜单</el-button>
              <el-button type="danger" link size="small" @click="handleDel(row)">删除</el-button>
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
    <add
      ref="addRef"
      v-if="addVisible"
      :medinsId="filters.medinsId"
      @success="
        () => {
          getList();
        }
      "
      @close="addVisible = false"
    ></add>
  </div>
</template>

<script setup>
import Pagination from "@/components/pagination/index.vue";
import { nextTick, onMounted, ref, watchEffect } from "vue";
import { Search } from "@element-plus/icons-vue";
import Add from "./add.vue";
import { ElMessageBox, ElMessage } from "element-plus";
import { deleteMenu, menuTreeList, updateStatus } from "@/api/server/xtsz/cdgl.js";
import { basic_baseOrg_getOptionByJobNo } from "@/api/api.js";
import { useSso } from "@/stores/sso.js";
import MySwitch from "@/views/xtsz/kszz/mySwitch.vue";

const ssoStore = useSso();

const addVisible = ref(false);
const addRef = ref();

const getStatus = (status) => ({ true: "1", false: "0" })[status];

const statusOptions = [
  { label: "启动", value: getStatus(true) },
  { label: "关闭", value: getStatus(false) }
];

const menuTypeOptions = [
  { label: "一级菜单", value: "0" },
  { label: "二级菜单", value: "1" },
  { label: "按钮", value: "2" }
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
  filters.value.menuName = "";
  filters.value.status = getStatus(true);
  filters.value.time = [];
  filters.value.medinsId = ssoStore.ssoData.data?.medinsId;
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

  const res = await menuTreeList({
    ...data
  });

  const sortFun = (arr = []) => {
    arr.sort((a, b) => a.orderNum - b.orderNum);
    arr = arr?.map((item) => {
      if (item.children && item.children?.length > 0) {
        sortFun(item.children);
      }
      return item;
    });
    return arr;
  };

  if (res.code == 0) {
    formData.value = sortFun(res.data);
  }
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
    ElMessage.warning("请先删除该菜单下属的菜单数据");
    return;
  }

  ElMessageBox.confirm("是否确认删除?", "提示", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    const res = await deleteMenu({ menuId: row.menuId });
    if (res.code == 0) {
      ElMessage.success("删除成功");
      await getList();
    } else {
      ElMessage.error(res.msg);
    }
  });
};

const medinsOpstions = ref([]);

onMounted(() => {
  if (ssoStore.ssoData.data?.is_admin) {
    basic_baseOrg_getOptionByJobNo().then((res) => {
      medinsOpstions.value = res.data;
      filters.value.medinsId = ssoStore.ssoData.data?.medinsId;
    });
  }
});
</script>

<style scoped lang="scss"></style>

<style lang="scss">
.cdgl {
  .el-table .el-table__cell {
    height: 40px;
  }
}
</style>
