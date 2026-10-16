<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import Tree from "@/views/xtsz/components/tree.vue";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import ProductDialog from "./ProductDialog.vue";

const dialogRef = ref();
const keyword = ref("");
const category = ref("试剂");
const profession = ref("生化");
const page = ref(1);
const pageSize = ref(20);
const categories = ["试剂", "耗材", "质控品", "校准品"];
// 按确认结果保留原型表单的专业选项，与左侧专业目录分别配置。
const professionOptions = categories.map((value) => ({ label: value, value }));
const professions = ["生化", "免疫", "临检"];
const defaultProps = { children: "children", label: "menuName" };
const treeData = ref(categories.map((name) => ({
  path: name,
  menuName: name,
  category: name,
  children: professions.map((item) => ({ path: `${name}-${item}`, menuName: item, category: name, profession: item }))
})));

// 使用原型商品示例，缺少内容的字段保持空白，修改仅保存在当前页面。
const products = ref([
  { id: "1", productName: "谷丙转氨酶测定试剂盒", productCode: "SJ-SH-01", shortName: "ALT", category: "试剂", profession: "生化", specification: "200人份/盒", packageUnit: "盒", conversionRatio: "1：200", enabled: true },
  { id: "2", productName: "谷草转氨酶测定试剂盒", productCode: "SJ-SH-02", shortName: "AST", category: "试剂", profession: "生化", enabled: true },
  { id: "3", productName: "游离三碘甲状腺原氨酸测定试剂盒", productCode: "SJ-MY-01", shortName: "FT3", category: "试剂", profession: "免疫", enabled: true },
  { id: "4", productName: "游离甲状腺素测定试剂盒", productCode: "SJ-MY-02", category: "试剂", profession: "免疫", enabled: true },
  { id: "5", productName: "生化分析仪用清洗液", productCode: "HC-SH-01", shortName: "清洗液", category: "耗材", profession: "生化", packageUnit: "桶", enabled: true }
]);
const columns = [
  { prop: "productName", label: "商品名称", minWidth: 260 },
  { prop: "productCode", label: "商品编码", minWidth: 140 },
  { prop: "shortName", label: "简称", minWidth: 100 },
  { prop: "category", label: "分类", minWidth: 90 },
  { prop: "profession", label: "专业", minWidth: 90 },
  { prop: "specification", label: "规格", minWidth: 150 },
  { prop: "packageUnit", label: "包装", minWidth: 90 },
  { prop: "conversionRatio", label: "换算比", minWidth: 100 },
  { prop: "registrationNo", label: "注册证号", minWidth: 160 },
  { prop: "supplier", label: "供应商", minWidth: 160 },
  { prop: "openBottleExpiry", label: "开瓶后效期", minWidth: 130 },
  { prop: "storageCondition", label: "存储条件", minWidth: 150 },
  { prop: "operation", label: "操作", width: 180, fixed: "right", align: "center" }
];

// 分类节点展示该分类全部专业，专业节点进一步筛选商品。
const filteredRows = computed(() => products.value.filter((item) => {
  const text = keyword.value.trim().toLowerCase();
  return item.category == category.value && (!profession.value || item.profession == profession.value)
    && (!text || [item.productName, item.productCode, item.shortName].filter(Boolean).join(" ").toLowerCase().includes(text));
}));

// 对筛选后的商品进行本地分页。
const pageRows = computed(() => filteredRows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));

// 目录切换后回到第一页。
const selectCategory = ({ data }) => {
  category.value = data.category;
  profession.value = data.children ? "" : data.profession;
  page.value = 1;
};

// 搜索条件变动时重置页码。
const resetPage = () => {
  page.value = 1;
};

// 同步分页组件状态。
const changePage = ({ page: nextPage, size }) => {
  page.value = nextPage;
  pageSize.value = size;
};

// 保存商品后保留当前目录，回到第一页查看对应分类的数据。
const saveProduct = (form) => {
  if (form.id) {
    const index = products.value.findIndex((item) => item.id == form.id);
    products.value[index] = form;
  } else {
    products.value.push({ ...form, id: crypto.randomUUID() });
  }
  page.value = 1;
  ElMessage.success("保存成功");
};
</script>

<template>
  <div class="h-full flex flex-col bg-white">
    <div class="flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb]">
      <div class="flex items-center gap-[16px]">
        <span class="text-[14px] font-bold text-[#303133]">商品字典管理</span>
        <span class="text-[13px] text-[#909399]">试剂/耗材/质控品/校准品</span>
      </div>
      <div class="flex items-center gap-[12px]">
        <el-input v-model="keyword" placeholder="请输入商品名称/编码/简称" clearable class="!w-[240px]" @input="resetPage" @clear="resetPage" />
        <el-button type="primary" @click="dialogRef.open()">新建商品</el-button>
      </div>
    </div>
    <div class="flex flex-1 min-h-0">
      <div class="w-[180px] shrink-0 border-r border-[#e5e6eb]">
        <Tree :tree-data="treeData" :props="defaultProps" node-key="path" @onClickNode="selectCategory" />
      </div>
      <div class="min-w-0 flex-1 flex flex-col gap-[8px] pt-[8px] px-[16px]">
        <div class="min-h-0 flex-1">
          <ShowTable :columns="columns" :data="pageRows" :index-type="false" :pagination-is-show="false" row-key="id">
            <template #operation="{ row }">
              <div class="flex items-center justify-center gap-[16px]">
                <el-switch v-model="row.enabled" inline-prompt active-text="启用" inactive-text="停用" :aria-label="`${row.productName}启用状态`" />
                <el-button link type="primary" size="small" @click="dialogRef.open(row)">编辑</el-button>
              </div>
            </template>
          </ShowTable>
        </div>
        <Pagination :total="filteredRows.length" :page="page" :size="pageSize" @onChange="changePage" />
      </div>
    </div>
    <ProductDialog ref="dialogRef" :profession-options="professionOptions" @save="saveProduct" />
  </div>
</template>
