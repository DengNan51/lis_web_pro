<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 min-h-0 p-3">
      <div class="h-full flex gap-3 overflow-hidden">
        <div class="left-panel">
          <div class="left-panel-body">
            <div v-for="(item, index) in dictionaryTypeList" :key="index" class="type-item" :class="{ active: query.type == item.type }" @click="handleTypeClick(item)">
              {{ item.name }}
            </div>
            <el-empty v-if="dictionaryTypeList.length == 0" description="暂无字典类型" :image-size="60" />
          </div>
        </div>
        <div class="divider-line"></div>
        <div class="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
          <div class="toolbar-wrap">
            <zy-button type="primary" @click="handleAdd">添加</zy-button>
            <zy-button type="primary" :loading="saveLoading" @click="saveAll">保存</zy-button>
            <zy-button type="primary" :loading="autoMatchLoading" @click="handleAutoMatch">自动对照</zy-button>
            <zy-button type="primary" :loading="syncLoading" @click="handleSync">同步</zy-button>
          </div>
          <div class="table-wrap">
            <el-table class="flex-1" v-loading="loading" :data="tableData" height="100%" border :header-cell-style="{ background: '#eef3ff', color: '#333' }">
              <el-table-column prop="code" label="LIS编码" min-width="140" align="center"></el-table-column>
              <el-table-column prop="itemName" label="LIS名称" min-width="220">
                <template #default="{ row }">
                  <searchSelectVal
                    v-model="row.itemName"
                    placeholder=""
                    :httpFn="getLisOptions"
                    :sendData="{ type: query.type }"
                    label="name"
                    value="name"
                    listName="records"
                    pageSizeKey="pageSize"
                    pageKey="pageNum"
                    :includeKeyword="true"
                    :defaults="getLisDefaults(row)"
                    @change="(value, item) => handleLisChange(row, item)"
                  />
                </template>
              </el-table-column>
              <el-table-column prop="matchCode1" label="集成平台编码" min-width="180"></el-table-column>
              <el-table-column prop="tname" label="集成平台名称" min-width="240">
                <template #default="{ row }">
                  <searchSelectVal
                    v-model="row.tname"
                    placeholder=""
                    :httpFn="getPlatformOptions"
                    :sendData="{ type: query.type }"
                    label="name"
                    value="name"
                    listName="records"
                    pageSizeKey="pageSize"
                    pageKey="pageNum"
                    :includeKeyword="true"
                    :defaults="getPlatformDefaults(row)"
                    @change="(value, item) => handlePlatformChange(row, item)"
                  />
                </template>
              </el-table-column>
              <el-table-column prop="mainFlag" label="主对照标识" width="120" align="center">
                <template #default="{ row }">
                  <el-switch v-model="row.mainFlag" :active-value="1" :inactive-value="0" />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="100" align="center">
                <template #default="{ $index, row }">
                  <el-button type="danger" size="small" @click="handleDelete($index, row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <Pagination :total="pagination.total" :page="pagination.pageNum" :size="pagination.pageSize" @onChange="PaginationChange" :pageSizes="pagination.pageSizes" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import Pagination from "@/components/pagination/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { getDictTypeList, getQueryPage, getSave, getSyncTableInfo, getSyncInfoPage, getQueryLisInfoPage, getAutoMatch, getDeleteMatchcode } from "@/api/server/xtsz/jcsjsz/sfdzm.js";

const query = ref({ type: "", keyword: "", dateSourceId: "" });
const tableData = ref([]);
const loading = ref(false);
const saveLoading = ref(false);
const autoMatchLoading = ref(false);
const syncLoading = ref(false);
const localRowSeed = ref(0);
const pagination = ref({
  total: 0,
  pageNum: 1,
  pageSize: 25,
  pageSizes: [25, 50, 100]
});
const dictionaryTypeList = ref([]);

// 函数说明：分页切换后重新查询当前分类数据
const PaginationChange = ({ page, size }) => {
  pagination.value.pageNum = page;
  pagination.value.pageSize = size;
  loadList();
};

// 函数说明：统一补齐表格行字段，保证页面编辑结构稳定
const formatTableRow = (row = {}) => {
  const mainValue = row.mainFlag || row.mainFlag == 0 ? row.mainFlag : row.mainMark || row.mainMark == 0 ? row.mainMark : row.main || row.main == 0 ? row.main : 0;

  return {
    ...row,
    code: row.code || "",
    itemName: row.itemName || "",
    matchCode1: row.matchCode1 || "",
    tname: row.tname || "",
    dictType: row.dictType || query.value.type || "",
    mainFlag: Number(mainValue) == 1 ? 1 : 0
  };
};

// 函数说明：查询LIS下拉数据
const getLisOptions = (data) => {
  return getQueryLisInfoPage(data);
};

// 函数说明：查询平台下拉数据
const getPlatformOptions = (data) => {
  return getSyncInfoPage(data);
};

// 函数说明：LIS下拉默认回显项
const getLisDefaults = (row) => {
  if (!row.code && !row.itemName) {
    return [];
  }
  return [{ code: row.code, name: row.itemName }];
};

// 函数说明：平台下拉默认回显项
const getPlatformDefaults = (row) => {
  if (!row.matchCode1 && !row.tname) {
    return [];
  }
  return [{ code: row.matchCode1, name: row.tname }];
};

// 函数说明：选择LIS项后回填编码和名称
const handleLisChange = (row, item) => {
  if (!item) {
    row.code = "";
    row.itemName = "";
    return;
  }
  row.code = item.code || "";
  row.itemName = item.name || "";
};

