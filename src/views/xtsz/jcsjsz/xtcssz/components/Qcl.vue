<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden px-3 gap-3">
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="toolbar">
          <div class="flex gap-2 items-center">
            <el-input class="w-[260px] mr-1" v-model="query.keyword" placeholder="请输入名称查询" clearable @change="refreshTable(true)" />
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-button type="primary" :disabled="isEdit" @click="handleEdit">编辑</el-button>
            <zy-button type="primary" :disabled="!isEdit" @click="handleSave" class="margin_l">保存</zy-button>
          </div>
        </div>

        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi">
            <template v-for="visitType in visitTypeOptions" :key="visitType.value" #[`visitType_${visitType.value}`]="{ row }">
              <template v-if="isEdit">
                <el-select v-model="row.visitTypeValues[String(visitType.value)]" class="w-full" :teleported="true">
                  <el-option v-for="opt in getOptions(row)" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </template>
              <template v-else>
                {{ renderLabel(row, visitType.value) }}
              </template>
            </template>
          </ShowTable>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, reactive, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage } from "element-plus";
import { useFixedDicts } from "@/hooks/useDicts.js";
import {
  getParamsPage, //分页查询参数列表
  getParamsValue //更新参数值
} from "@/api/server/xtsz/jcsjsz/ywqxcs.js";

const query = reactive({ keyword: "", paramType: "前处理" });
const tableRef = ref();
const isEdit = ref(false);

const DEFAULT_PARAM_VALUE = "0";
const { fixedDicts } = useFixedDicts(["PreprocessVisitTypeEnum"]);
const visitTypeOptions = computed(() => fixedDicts.value.PreprocessVisitTypeEnum || []);

const columns = computed(() => [
  { prop: "paramCode", label: "编码", width: 180 },
  { prop: "paramName", label: "业务权限名称", minWidth: 320, showOverflowTooltip: true },
  ...visitTypeOptions.value.map((visitType) => ({
    prop: `visitType_${visitType.value}`,
    label: visitType.name,
    minWidth: 180,
    showOverflowTooltip: false
  }))
]);

const normalizeParamValue = (value) => value == null || value === "" ? DEFAULT_PARAM_VALUE : String(value);

const normalizeVisitTypeValues = (values = {}) => {
  const normalizedValues = { ...values };
  visitTypeOptions.value.forEach((visitType) => {
    const code = String(visitType.value);
    normalizedValues[code] = normalizeParamValue(normalizedValues[code]);
  });
  return normalizedValues;
};

/**
 * 进入编辑状态时补齐三个就诊类型的默认值
 */
const handleEdit = () => {
  tableRef.value?.tableData?.forEach((row) => {
    row.visitTypeValues = normalizeVisitTypeValues(row.visitTypeValues);
  });
  isEdit.value = true;
};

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
const renderLabel = (row, visitType) => {
  const currentValue = normalizeParamValue(row.visitTypeValues?.[String(visitType)]);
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
      const records = (res.data.records || []).map((row) => {
        row.visitTypeValues = normalizeVisitTypeValues(row.visitTypeValues);
        return row;
      });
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
 * 保存修改
 */
const handleSave = async () => {
  try {
    // 构建保存数据
    const params = tableRef.value?.tableData.map((item) => {
      return {
        id: item.id,
        paramValue: DEFAULT_PARAM_VALUE,
        visitTypeValues: normalizeVisitTypeValues(item.visitTypeValues)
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
