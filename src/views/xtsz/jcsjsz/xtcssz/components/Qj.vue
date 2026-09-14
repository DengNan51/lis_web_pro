<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden px-3 gap-3">
      <div class="flex-1 h-full overflow-hidden flex flex-col min-h-0">
        <div class="toolbar">
          <div class="flex gap-2 items-center">
            <el-input class="w-[390px]" v-model="query.keyword" placeholder="请输入名称查询" clearable @change="refreshTable(true)" />
          </div>
          <div class="ml-auto flex items-center">
            <el-button type="primary" :disabled="isEdit" @click="handleEdit">编辑</el-button>
            <zy-button type="primary" :disabled="!isEdit" @click="handleSave">保存</zy-button>
          </div>
        </div>

        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="false" :pagination-is-show="false" :get-list-api="getListApi">
            <!-- 授权情况列：编辑态展示下拉，浏览态展示文字 -->
            <template #authStatus="{ row }">
              <template v-if="isEdit">
                <el-select v-model="row.paramValue" class="w-full" :teleported="true">
                  <el-option v-for="option in getOptions(row)" :key="option.value" :label="option.label" :value="option.value" />
                </el-select>
              </template>
              <template v-else>
                {{ renderAuthStatusLabel(row) }}
              </template>
            </template>
          </ShowTable>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { getParamsPage, getParamsValue } from "@/api/server/xtsz/jcsjsz/ywqxcs.js";

const query = ref({ keyword: "", paramType: "全局" });
const tableRef = ref();
const isEdit = ref(false);

const columns = [
  { prop: "paramCode", label: "编码", width: 260 },
  { prop: "paramName", label: "业务权限名称", minWidth: 500, showOverflowTooltip: true },
  { prop: "authStatus", label: "授权情况", minWidth: 200, showOverflowTooltip: false }
];

/**
 * 进入编辑状态
 */
const handleEdit = () => {
  isEdit.value = true;
};

/**
 * 解析授权情况选项
 * @param {string} valueDescription - 授权情况描述
 * @returns {Array} 授权情况选项
 */
const getOptions = (row) => {
  if (!row.valueDescription) return [];

  const description = JSON.parse(row.valueDescription);
  return Object.entries(description).map(([value, label]) => ({
    value,
    label: `${value}-${label}`
  }));
};

/**
 * 渲染浏览态授权情况文本
 * @param {Object} row - 当前行
 * @returns {string} 授权情况名称
 */
const renderAuthStatusLabel = (row) => {
  const option = getOptions(row).find((item) => item.value == row.paramValue);
  return option ? option.label : row.paramValue;
};

/**
 * 分页查询全局业务权限参数
 */
const getListApi = async (params) => {
  const res = await getParamsPage({
    keyword: params?.keyword || query.value.keyword,
    paramType: "全局",
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20
  });

  return {
    code: res.code,
    data: {
      records: res.data.records || [],
      total: res.data.total || 0
    }
  };
};

/**
 * 刷新表格
 */
const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.value.keyword, paramType: "全局" }, reset);
};

/**
 * 保存全局业务权限参数
 */
const handleSave = async () => {
  const params = tableRef.value?.tableData.map((item) => ({
    id: item.id,
    paramValue: item.paramValue,
  }));
  const res = await getParamsValue(params);

  if (res.code == 200) {
    isEdit.value = false;
    ElMessage.success("保存成功");
    refreshTable();
  }
};

onMounted(() => {
  refreshTable(true);
});
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 0px;
}
</style>
