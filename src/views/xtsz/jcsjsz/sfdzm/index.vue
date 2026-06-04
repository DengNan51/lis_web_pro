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
            <zy-button type="primary" @click="saveAll">保存</zy-button>
            <zy-button type="primary" @click="handleAutoMatch">自动对照</zy-button>
            <zy-button type="primary" @click="handleSync">同步</zy-button>
          </div>
          <div class="table-wrap">
            <el-table class="flex-1" v-loading="loading" :data="tableData" height="100%" border highlight-current-row :header-cell-style="{ background: '#eef3ff', color: '#333' }">
              <el-table-column prop="code" label="平台编码" min-width="140" align="center">
                <template #default="{ row }">
                  <el-input v-model="row.code" placeholder="" />
                </template>
              </el-table-column>
              <el-table-column prop="platformName" label="平台名称" min-width="220">
                <template #default="{ row }">
                  <el-input v-model="row.platformName" placeholder="" />
                </template>
              </el-table-column>
              <el-table-column prop="mutualCode" label="检查检验互认编码" min-width="180">
                <template #default="{ row }">
                  <el-input v-model="row.mutualCode" placeholder="" />
                </template>
              </el-table-column>
              <el-table-column prop="tname" label="检查检验互认名称" min-width="240">
                <template #default="{ row }">
                  <el-input v-model="row.tname" placeholder="" />
                </template>
              </el-table-column>
              <el-table-column prop="mainFlag" label="主对照标识" width="120" align="center">
                <template #default="{ row }">
                  <el-switch v-model="row.mainFlag" :active-value="1" :inactive-value="0" />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="100" align="center">
                <template #default="{ $index }">
                  <el-button type="danger" size="small" @click="handleDelete($index)">删除</el-button>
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
import { ElMessage } from "element-plus";
import Pagination from "@/components/pagination/index.vue";
import {
  getDictTypeList,
  getQueryPage,
  getSave
} from "@/api/server/xtsz/jcsjsz/sfdzm.js";

const query = ref({ type: "", keyword: "", dateSourceId: "" });
const tableData = ref([]);
const loading = ref(false);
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
  const mainValue = row.mainFlag || row.mainFlag == 0
    ? row.mainFlag
    : row.mainMark || row.mainMark == 0
      ? row.mainMark
      : row.main || row.main == 0
        ? row.main
        : 0;

  return {
    ...row,
    code: row.code || "",
    platformName: row.platformName || row.itemName || "",
    mutualCode: row.mutualCode || row.matchCode || "",
    tname: row.tname || "",
    mainFlag: Number(mainValue) == 1 ? 1 : 0
  };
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
    platformName: "",
    mutualCode: "",
    tname: "",
    mainFlag: 0,
    _isLocal: 1
  });
  tableData.value.unshift(newRow);
  pagination.value.total += 1;
};

// 函数说明：删除当前页指定行，新增行和接口行都先本地删除
const handleDelete = (index) => {
  tableData.value.splice(index, 1);
  if (pagination.value.total > 0) {
    pagination.value.total -= 1;
  }
};

// 函数说明：调用现有保存接口提交当前页数据
const saveAll = async () => {
  try {
    if (tableData.value.length == 0) {
      ElMessage.warning("没有数据需要保存");
      return;
    }

    const saveParams = tableData.value.map((item) => ({
      ...item,
      itemName: item.platformName,
      matchCode: item.mutualCode,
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
  }
};

// 函数说明：自动对照接口未提供，当前仅保留按钮占位
const handleAutoMatch = () => {
  ElMessage.warning("自动对照接口待补充");
};

// 函数说明：同步接口未提供，当前仅保留按钮占位
const handleSync = () => {
  ElMessage.warning("同步接口待补充");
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
  color: rgba(0, 0, 0, .85);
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
