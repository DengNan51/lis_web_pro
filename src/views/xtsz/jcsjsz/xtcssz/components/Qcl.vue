<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden px-3 gap-3">
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="toolbar">
          <div class="flex gap-2 items-center">
            <el-input class="w-[260px] mr-1" v-model="query.keyword" placeholder="请输入名称/拼音码" clearable @change="refreshTable(true)" />
            <el-button type="primary" @click="refreshTable(true)">查询</el-button>
            <el-button @click="handleReset" class="margin_l">重置</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-button type="primary" :disabled="isEdit" @click="handleEdit">编辑</el-button>
            <zy-button type="primary" :disabled="!isEdit" @click="handleSave" class="margin_l">保存</zy-button>
          </div>
        </div>

        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi">
            <!-- 授权情况列：编辑态展示下拉，浏览态展示文字 -->
            <template #authStatus="{ row }">
              <template v-if="isEdit">
                <el-select v-model="row.paramValue" class="w-full" :teleported="true" @change="aaa">
                  <el-option v-for="opt in getOptions(row)" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </template>
              <template v-else>
                {{ renderLabel(row) }}
              </template>
            </template>
            <!-- 适用范围列：仅指定参数编辑态多选 -->
            <template #visitTypeScope="{ row }">
              <template v-if="isVisitTypeScopeRow(row) && isEdit">
                <el-select
                  v-model="row.visitTypeScope"
                  class="w-full"
                  multiple
                  collapse-tags
                  collapse-tags-tooltip
                  :teleported="true"
                  @change="(value) => handleVisitTypeScopeChange(row, value)"
                >
                  <el-option
                    v-for="option in visitTypeOptions"
                    :key="option.value"
                    :label="option.name"
                    :value="String(option.value)"
                  />
                </el-select>
              </template>
              <template v-else-if="isVisitTypeScopeRow(row)">
                {{ renderVisitTypeScopeLabel(row) }}
              </template>
            </template>
          </ShowTable>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage } from "element-plus";
import { useFixedDicts } from "@/hooks/useDicts.js";
import {
  getParamsPage, //分页查询参数列表
  getParamsValue //更新参数值
} from "@/api/server/xtsz/jcsjsz/ywqxcs.js";

const aaa = (val) => {
  console.log(val, "vallll");
};
const query = reactive({ keyword: "", paramType: "前处理" });
const tableRef = ref();
const isEdit = ref(false);

// 适用范围固定枚举只保留 1 至 4，不使用“全部”编码
const { fixedDicts } = useFixedDicts(["PreprocessVisitTypeEnum"]);
const visitTypeOptions = computed(() => fixedDicts.value.PreprocessVisitTypeEnum?.filter((option) => ["1", "2", "3", "4"]?.includes(String(option.value))));
const visitTypeScopeCodes = ["qcl_001", "qcl_009", "qcl_010"];

const columns = [
  { prop: "paramCode", label: "编码", width: 100 },
  { prop: "paramType", label: "类型", minWidth: 100 },
  { prop: "paramName", label: "业务权限名称", minWidth: 220, showOverflowTooltip: true },
  { prop: "visitTypeScope", label: "适用范围", minWidth: 220, showOverflowTooltip: true },
  { prop: "authStatus", label: "授权情况", minWidth: 200, showOverflowTooltip: false }
];

/**
 * 将接口返回的适用范围转换为多选组件使用的数组
 * @param {string|Array} visitTypeScope - 逗号分隔的适用范围编码
 * @returns {Array} 适用范围编码数组
 */
const normalizeVisitTypeScope = (visitTypeScope) => {
  if (Array.isArray(visitTypeScope)) return visitTypeScope.map((item) => String(item));
  if (!visitTypeScope) return [];
  return String(visitTypeScope).split(",").filter((item) => item);
};

/**
 * 将适用范围多选数组转换为接口保存格式
 * @param {Array|string} visitTypeScope - 适用范围编码数组
 * @returns {string} 逗号分隔的适用范围编码
 */
const serializeVisitTypeScope = (visitTypeScope) => normalizeVisitTypeScope(visitTypeScope).join(",");

// 判断当前参数是否需要维护就诊类型适用范围
const isVisitTypeScopeRow = (row) => visitTypeScopeCodes.includes(row.paramCode);

/**
 * 进入编辑状态时初始化适用范围多选值
 */