// 函数说明：选择平台项后回填编码和名称
const handlePlatformChange = (row, item) => {
  if (!item) {
    row.matchCode1 = "";
    row.tname = "";
    return;
  }
  row.matchCode1 = item.code || "";
  row.tname = item.name || "";
};

// 函数说明：查询当前分类分页数据
const loadList = async () => {
  try {
    loading.value = true;
    const params = {
      pageNum: pagination.value.pageNum,
      pageSize: pagination.value.pageSize,
      keyword: query.value.keyword,
      type: query.value.type
    };
    const response = await getQueryPage(params);
    if (response.code == 200 && response.data?.records) {
      tableData.value = (response.data.records || []).map((item) => formatTableRow(item));
      pagination.value.total = response.data.total ? Number(response.data.total) : 0;
      return;
    }
    tableData.value = [];
    pagination.value.total = 0;
    ElMessage.error(response.message || "获取数据失败");
  } catch (error) {
    console.error("获取表格数据失败:", error);
    tableData.value = [];
    pagination.value.total = 0;
  } finally {
    loading.value = false;
  }
};

// 函数说明：本地新增一条可编辑行
const handleAdd = () => {
  localRowSeed.value += 1;
  const newRow = formatTableRow({
    id: `local_${localRowSeed.value}`,
    code: "",
    itemName: "",
    matchCode1: "",
    tname: "",
    dictType: query.value.type,
    mainFlag: 0,
    _isLocal: 1
  });
  tableData.value.unshift(newRow);
  pagination.value.total += 1;
};

// 函数说明：删除当前页指定行，本地新增直接删，接口数据调删除接口
const handleDelete = async (index, row) => {
  if (row._isLocal) {
    tableData.value.splice(index, 1);
    if (pagination.value.total > 0) {
      pagination.value.total -= 1;
    }
    return;
  }

  try {
    await ElMessageBox.confirm("确认删除这条已保存数据吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });
  } catch (error) {
    return;
  }
  const response = await getDeleteMatchcode(row.id);
  if (response.code == 200) {
    ElMessage.success("删除成功");
    loadList();
    return;
  }
  ElMessage.error(response.message || "删除失败");
};

// 函数说明：调用现有保存接口提交当前页数据
const saveAll = async () => {
  try {
    saveLoading.value = true;
    if (tableData.value.length == 0) {
      ElMessage.warning("没有数据需要保存");
      return;
    }

    const saveParams = tableData.value.map((item) => ({
      ...item,
      code: item.code || "",
      itemName: item.itemName || "",
      matchCode1: item.matchCode1 || "",
      tname: item.tname || "",
      dictType: query.value.type,
      mainFlag: item.mainFlag
    }));

    const response = await getSave(saveParams);
    if (response.code == 200) {
      ElMessage.success("保存成功");
      loadList();
      return;
    }
    ElMessage.error(response.message || "保存失败");
  } catch (error) {
    console.error("保存失败:", error);
  } finally {
    saveLoading.value = false;
  }
};

// 函数说明：自动对照后刷新当前列表
const handleAutoMatch = async () => {
  try {
    autoMatchLoading.value = true;
    const response = await getAutoMatch(query.value.type);
    if (response.code == 200) {
      ElMessage.success(response.data?.message || response.message || "自动对照成功");
      loadList();
      return;
    }
    ElMessage.error(response.message || "自动对照失败");
  } finally {
    autoMatchLoading.value = false;
  }
};

// 函数说明：同步平台数据后刷新当前列表
const handleSync = async () => {
  try {
    syncLoading.value = true;
    const response = await getSyncTableInfo(query.value.type);
    if (response.code == 200) {
      ElMessage.success(response.data?.message || response.message || "同步成功");
      loadList();
      return;
    }
    ElMessage.error(response.message || "同步失败");
  } finally {
    syncLoading.value = false;
  }
};

// 函数说明：切换左侧分类后重置分页并刷新表格
const handleTypeClick = (item) => {
  query.value.type = item.type;
  pagination.value.pageNum = 1;
  loadList();
};

// 函数说明：加载左侧分类并默认查询首项
const getDictsSelect = async () => {
  const res = await getDictTypeList({});
  if (res.code == 200) {
    dictionaryTypeList.value = res.data || [];
    if (!query.value.type && dictionaryTypeList.value.length > 0) {
      query.value.type = dictionaryTypeList.value[0].type;
    }
    loadList();
    return;
  }
  dictionaryTypeList.value = [];
};

onMounted(() => {
  void getDictsSelect();
});
</script>

<style scoped>
.el-table {
  --el-table-border: 1px solid #e5e6eb;
}

.left-panel {
  width: 250px;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
}

.left-panel-body {
  flex: 1;
  overflow: auto;
  padding: 4px 0;
}

.toolbar-wrap {
  display: flex;
  //gap: 12px;
  padding: 6px 0 10px;
}

.table-wrap {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
}

.type-item {
  height: 36px;
  line-height: 36px;
  padding: 0 12px;
  border-radius: 4px;
  cursor: pointer;
  color: rgba(0, 0, 0, 0.85);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.type-item.active {
  background: #dfe7ff;
  color: #325ce8;
}

.type-item:hover {
  background: #f5f7fa;
}

.divider-line {
  width: 1px;
  flex-shrink: 0;
  background: #e5e6eb;
}
</style>
