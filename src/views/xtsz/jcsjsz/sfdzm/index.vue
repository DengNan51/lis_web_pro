<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 min-h-0 p-3">
      <div class="h-full flex gap-3 overflow-hidden">
        <div class="w-[240px] h-full flex flex-col overflow-hidden border border-[#e5e6eb] rounded-md bg-white">
          <!--<div class="px-3 py-3 border-b border-[#f2f3f5]">-->
          <!--  <div class="text-[14px] text-[rgba(0,0,0,.6)]">字典类型</div>-->
          <!--</div>-->
          <div class="flex-1 overflow-auto p-2">
            <div v-for="(item, index) in dictionaryTypeList" :key="index" class="type-item" :class="{ active: query.type == item.type }" @click="handleTypeClick(item)">
              {{ item.name }}
            </div>
            <el-empty v-if="dictionaryTypeList.length === 0" description="暂无字典类型" :image-size="60" />
          </div>
        </div>
        <div class="divider-line"></div>
        <div class="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
          <div class="flex justify-between pb-3">
            <div class="flex">
              <el-input class="w-[300px] mr-3" v-model="query.keyword" placeholder="名称/编码" clearable @change="refresh()" />
              <el-button type="primary" @click="refresh()">查询</el-button>
              <el-button @click="resetQuery">重置</el-button>
            </div>
            <div class="flex">
              <el-button type="primary" plain @click="openCopyDialog">复制对照</el-button>
              <zy-button type="primary" @click="saveAll">保存</zy-button>
            </div>
          </div>
          <div class="flex-1 min-h-0 overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col">
            <el-table class="flex-1" v-loading="loading" :data="tableData" height="100%" border highlight-current-row :header-cell-style="{ background: '#f7f8fa', color: '#333' }">
              <el-table-column type="index" label="行号" width="70" />
              <el-table-column prop="itemName" label="项目名称" min-width="160" show-overflow-tooltip />
              <el-table-column prop="code" label="项目编码" min-width="160" />
              <el-table-column prop="nameShort" label="项目简称" min-width="160">
                <template #default="{ row }">
                  {{ row.nameShort }}
                </template>
              </el-table-column>
              <!-- 动态列：项目简称和对照名称之间的列 -->
              <el-table-column
                v-for="col in dynamicColumns"
                :key="col.property"
                :prop="col.property"
                :label="col.label"
                min-width="160"
              >
                <template #default="{ row }">
                  <el-input v-model="row[col.property]" placeholder="" />
                </template>
              </el-table-column>
              <el-table-column prop="tname" label="对照名称" min-width="160">
                <template #default="{ row }">
                  <el-input v-model="row.tname" placeholder="" />
                </template>
              </el-table-column>
              <el-table-column prop="matchType" label="对照类型" width="120">
                <template #default="{ row }">
                  <el-select v-model="row.matchType" class="w-full">
                    <el-option label="进出" value="1" />
                    <el-option label="进" value="2" />
                    <el-option label="出" value="3" />
                  </el-select>
                </template>
              </el-table-column>
            </el-table>
            <Pagination :total="pagination.total" :page="pagination.pageNum" :size="pagination.pageSize" @onChange="PaginationChange" :pageSizes="pagination.pageSizes" />
          </div>
        </div>
      </div>
    </div>

    <!-- 复制对照弹框组件 -->
    <TableDialog v-model="copyDlgVisible" :table-data="tableData" @copy-applied="handleCopyApplied" />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import Pagination from "@/components/pagination/index.vue";
import {
  getDictTypeList, // 查询字典类型下拉框列表
  getQueryPage, //  分页查询
  getSave, //  保存
  getTableColName, //  查询表列名
} from "@/api/server/xtsz/jcsjsz/sfdzm.js";
import TableDialog from './tableDialog.vue';
const query = ref({ type: "", keyword: "", dateSourceId: "" });
const tableData = ref([]);
const copyDlgVisible = ref(false);
const dynamicColumns = ref([]); // 动态列配置
const loading = ref(false);
const pagination = ref({
   total : 0,
   pageNum: 1,
   pageSize: 25,
   pageSizes:[25,50,100]
   });
// 分页器
const PaginationChange = ({ page, size }) => {
  pagination.value.pageNum = page;
  pagination.value.pageSize = size;
  loadList();
};
// 加载动态列配置
const loadDynamicColumns = async () => {
  try {
    const response = await getTableColName();
    if (response.code === 200 && response.data) {
      // 过滤掉项目简称和对照名称，获取中间的动态列
      dynamicColumns.value = response.data ||[]
    }
  } catch (error) {
    console.error('获取动态列配置失败:', error);
    // 使用默认列配置作为后备
    dynamicColumns.value = [];
  }
};

// 加载表格数据
const loadList = async () => {
  try {
    loading.value = true;
    const params = {
      pageNum: pagination.value.pageNum,
      pageSize: pagination.value.pageSize,
      keyword: query.value.keyword,
      type: query.value.type,
    };
    const response = await getQueryPage(params);
    if (response.code === 200 && response.data?.records) {
      tableData.value = response.data.records;
      pagination.value.total =response.data.total? Number(response.data.total) : 0
    } else {
      ElMessage.error(response.message || '获取数据失败');
      tableData.value = [];
    }
  } catch (error) {
    console.error('获取表格数据失败:', error);
    // ElMessage.error('获取数据失败');
    tableData.value = [];
  } finally {
    loading.value = false;
  }
};

const refresh = () => {
  loadList();
};

// 重置查询条件
const resetQuery = () => {
  query.value.keyword = "";
  query.value.dateSourceId = "";
  pagination.value.pageNum = 1
  pagination.value.pageSize = 25
  loadList();
};

const saveAll = async () => {
  try {
    if (tableData.value.length === 0) {
      ElMessage.warning('没有数据需要保存');
      return;
    }
    
    const response = await getSave(tableData.value);
    if (response.code === 200) {
      ElMessage.success('保存成功');
      loadList(); // 重新加载数据
    } else {
      ElMessage.error(response.message || '保存失败');
    }
  } catch (error) {
    console.error('保存失败:', error);
    // ElMessage.error('保存失败');
  }
};

const openCopyDialog = () => {
  copyDlgVisible.value = true;
};

// 处理复制应用事件
const handleCopyApplied = (updatedData) => {
  // 复制成功后重新加载数据
  loadList();
};
const dictionaryTypeList =ref([])
// 点击左侧字典类型，切换当前查询类型并刷新列表
const handleTypeClick = (item) => {
  query.value.type = item.type;
  pagination.value.pageNum = 1
  loadList();
};
// 加载左侧字典类型，默认选中第一项并刷新右侧列表
const getDictsSelect = async () => {
  const res = await getDictTypeList({});
  if (res.code == 200) {
    dictionaryTypeList.value = res.data || []
    if (!query.value.type && dictionaryTypeList.value.length > 0) {
      query.value.type = dictionaryTypeList.value[0].type;
    }
    loadList();
    return;
  }
  dictionaryTypeList.value = []
}
onMounted(() => {
  void getDictsSelect()
  loadDynamicColumns();
});
</script>

<style scoped>
.el-table {
  --el-table-border: 1px solid #e5e6eb;
}

.type-item {
  height: 36px;
  line-height: 36px;
  padding: 0 12px;
  border-radius: 6px;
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