const handleEdit = () => {
  tableRef.value?.tableData?.forEach((row) => {
    if (isVisitTypeScopeRow(row)) row.visitTypeScope = normalizeVisitTypeScope(row.visitTypeScope);
  });
  isEdit.value = true;
};

/**
 * 处理适用范围选择
 * @param {Object} row - 当前行
 * @param {Array} value - 当前选中的适用范围编码
 */
const handleVisitTypeScopeChange = (row, value) => {
  row.visitTypeScope = normalizeVisitTypeScope(value);
};

/**
 * 渲染浏览态适用范围文本
 * @param {Object} row - 当前行
 * @returns {string} 适用范围名称
 */
const renderVisitTypeScopeLabel = (row) => normalizeVisitTypeScope(row.visitTypeScope)
  .map((value) => visitTypeOptions.value?.find((option) => String(option.value) == value)?.name)
  .filter((label) => label)
  .join("、");

/**
 * 将 valueDescription 字符串转换为选项数组
 * @param {string} valueDesc - 格式如：{"1":"开启","0":"关闭"}
 * @returns {Array} 选项数组
 */
const parseValueDescription = (valueDesc) => {
  if (!valueDesc) return [];

  try {
    const descObj = JSON.parse(valueDesc);
    return Object.entries(descObj).map(([value, label]) => ({
      value,
      label: `${value}-${label}`
    }));
  } catch (error) {
    console.error("解析 valueDescription 失败:", error);
    return [];
  }
};

/**
 * 获取行的选项列表
 * @param {Object} row - 行数据
 * @returns {Array} 选项数组
 */
const getOptions = (row) => {
  return parseValueDescription(row.valueDescription);
};

/**
 * 获取显示文本（非编辑状态）
 * @param {Object} row - 行数据
 * @returns {string} 显示文本
 */
const renderLabel = (row) => {
  console.log(row, "row");
  const currentValue = row.paramValue;
  const options = getOptions(row);
  const matchedOption = options.find((option) => option.value === currentValue);
  return matchedOption ? matchedOption.label : currentValue;
};

/**
 * 获取表格数据（真实接口）
 */
const getListApi = async (params) => {
  try {
    const res = await getParamsPage({
      keyword: params?.keyword || query.keyword,
      paramType: "前处理",
      pageNum: params?.currentPage || 1,
      pageSize: params?.pageSize || 20
    });

    if (res.code == 200) {
      const records = res.data.records || [];
      const total = res.data.total || 0;

      return {
        code: 200,
        data: {
          records,
          total
        }
      };
    } else {
      ElMessage.error(res.message || "获取数据失败");
      return { code: 200, data: { records: [], total: 0 } };
    }
  } catch (error) {
    console.error("获取参数列表失败:", error);
    // ElMessage.error("获取数据失败");
    return { code: 200, data: { records: [], total: 0 } };
  }
};

/**
 * 刷新表格
 */
const refreshTable = (reset = false) => {
  tableRef.value?.getList(
    {
      keyword: query.keyword,
      paramType: "前处理"
    },
    reset
  );
};

/**
 * 重置查询条件
 */
const handleReset = () => {
  query.keyword = "";
  refreshTable(true);
};

/**
 * 保存修改
 */
const handleSave = async () => {
  console.log(tableRef.value?.tableData, "tableData");
  try {
    // 构建保存数据
    const params = tableRef.value?.tableData.map((item) => {
      return {
        id: item.id,
        paramValue: item.paramValue,
        ...(isVisitTypeScopeRow(item) ? { visitTypeScope: serializeVisitTypeScope(item.visitTypeScope) } : {})
      };
    });
    // 调用保存接口
    const res = await getParamsValue(params);

    if (res.code == 200) {
      isEdit.value = false;
      ElMessage.success("保存成功");
      refreshTable();
    } else {
      ElMessage.error(res.message || "保存失败");
    }
  } catch (error) {
    console.error("保存失败:", error);
    // ElMessage.error("保存失败");
    refreshTable();
  }
};

/**
 * 查找原始数据项（用于比较是否修改）
 */
const findOriginalItem = (id) => {
  // 这里需要根据实际情况获取原始数据
  // 由于 ShowTable 组件内部管理数据，这里简化处理
  return null;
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
  border-bottom: 1px solid #e5e6eb;
}
.margin_l {
  margin-left: 0 !important;
}
</style>
