<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import Tree from "@/views/xtsz/components/tree.vue";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import WarehouseDialog from "./WarehouseDialog.vue";

const dialogRef = ref();
const treeRef = ref();
const currentWarehouse = ref("1");
const page = ref(1);
const pageSize = ref(20);
const defaultProps = { children: "children", label: "menuName" };

// 原型示例数据仅保存在当前页面内，不请求接口或写入本地存储。
const warehouses = ref([
  { id: "1", warehouseName: "检验科库房", warehouseCode: "JYK-01", level: "二级", storageCondition: "常温", manager: "XXX", phone: "XXXXXXXXX", parentWarehouse: "中心库房", enabled: true },
  { id: "2", warehouseName: "生化", warehouseCode: "JY-SH-01", level: "三级", storageCondition: "2-8°", manager: "XXX", phone: "XXXXXXXXX", parentWarehouse: "检验科库房", enabled: true }
]);

// 按上级库房生成目录，新增和编辑后同步更新节点名称与层级。
const getWarehouseNode = (item) => ({
  path: item.id,
  menuName: item.warehouseName,
  children: warehouses.value.filter((child) => child.parentWarehouse == item.warehouseName).map(getWarehouseNode)
});

// 未在列表中登记上级的仓库作为目录根节点。
const treeData = computed(() => warehouses.value.filter((item) => !warehouses.value.some((parent) => parent.warehouseName == item.parentWarehouse)).map(getWarehouseNode));
const columns = [
  { prop: "warehouseName", label: "仓库名称", minWidth: 160 },
  { prop: "warehouseCode", label: "仓库编码", minWidth: 150 },
  { prop: "level", label: "层级", width: 90 },
  { prop: "storageCondition", label: "存储条件", minWidth: 150 },
  { prop: "manager", label: "负责人", minWidth: 100 },
  { prop: "phone", label: "联系方式", minWidth: 150 },
  { prop: "operation", label: "操作", width: 180, fixed: "right", align: "center" }
];

// 根据目录选中项展示当前仓库及其各级下属仓库。
const filteredRows = computed(() => warehouses.value.filter((item) => {
  let warehouse = item;
  while (warehouse) {
    if (warehouse.id == currentWarehouse.value) return true;
    warehouse = warehouses.value.find((parent) => parent.warehouseName == warehouse.parentWarehouse);
  }
  return false;
}));

// 静态数据先筛选再分页，供通用表格直接展示。
const pageRows = computed(() => filteredRows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));

// 切换仓库节点时回到第一页。
const selectWarehouse = ({ data }) => {
  currentWarehouse.value = data.path;
  page.value = 1;
};

// 同步通用分页组件的页码和每页条数。
const changePage = ({ page: nextPage, size }) => {
  page.value = nextPage;
  pageSize.value = size;
};

// 保存新增或编辑的仓库，保留编辑前的启用状态。
const saveWarehouse = async (form) => {
  if (form.id) {
    const index = warehouses.value.findIndex((item) => item.id == form.id);
    const previousName = warehouses.value[index].warehouseName;
    warehouses.value[index] = form;
    // 仓库改名后同步下级仓库的上级名称，保持目录和列表一致。
    warehouses.value.forEach((item) => {
      if (item.parentWarehouse == previousName) item.parentWarehouse = form.warehouseName;
    });
  } else {
    const id = crypto.randomUUID();
    warehouses.value.push({ ...form, id });
    currentWarehouse.value = id;
  }
  page.value = 1;
  await nextTick();
  treeRef.value.setCurrent(currentWarehouse.value);
  ElMessage.success("保存成功");
};

// 默认选中科室库，展示自身和专业组仓库。
onMounted(async () => {
  await nextTick();
  currentWarehouse.value = "1";
  treeRef.value.setCurrent(currentWarehouse.value);
});
</script>

<template>
  <div class="h-full flex flex-col bg-white">
    <div class="flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb]">
      <div class="flex items-center gap-[16px]">
        <span class="text-[14px] font-bold text-[#303133]">仓库管理</span>
        <span class="text-[13px] text-[#909399]">三级库体系：中心库-科室库-专业组</span>
      </div>
      <el-button type="primary" @click="dialogRef.open()">新建仓库</el-button>
    </div>

    <div class="flex flex-1 min-h-0">
      <div class="w-[180px] shrink-0 border-r border-[#e5e6eb]">
        <Tree ref="treeRef" :tree-data="treeData" :props="defaultProps" node-key="path" @onClickNode="selectWarehouse" />
      </div>
      <div class="min-w-0 flex-1 flex flex-col gap-[8px] pt-[8px] px-[16px]">
        <div class="min-h-0 flex-1">
          <ShowTable :columns="columns" :data="pageRows" :index-type="false" :pagination-is-show="false" row-key="id">
            <template #operation="{ row }">
              <div class="flex items-center justify-center gap-[16px]">
                <el-switch v-model="row.enabled" inline-prompt active-text="启用" inactive-text="停用" :aria-label="`${row.warehouseName}启用状态`" />
                <el-button link type="primary" size="small" @click="dialogRef.open(row)">编辑</el-button>
              </div>
            </template>
          </ShowTable>
        </div>
        <Pagination :total="filteredRows.length" :page="page" :size="pageSize" @onChange="changePage" />
      </div>
    </div>

    <WarehouseDialog ref="dialogRef" :warehouses="warehouses" @save="saveWarehouse" />
  </div>
</template>
