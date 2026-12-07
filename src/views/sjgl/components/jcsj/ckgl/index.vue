<script setup>
import { nextTick, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import Tree from "@/views/xtsz/components/tree.vue";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import WarehouseDialog from "./WarehouseDialog.vue";
import { disableWarehouses, enableWarehouses, getReagentEnums, getWarehousePage, getWarehouseTree } from "@/api/server/sjgl/reagentBaseData";

const dialogRef = ref();
const treeRef = ref();
const treeData = ref([]);
const currentWarehouse = ref(null);
const rows = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(20);
const loading = ref(false);
const levelOptions = ref([]);
const storageOptions = ref([]);
const defaultProps = { children: "children", label: "menuName" };

const columns = [
  { prop: "warehouseName", label: "仓库名称", minWidth: 160 },
  { prop: "warehouseCode", label: "仓库编码", minWidth: 150 },
  { prop: "levelName", label: "层级", width: 90 },
  { prop: "storageConditionName", label: "存储条件", minWidth: 150 },
  { prop: "managerName", label: "负责人", minWidth: 100 },
  { prop: "phone", label: "联系方式", minWidth: 150 },
  { prop: "parentName", label: "上级库房", minWidth: 150 },
  { prop: "status", label: "状态", width: 100, fixed: "right", align: "center" },
  { prop: "operation", label: "操作", width: 80, fixed: "right", align: "center" }
];

// 接口返回的仓库树转换为通用目录树节点，停用的仓库在名称后标注。
const toTreeNode = (item) => ({
  path: item.id,
  menuName: item.status == 1 ? item.warehouseName : `${item.warehouseName}（停用）`,
  children: (item.children || []).map(toTreeNode)
});

// 刷新目录树，当前选中的仓库不存在时默认选中第一个根节点。
const loadTree = async () => {
  const res = await getWarehouseTree();
  treeData.value = (res.data || []).map(toTreeNode);
  const exists = (nodes) => nodes.some((node) => node.path == currentWarehouse.value || exists(node.children));
  if (currentWarehouse.value == null || !exists(treeData.value)) {
    currentWarehouse.value = treeData.value[0]?.path ?? null;
  }
  await nextTick();
  if (currentWarehouse.value != null) treeRef.value?.setCurrent(currentWarehouse.value);
};

// 查询选中仓库及其各级下属仓库，未选中时查询全部。
const loadPage = async () => {
  loading.value = true;
  try {
    const res = await getWarehousePage({ pageNum: page.value, pageSize: pageSize.value, warehouseId: currentWarehouse.value });
    rows.value = res.data?.records || [];
    total.value = res.data?.total || 0;
  } finally {
    loading.value = false;
  }
};

// 切换仓库节点时回到第一页。
const selectWarehouse = ({ data }) => {
  currentWarehouse.value = data.path;
  page.value = 1;
  loadPage();
};

// 同步通用分页组件的页码和每页条数。
const changePage = ({ page: nextPage, size }) => {
  page.value = nextPage;
  pageSize.value = size;
  loadPage();
};

// 启停请求失败时恢复开关，成功后刷新仓库树和当前页。
const changeStatus = async (row, value) => {
  try {
    await (value == 1 ? enableWarehouses : disableWarehouses)({ ids: [row.id] });
  } catch (e) {
    row.status = value == 1 ? 0 : 1;
    return;
  }
  ElMessage.success(value == 1 ? "启用成功" : "停用成功");
  await Promise.all([loadTree(), loadPage()]);
};

// 保存后刷新目录和列表。
const afterSave = async () => {
  await loadTree();
  page.value = 1;
  await loadPage();
};

onMounted(async () => {
  const enums = await getReagentEnums();
  levelOptions.value = enums.ReagentWarehouseLevelEnum;
  storageOptions.value = enums.ReagentStorageConditionEnum;
  await loadTree();
  await loadPage();
});
</script>

<template>
  <div class="h-full flex flex-col bg-white">
    <!-- 基础数据页标题栏统一高度、间距和文字行高。 -->
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="flex items-center gap-[16px]">
        <span class="text-[14px] font-bold text-[#303133]">仓库管理</span>
        <!--<span class="text-[13px] text-[#909399]">三级库体系：中心库-科室库-专业组</span>-->
      </div>
      <el-button type="primary" @click="dialogRef.open()">新建仓库</el-button>
    </div>

    <div class="flex flex-1 min-h-0">
      <div class="w-[180px] shrink-0 border-r border-[#e5e6eb]">
        <Tree ref="treeRef" :tree-data="treeData" :props="defaultProps" node-key="path" :expand-on-click-node="false" @onClickNode="selectWarehouse" />
      </div>
      <div class="min-w-0 flex-1 flex flex-col gap-[8px] pt-[8px] px-[16px]">
        <div class="min-h-0 flex-1" v-loading="loading">
          <ShowTable :columns="columns" :data="rows" :index-type="false" :pagination-is-show="false" row-key="id">
            <template #status="{ row }">
              <!-- 表格列初始化会传入空行，仅为实际仓库行创建开关。 -->
              <el-switch v-if="row.id" v-model="row.status" :active-value="1" :inactive-value="0" :aria-label="`${row.warehouseName}启用状态`" @change="(value) => changeStatus(row, value)" />
            </template>
            <template #operation="{ row }">
              <el-button link type="primary" size="small" @click="dialogRef.open(row)">编辑</el-button>
            </template>
          </ShowTable>
        </div>
        <Pagination :total="total" :page="page" :size="pageSize" @onChange="changePage" />
      </div>
    </div>

    <WarehouseDialog ref="dialogRef" :level-options="levelOptions" :storage-options="storageOptions" @saved="afterSave" />
  </div>
</template>
