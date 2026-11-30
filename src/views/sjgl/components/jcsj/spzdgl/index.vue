<script setup>
import { nextTick, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import Tree from "@/views/xtsz/components/tree.vue";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import ProductDialog from "./ProductDialog.vue";
import { disableProducts, downloadProductImportTemplate, enableProducts, getProductPage, getProductProfessionOptions, getReagentEnums, importProducts } from "@/api/server/sjgl/reagentBaseData";

const dialogRef = ref();
const treeRef = ref();
const importVisible = ref(false);
const importFile = ref();
const importing = ref(false);
const keyword = ref("");
const category = ref("");
const profession = ref("");
const page = ref(1);
const pageSize = ref(20);
const rows = ref([]);
const total = ref(0);
const loading = ref(false);
const categoryOptions = ref([]);
const professionOptions = ref([]);
const storageOptions = ref([]);
const treeData = ref([]);
const defaultProps = { children: "children", label: "menuName" };
let searchTimer = null;

const columns = [
  { prop: "productName", label: "商品名称", minWidth: 260 },
  { prop: "productCode", label: "商品编码", minWidth: 140 },
  { prop: "shortName", label: "简称", minWidth: 100 },
  { prop: "categoryName", label: "分类", minWidth: 90 },
  { prop: "professionName", label: "专业", minWidth: 90 },
  { prop: "specification", label: "规格", minWidth: 150 },
  { prop: "packageUnit", label: "包装", minWidth: 90 },
  { prop: "conversionRatio", label: "换算比", minWidth: 100 },
  { prop: "registrationNo", label: "注册证号", minWidth: 160 },
  { prop: "manufacturer", label: "生产厂家", minWidth: 160 },
  { prop: "storageConditionName", label: "存储条件", minWidth: 150 },
  { prop: "operation", label: "操作", width: 160, fixed: "right", align: "center" }
];

// 目录按商品分类展开，子节点使用 LIS 专业组。
const buildTree = () => {
  treeData.value = categoryOptions.value.map((cat) => ({
    path: cat.value,
    menuName: cat.label,
    category: cat.value,
    children: professionOptions.value.map((prof) => ({ path: `${cat.value}-${prof.value}`, menuName: prof.label, category: cat.value, profession: prof.value }))
  }));
};

// 分类节点查询该分类全部专业，专业节点进一步筛选。
const loadPage = async () => {
  loading.value = true;
  try {
    const res = await getProductPage({ pageNum: page.value, pageSize: pageSize.value, category: category.value, profession: profession.value, keyword: keyword.value.trim() });
    rows.value = res.data?.records || [];
    total.value = res.data?.total || 0;
  } finally {
    loading.value = false;
  }
};

// 目录切换后回到第一页。
const selectCategory = ({ data }) => {
  category.value = data.category;
  profession.value = data.profession || "";
  page.value = 1;
  loadPage();
};

// 搜索输入防抖，变动后回到第一页。
const search = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    page.value = 1;
    loadPage();
  }, 300);
};

// 同步分页组件状态。
const changePage = ({ page: nextPage, size }) => {
  page.value = nextPage;
  pageSize.value = size;
  loadPage();
};

// 接口成功后再切换开关，提交期间禁止重复点击同一行。
const statusChanging = ref({});
const changeStatus = async (row) => {
  const enabled = row.status == 1;
  statusChanging.value[row.id] = true;
  try {
    await (enabled ? disableProducts : enableProducts)({ ids: [row.id] });
    ElMessage.success(enabled ? "停用成功" : "启用成功");
    return true;
  } finally {
    delete statusChanging.value[row.id];
  }
};

// 保存商品后保留当前目录，回到第一页查看。
const afterSave = () => {
  page.value = 1;
  loadPage();
};

// 通过后端模板导入商品，按接口返回的条数提示结果。
const submitImport = async () => {
  importing.value = true;
  try {
    const res = await importProducts(importFile.value);
    ElMessage.success(`成功导入 ${res.data} 条商品`);
    importVisible.value = false;
    afterSave();
  } finally {
    importing.value = false;
  }
};

// 默认选中第一个分类，展示该分类全部专业的商品。
onMounted(async () => {
  const [enums, professions] = await Promise.all([getReagentEnums(), getProductProfessionOptions()]);
  categoryOptions.value = enums.ReagentCategoryEnum;
  professionOptions.value = professions.data;
  storageOptions.value = enums.ReagentStorageConditionEnum;
  buildTree();
  category.value = categoryOptions.value[0]?.value || "";
  await nextTick();
  if (category.value) treeRef.value?.setCurrent(category.value);
  loadPage();
});
</script>

<template>
  <div class="h-full flex flex-col bg-white">
    <!-- 基础数据页标题栏统一高度、间距和文字行高。 -->
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="flex items-center gap-[16px]">
        <span class="text-[14px] font-bold text-[#303133]">商品字典管理</span>
        <!--<span class="text-[13px] text-[#909399]">试剂/耗材/质控品/校准品</span>-->
      </div>
      <div class="flex items-center gap-[12px]">
        <el-input v-model="keyword" placeholder="请输入商品名称/编码/简称" clearable class="!w-[240px]" @input="search" @clear="search" />
        <el-button type="primary" @click="dialogRef.open(null, { category, profession })">新建商品</el-button>
        <el-button class="!ml-0" @click="importFile = undefined; importVisible = true">EXCEL导入</el-button>
      </div>
    </div>
    <div class="flex flex-1 min-h-0">
      <div class="w-[180px] shrink-0 border-r border-[#e5e6eb]">
        <Tree ref="treeRef" :tree-data="treeData" :props="defaultProps" node-key="path" @onClickNode="selectCategory" />
      </div>
      <div class="min-w-0 flex-1 flex flex-col gap-[8px] pt-[8px] px-[16px]">
        <div class="min-h-0 flex-1" v-loading="loading">
          <ShowTable :columns="columns" :data="rows" :index-type="false" :pagination-is-show="false" row-key="id">
            <template #operation="{ row }">
              <div v-if="row.id" class="flex items-center justify-center gap-[12px]">
                <el-button link type="primary" size="small" @click="dialogRef.open(row)">编辑</el-button>
                <el-switch v-model="row.status" :active-value="1" :inactive-value="0" active-text="启用" inactive-text="停用" :loading="statusChanging[row.id]" :before-change="() => changeStatus(row)" :aria-label="`${row.productName}启用状态`" />
              </div>
            </template>
          </ShowTable>
        </div>
        <Pagination :total="total" :page="page" :size="pageSize" @onChange="changePage" />
      </div>
    </div>
    <ProductDialog ref="dialogRef" :category-options="categoryOptions" :profession-options="professionOptions" :storage-options="storageOptions" @saved="afterSave" />
    <el-dialog v-model="importVisible" title="EXCEL导入" width="460px" append-to-body destroy-on-close :close-on-click-modal="false" :show-close="!importing" :close-on-press-escape="!importing">
      <div class="flex flex-col items-start gap-[12px]">
        <el-button link type="primary" @click="downloadProductImportTemplate">下载导入模板</el-button>
        <input type="file" accept=".xls,.xlsx" aria-label="选择商品导入文件" :disabled="importing" @change="(event) => importFile = event.target.files[0]" />
      </div>
      <template #footer>
        <el-button :disabled="importing" @click="importVisible = false">取消</el-button>
        <el-button type="primary" :disabled="!importFile" :loading="importing" @click="submitImport">导入</el-button>
      </template>
    </el-dialog>
  </div>
</template>
