<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden px-3 gap-3">
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="toolbar">
          <div class="flex gap-2 items-center">
            <el-input class="w-[260px] mr-1" v-model="query.keyword" placeholder="请输入名称/拼音码" clearable @change="refreshTable(true)" />
            <div class="flex items-center">
              <span class="mr-2 text-[rgba(0,0,0,.6)] text-[14px]">类型</span>
              <el-select class="w-[180px]" v-model="query.subcategoryParamTypeId" placeholder="请选择输血类型" :teleported="false" @change="refreshTable(true)">
                <el-option v-for="opt in typeOptions" :key="opt.id" :label="opt.tname" :value="opt.id" />
              </el-select>
            </div>
            <el-button type="primary" @click="refreshTable(true)">查询</el-button>
            <el-button @click="handleReset" class="margin_l">重置</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-button type="primary" :disabled="isEdit" @click="isEdit = true">编辑</el-button>
            <zy-button type="primary" :disabled="!isEdit" @click="handleSave" class="margin_l">保存</zy-button>
          </div>
        </div>

        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi">
            <!-- 授权情况列：编辑态展示下拉，浏览态展示文字 -->
            <template #authStatus="{ row }">
              <template v-if="isEdit">
                <el-select v-model="row.paramValue" class="w-full" :teleported="true">
                  <el-option v-for="opt in getOptions(row)" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </template>
              <template v-else>
                {{ renderLabel(row) }}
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
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage } from "element-plus";
import { getSubcategoryParamType } from "@/api/server/xtsz/jcsjsz/xtcssz.js";
import { getParamsPage, getParamsValue } from "@/api/server/xtsz/jcsjsz/ywqxcs.js";

// 输血类型下拉选项
const typeOptions = ref([]);
const query = ref({ keyword: "", subcategoryParamTypeId: "" });
const tableRef = ref();
const isEdit = ref(false);

const columns = [
  { prop: "paramCode", label: "编码", width: 100 },
  { prop: "paramType", label: "类型", minWidth: 100 },
  { prop: "paramName", label: "业务权限名称", minWidth: 220, showOverflowTooltip: true },
  { prop: "authStatus", label: "授权情况", minWidth: 200, showOverflowTooltip: false }
];

/**
 * 查询血库管理下的输血类型
 */
const fetchTypeOptions = async () => {
  const res = await getSubcategoryParamType({
    keyword: "",
    paramType: "血库管理"
  });

  if (res.code == 200 || res.code == 0) {
    typeOptions.value = [{ id: 0, tname: "全部" }, ...res.data.records];
    // 默认选中首项“全部”，类型编码为 0。
    if (typeOptions.value.length > 0) {
      query.value.subcategoryParamTypeId = typeOptions.value[0].id;
    }
  }
};

/**
 * 将 valueDescription 字符串转换为选项数组
 */
const parseValueDescription = (valueDesc) => {
  if (!valueDesc) return [];

  const descObj = JSON.parse(valueDesc);
  return Object.entries(descObj).map(([value, label]) => ({
    value,
    label: `${value}-${label}`
  }));
};

/**
 * 获取当前行的授权选项
 */
const getOptions = (row) => {
  return parseValueDescription(row.valueDescription);
};

/**
 * 获取浏览态的授权显示文本
 */
const renderLabel = (row) => {
  const currentValue = row.paramValue;
  const options = getOptions(row);
  const matchedOption = options.find((option) => option.value == currentValue);
  return matchedOption ? matchedOption.label : currentValue;
};

/**
 * 分页查询血库管理参数列表
 */
const getListApi = async (params) => {
  const res = await getParamsPage({
    paramType: "血库管理",
    keyword: params?.keyword || query.value.keyword,
    subcategoryParamTypeId: params?.subcategoryParamTypeId || query.value.subcategoryParamTypeId,
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20
  });

  return {
    code: res.code,
    data: {
      records: res.data.records,
      total: res.data.total
    }
  };
};

/**
 * 刷新参数列表
 */
const refreshTable = (reset = false) => {
  tableRef.value?.getList(
    {
      keyword: query.value.keyword,
      subcategoryParamTypeId: query.value.subcategoryParamTypeId
    },
    reset
  );
};

/**
 * 重置查询条件
 */
const handleReset = () => {
  query.value.keyword = "";
  // 重置后恢复默认类型，保持类型不可清空。
  if (typeOptions.value.length > 0) {
    query.value.subcategoryParamTypeId = typeOptions.value[0].id;
  }
  refreshTable(true);
};

/**
 * 保存当前页参数值
 */
const handleSave = async () => {
  const params = tableRef.value?.tableData.map((item) => ({
    id: item.id,
    paramValue: item.paramValue
  }));
  const res = await getParamsValue(params);

  if (res.code == 200 || res.code == 0) {
    isEdit.value = false;
    ElMessage.success("保存成功");
    refreshTable();
  }
};

onMounted(async () => {
  await fetchTypeOptions();
  refreshTable(true);
});
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 0px;
  border-bottom: 1px solid #e5e6eb;
}

.margin_l {
  margin-left: 0 !important;
}
</style>
